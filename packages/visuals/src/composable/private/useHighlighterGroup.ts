import type { FluxVisualHighlighterGroupProps } from '@flux-ui/types';
import { annotationGroup } from 'rough-notation';
import { inject, type InjectionKey, onScopeDispose, provide } from 'vue';

type Annotation = Parameters<typeof annotationGroup>[0][number];

export type HighlighterGroupEntry = {
    readonly element: HTMLElement;
    getAnnotation(): Annotation | null;
};

export type HighlighterGroupContext = {
    readonly defaults: FluxVisualHighlighterGroupProps;
    add(entry: HighlighterGroupEntry): void;
    remove(entry: HighlighterGroupEntry): void;
    notify(): void;
};

const FluxVisualHighlighterGroupInjectionKey: InjectionKey<HighlighterGroupContext> = Symbol('flux-visual-highlighter-group');

export function useHighlighterGroupInjection(): HighlighterGroupContext | null {
    return inject(FluxVisualHighlighterGroupInjectionKey, null);
}

export default function useHighlighterGroup(props: FluxVisualHighlighterGroupProps): void {
    const whenInView = props.whenInView ?? false;
    const entries = new Set<HighlighterGroupEntry>();

    let group: ReturnType<typeof annotationGroup> | null = null;
    let timer: number | undefined;
    let settleObserver: ResizeObserver | null = null;
    let inViewObserver: IntersectionObserver | null = null;
    let inView = !whenInView;

    function orderedAnnotations(): Annotation[] {
        return [...entries]
            .sort((a, b) => a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)
            .map(entry => entry.getAnnotation())
            .filter((annotation): annotation is Annotation => annotation !== null);
    }

    function draw(): void {
        if (!inView) {
            return;
        }

        const annotations = orderedAnnotations();

        if (annotations.length === 0) {
            return;
        }

        // annotationGroup writes cumulative delays onto the annotations, so a change of members needs a new group.
        group?.hide();
        group = annotationGroup(annotations);
        group.show();

        stopSettleWatch();
    }

    function schedule(): void {
        clearTimeout(timer);
        timer = setTimeout(() => draw(), 80);
    }

    function stopSettleWatch(): void {
        settleObserver?.disconnect();
        settleObserver = null;
    }

    // Every resize delays the first draw. Otherwise the animation plays at the old position of the text.
    function watchSettle(): void {
        if (settleObserver || typeof ResizeObserver === 'undefined') {
            return;
        }

        settleObserver = new ResizeObserver(() => schedule());
        settleObserver.observe(document.body);
    }

    function watchInView(element: HTMLElement): void {
        if (!whenInView || inViewObserver || typeof IntersectionObserver === 'undefined') {
            return;
        }

        inViewObserver = new IntersectionObserver(observed => {
            if (observed.some(entry => entry.isIntersecting)) {
                inView = true;
                inViewObserver?.disconnect();
                inViewObserver = null;
                schedule();
            }
        });

        inViewObserver.observe(element);
    }

    provide(FluxVisualHighlighterGroupInjectionKey, {
        defaults: props,
        add(entry) {
            entries.add(entry);
            watchInView(entry.element);
            watchSettle();
            schedule();
        },
        remove(entry) {
            entries.delete(entry);
            schedule();
        },
        notify() {
            schedule();
        }
    });

    onScopeDispose(() => {
        clearTimeout(timer);
        stopSettleWatch();
        inViewObserver?.disconnect();
        inViewObserver = null;
        group?.hide();
        group = null;
    });
}
