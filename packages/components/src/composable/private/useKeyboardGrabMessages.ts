import type { KeyboardGrabMessages } from '@flux-ui/internals';
import useTranslate from './useTranslate';

/**
 * Returns a getter, so a locale change reaches the next announcement.
 */
export default function (): () => KeyboardGrabMessages {
    const translate = useTranslate();

    return () => ({
        grabbed: translate('flux.grabbedAnnounce'),
        movedUp: translate('flux.movedUp'),
        movedDown: translate('flux.movedDown'),
        movedLeft: translate('flux.movedLeft'),
        movedRight: translate('flux.movedRight'),
        dropped: translate('flux.releasedAnnounce'),
        cancelled: translate('flux.repeaterMoveCancelled')
    });
}
