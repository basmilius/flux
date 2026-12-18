import type { Plugin } from 'vitepress';

const STRING = `(?:"(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*')`;
const STATIC_VNODE = new RegExp(`\\bcreateStaticVNode\\(${STRING}(?:\\s*\\+\\s*(?:${STRING}|[\\w$]+))*, \\d+\\)`, 'g');

/**
 * Puts every `createStaticVNode()` call on a line of its own. VitePress strips their HTML per line, so two
 * calls on one line also lose the code between them, which breaks the page script and its hydration.
 */
// todo(Bas): drop this once VitePress is past 2.0.0-alpha.21, see https://github.com/vuejs/vitepress/issues/5553.
export default function splitStaticVNodes(): Plugin {
    return {
        name: 'flux:split-static-vnodes',
        enforce: 'pre',
        renderChunk(code) {
            return code.includes('createStaticVNode(') ? code.replace(STATIC_VNODE, '$&\n') : null;
        }
    };
}
