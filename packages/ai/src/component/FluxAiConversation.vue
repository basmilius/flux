<template>
    <div :class="$style.conversation">
        <div
            ref="scroller"
            :class="$style.conversationScroller"
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            aria-atomic="false"
            :aria-label="accessibleLabel"
            tabindex="0"
            @scroll="onScroll">
            <ol
                ref="list"
                :class="$style.conversationList"
                role="list">
                <template
                    v-for="(turn, index) of turns()"
                    :key="turn.vnode.key ?? index">
                    <li
                        v-if="turn.day"
                        :class="$style.conversationDay"
                        role="presentation">
                        <span>{{ turn.day }}</span>
                    </li>

                    <FluxDynamicView :vnode="turn.vnode"/>
                </template>
            </ol>

            <div
                v-if="$slots.empty && isEmpty()"
                :class="$style.conversationEmpty">
                <slot name="empty"/>
            </div>
        </div>

        <FluxFadeTransition>
            <FluxTooltip
                v-if="!isAtBottom"
                :content="jumpLabel">
                <FluxSecondaryButton
                    :class="$style.conversationJump"
                    icon-leading="arrow-down"
                    :aria-label="jumpLabel"
                    @click="scrollToBottom"/>
            </FluxTooltip>
        </FluxFadeTransition>
    </div>
</template>

<script
    lang="ts"
    setup>
    import { prefersReducedMotion } from '@basmilius/utils';
    import { FluxDynamicView, FluxFadeTransition, FluxSecondaryButton, FluxTooltip } from '@flux-ui/components';
    import { flattenVNodeTree, getComponentProps } from '@flux-ui/internals';
    import { Comment, computed, onBeforeUnmount, onMounted, provide, ref, Text, useTemplateRef, type VNode } from 'vue';
    import { useTranslate } from '~flux/ai/composable/private';
    import { FluxAiConversationInjectionKey } from '~flux/ai/data';
    import $style from '~flux/ai/css/component/AiConversation.module.scss';

    const {
        isGrouped,
        isSticky = true,
        jumpToLatestLabel,
        label
    } = defineProps<{
        readonly isGrouped?: boolean;
        readonly isSticky?: boolean;
        readonly jumpToLatestLabel?: string;
        readonly label?: string;
    }>();

    const slots = defineSlots<{
        default(): VNode[];
        empty(): VNode[];
    }>();

    const BOTTOM_THRESHOLD = 24;

    type ConversationTurn = {
        readonly day: string | null;
        readonly vnode: VNode;
    };

    const translate = useTranslate();

    const listRef = useTemplateRef<HTMLElement>('list');
    const scrollerRef = useTemplateRef<HTMLElement>('scroller');

    const isAtBottom = ref(true);

    let isFollowing = true;
    let lastScrollTop = 0;
    let renderedTurns: ConversationTurn[] = [];
    let resizeObserver: ResizeObserver | undefined;

    const accessibleLabel = computed(() => label ?? translate('flux.ai.conversation'));
    const jumpLabel = computed(() => jumpToLatestLabel ?? translate('flux.ai.jumpToLatest'));

    provide(FluxAiConversationInjectionKey, {
        scrollToBottom
    });

    onMounted(() => {
        const list = listRef.value;

        if (!list) {
            return;
        }

        if (isSticky) {
            follow();
        }

        resizeObserver = new ResizeObserver(() => {
            if (isSticky && isFollowing) {
                follow();
            }

            // Growing content moves the bottom away without a scroll event, which
            // is what shows the jump button when the conversation does not follow.
            measureBottom();
        });

        resizeObserver.observe(list);
    });

    onBeforeUnmount(() => resizeObserver?.disconnect());

    function follow(): void {
        const scroller = scrollerRef.value;

        if (scroller) {
            scroller.scrollTop = scroller.scrollHeight;
        }
    }

    function isEmpty(): boolean {
        return renderedTurns.length === 0;
    }

    function scrollToBottom(): void {
        const scroller = scrollerRef.value;

        if (!scroller) {
            return;
        }

        isFollowing = true;

        scroller.scrollTo({
            top: scroller.scrollHeight,
            behavior: prefersReducedMotion() ? 'instant' : 'smooth'
        });
    }

    function turns(): ConversationTurn[] {
        let previousDay: string | undefined;

        renderedTurns = flattenVNodeTree(slots.default?.() ?? [])
            .filter(vnode => vnode.type !== Comment && vnode.type !== Text)
            .map(vnode => {
                const {day} = getComponentProps<{readonly day?: string}>(vnode);
                const separator = isGrouped && day && day !== previousDay ? day : null;

                previousDay = day ?? previousDay;

                return {
                    day: separator,
                    vnode
                };
            });

        return renderedTurns;
    }

    function measureBottom(): void {
        const scroller = scrollerRef.value;

        if (!scroller) {
            return;
        }

        isAtBottom.value = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= BOTTOM_THRESHOLD;
    }

    function onScroll(): void {
        const scroller = scrollerRef.value;

        if (!scroller) {
            return;
        }

        const {scrollTop} = scroller;
        const isScrollingUp = scrollTop < lastScrollTop - 1;
        const isScrollingDown = scrollTop > lastScrollTop;

        lastScrollTop = scrollTop;
        measureBottom();

        // Within the threshold an upward scroll still counts as at the bottom, so
        // only a downward scroll that reaches it may pick following back up.
        if (isScrollingUp) {
            isFollowing = false;
        } else if (isScrollingDown && isAtBottom.value) {
            isFollowing = true;
        }
    }

    defineExpose({
        scrollToBottom
    });
</script>
