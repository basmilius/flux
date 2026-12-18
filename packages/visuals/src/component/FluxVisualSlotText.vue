<template>
    <span
        ref="label"
        :aria-label="text">{{ initialText }}</span>
</template>

<script
    lang="ts"
    setup>
    import { prefersReducedMotion } from '@basmilius/utils';
    import { onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue';
    import $style from '~flux/visuals/css/component/SlotText.module.scss';

    type SlotTextColor = string | ((index: number, total: number) => string);
    type SlotTextDirection = 'up' | 'down';

    type AnimateOptions = {
        direction?: SlotTextDirection;
        stagger?: number;
        duration?: number;
        exitOffset?: number;
        easing?: string;
        bounce?: number;
        color?: SlotTextColor;
        colorFade?: number;
        skipUnchanged?: boolean;
        interrupt?: boolean;
    };

    type FlashOptions = {
        revertAfter?: number;
        enter?: AnimateOptions;
        exit?: AnimateOptions;
    };

    type SlotState = {
        timers: number[];
        target: string;
        pending?: { text: string; options: AnimateOptions; };
    };

    const {
        text,
        bounce = .6,
        color,
        colorFade = 280,
        direction = 'down',
        duration = 300,
        easing = 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        exitOffset = 50,
        interrupt = true,
        isChromatic = false,
        skipUnchanged = true,
        stagger = 45
    } = defineProps<{
        readonly text: string;
        readonly bounce?: number;
        readonly color?: string;
        readonly colorFade?: number;
        readonly direction?: SlotTextDirection;
        readonly duration?: number;
        readonly easing?: string;
        readonly exitOffset?: number;
        readonly interrupt?: boolean;
        readonly isChromatic?: boolean;
        readonly skipUnchanged?: boolean;
        readonly stagger?: number;
    }>();

    const NBSP = '\u00A0';

    // Not reactive, because a reactive {{ text }} makes Vue replace the cells on every change.
    const initialText = text;

    const labelRef = useTemplateRef('label');

    let state: SlotState | null = null;
    let revertTimeout: number | undefined;
    let restingText: string | undefined;

    watch(() => text, value => set(value));

    onMounted(() => {
        const element = labelRef.value;

        if (element) {
            buildSlotText(element, text);
        }
    });

    onBeforeUnmount(() => {
        window.clearTimeout(revertTimeout);

        const element = labelRef.value;

        if (element) {
            clearSlotText(element, text);
        }
    });

    function glyph(char: string): string {
        return char === ' ' ? NBSP : char;
    }

    function chromaticColor(index: number, total: number): string {
        const progress = total <= 1 ? 0 : index / (total - 1);

        return `hsl(${(progress * 320) % 360} 92% 60%)`;
    }

    function baseOptions(): AnimateOptions {
        return {
            direction,
            stagger,
            duration,
            exitOffset,
            easing,
            bounce,
            color: isChromatic ? chromaticColor : color,
            colorFade,
            skipUnchanged,
            interrupt
        };
    }

    function makeFace(char: string): HTMLSpanElement {
        const face = document.createElement('span');
        face.className = $style.charFace;
        face.textContent = glyph(char);

        return face;
    }

    function buildSlot(char: string): HTMLSpanElement {
        const slot = document.createElement('span');
        slot.className = $style.charSlot;
        slot.dataset.char = char;

        const sizer = document.createElement('span');
        sizer.className = $style.charSizer;
        sizer.textContent = glyph(char);

        slot.append(sizer, makeFace(char));

        return slot;
    }

    function buildSlotText(container: HTMLElement, value: string): void {
        container.classList.add($style.slotText);
        container.replaceChildren(...Array.from(value, buildSlot));
    }

    function settle(container: HTMLElement): void {
        if (!state) {
            return;
        }

        state.timers.forEach(timer => window.clearTimeout(timer));

        const target = state.target;

        state = null;
        buildSlotText(container, target);
    }

    function animateSlotText(container: HTMLElement, toText: string, options: AnimateOptions = {}): void {
        const {
            direction = 'down',
            stagger = 45,
            duration = 300,
            exitOffset = 50,
            easing = 'cubic-bezier(0.34, 1.56, 0.64, 1)',
            bounce = .6,
            color,
            colorFade = 280,
            skipUnchanged = true,
            interrupt = true
        } = options;

        if (prefersReducedMotion()) {
            buildSlotText(container, toText);

            return;
        }

        if (state && !interrupt) {
            if (toText !== state.target) {
                state.pending = {text: toText, options};
            }

            return;
        }

        settle(container);

        if (!container.querySelector(`.${$style.charSlot}`)) {
            buildSlotText(container, toText);

            return;
        }

        const slots = Array.from(container.querySelectorAll<HTMLElement>(`.${$style.charSlot}`));
        const fromChars = slots.map(slot => slot.dataset.char ?? '');
        const toChars = Array.from(toText);

        if (!interrupt && fromChars.join('') === toText) {
            return;
        }

        const maxLen = Math.max(fromChars.length, toChars.length);
        const sample = slots.find(slot => (slot.dataset.char ?? '') !== '') ?? slots[0];
        const containerStyle = getComputedStyle(container);

        // Rounds up, because half a pixel less leaves a part of the outgoing glyph visible.
        const cellHeight = Math.ceil(
            sample?.getBoundingClientRect().height
            || sample?.offsetHeight
            || container.getBoundingClientRect().height
            || parseFloat(containerStyle.lineHeight)
            || 0
        ) || Math.ceil(parseFloat(containerStyle.fontSize) * 1.3) || 18;

        const restColor = color ? containerStyle.color : '';

        for (let i = slots.length; i < maxLen; i++) {
            const slot = buildSlot('');

            container.appendChild(slot);
            slots.push(slot);
        }

        const timers: number[] = [];

        state = {timers, target: toText};

        const exitY = direction === 'down' ? cellHeight : -cellHeight;
        const enterY = direction === 'down' ? -cellHeight : cellHeight;

        // A pseudorandom number in [-1, 1] that stays the same for the same index and salt.
        const wobble = (index: number, salt: number): number => {
            const noise = Math.sin((index + 1) * 12.9898 + salt * 78.233) * 43758.5453;

            return (noise - Math.floor(noise)) * 2 - 1;
        };

        let maxEnd = 0;

        for (let i = 0; i < maxLen; i++) {
            const fromChar = fromChars[i] || '';
            const toChar = toChars[i] || '';

            if (fromChar === toChar && (skipUnchanged || fromChar === '')) {
                continue;
            }

            const slot = slots[i];
            const sizer = slot.querySelector<HTMLElement>(`.${$style.charSizer}`)!;
            const oldFace = slot.querySelector<HTMLElement>(`.${$style.charFace}`);

            const oldWidth = slot.getBoundingClientRect().width;
            sizer.textContent = glyph(toChar);
            const newWidth = sizer.getBoundingClientRect().width;
            const widthChanges = Math.abs(newWidth - oldWidth) > .5;

            if (widthChanges) {
                slot.style.width = `${oldWidth}px`;
            }

            if (fromChar === '' || toChar === '') {
                slot.classList.add($style.isResizing);
            }

            const tint = typeof color === 'function' ? color(i, maxLen) : color;

            const isTail = toChar === '';
            const rollDuration = Math.round(duration * (isTail ? .75 : 1) * (1 + bounce * .45 * wobble(i, 1)));
            const staggerIndex = isTail ? toChars.length * .5 + (i - toChars.length) * .25 : i;
            const exitDelay = Math.round(staggerIndex * stagger * (1 + bounce * .25 * wobble(i, 2)));
            const tilt = (bounce * 5 * wobble(i, 3)).toFixed(2);

            const exitTransition = `transform ${rollDuration}ms ${easing}`;
            const enterTransition = color ? `${exitTransition}, color ${colorFade}ms linear ${rollDuration}ms` : exitTransition;

            const newFace = makeFace(toChar);
            newFace.style.transformOrigin = '50% 50%';
            newFace.style.transform = `translateY(${enterY}px) rotate(${tilt}deg)`;

            if (tint) {
                newFace.style.color = tint;
            }

            slot.appendChild(newFace);

            // Forces a reflow, so the browser applies the start transform before the transition.
            void slot.offsetWidth;

            if (widthChanges) {
                let widthDelay = exitDelay;
                let widthDuration = rollDuration;

                if (isTail) {
                    widthDelay = exitDelay + Math.round(rollDuration * .55);
                    widthDuration = Math.max(140, Math.round(rollDuration * .6));
                } else if (fromChar === '') {
                    widthDuration = Math.max(140, Math.round(rollDuration * .45));
                }

                timers.push(window.setTimeout(() => {
                    slot.style.transition = `width ${widthDuration}ms cubic-bezier(0.2, 0, 0, 1)`;
                    slot.style.width = `${newWidth}px`;
                }, widthDelay));

                maxEnd = Math.max(maxEnd, widthDelay + widthDuration);
            }

            maxEnd = Math.max(maxEnd, exitDelay + exitOffset + rollDuration + (color ? colorFade : 0));

            if (oldFace) {
                timers.push(window.setTimeout(() => {
                    oldFace.style.transition = exitTransition;
                    oldFace.style.transform = `translateY(${exitY}px) rotate(${-Number(tilt)}deg)`;
                }, exitDelay));
            }

            timers.push(window.setTimeout(() => {
                newFace.style.transition = enterTransition;
                newFace.style.transform = 'translateY(0) rotate(0deg)';

                if (color) {
                    newFace.style.color = restColor;
                }

                const done = (event: TransitionEvent): void => {
                    if (event.propertyName !== 'transform') {
                        return;
                    }

                    newFace.removeEventListener('transitionend', done);
                    slot.dataset.char = toChar;
                    slot.style.removeProperty('transition');
                    slot.style.removeProperty('width');
                    slot.classList.remove($style.isResizing);

                    slot.querySelectorAll(`.${$style.charFace}`).forEach(face => {
                        if (face !== newFace) {
                            face.remove();
                        }
                    });
                };

                newFace.addEventListener('transitionend', done);
            }, exitDelay + exitOffset));
        }

        timers.push(window.setTimeout(() => {
            const pending = state?.pending;

            state = null;
            buildSlotText(container, toText);

            if (pending) {
                animateSlotText(container, pending.text, pending.options);
            }
        }, maxEnd + 80));
    }

    function clearSlotText(container: HTMLElement, value = ''): void {
        settle(container);
        container.classList.remove($style.slotText);
        container.textContent = value;
    }

    function set(toText: string, options: AnimateOptions = {}): void {
        const element = labelRef.value;

        if (!element) {
            return;
        }

        window.clearTimeout(revertTimeout);
        restingText = undefined;
        animateSlotText(element, toText, {...baseOptions(), ...options});
    }

    function flash(toText: string, {revertAfter = 1400, enter, exit}: FlashOptions = {}): void {
        const element = labelRef.value;

        if (!element) {
            return;
        }

        if (restingText === undefined) {
            restingText = text;
        }

        animateSlotText(element, toText, {...baseOptions(), interrupt: false, ...enter});

        window.clearTimeout(revertTimeout);
        revertTimeout = window.setTimeout(() => {
            const back = restingText!;

            restingText = undefined;
            revertTimeout = undefined;

            const current = labelRef.value;

            if (current) {
                animateSlotText(current, back, {...baseOptions(), interrupt: false, ...exit});
            }
        }, revertAfter);
    }

    defineExpose({
        flash,
        set
    });
</script>
