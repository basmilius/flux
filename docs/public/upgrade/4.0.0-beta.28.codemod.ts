// Applies the mechanical part of the Flux UI 4.0.0-beta.27 to 4.0.0-beta.28 upgrade and lists what needs a decision.
// Usage: bun 4.0.0-beta.28.codemod.ts <workspace dir>... [--write]
// Without --write nothing is changed. Each directory must be able to resolve `vue`.
import { Glob } from 'bun';
import { basename, dirname, join, relative, resolve } from 'node:path';

type Rename = {
    readonly tags: readonly string[];
    readonly from: string;
    readonly to: string;
};

type Notice = {
    readonly tags: readonly string[];
    readonly attribute: string;
    readonly value?: string;
    readonly isOneWay?: boolean;
    readonly note: string;
};

type TextRule = {
    readonly name: string;
    readonly extensions: readonly string[];
    readonly requires?: RegExp;
    readonly pattern: RegExp;
    readonly replacement: string;
};

type Edit = {
    readonly start: number;
    readonly end: number;
    readonly text: string;
};

// Props and models. A rename covers `x`, `:x`, `v-bind:x`, `v-model:x` and `@update:x`, in kebab-case and camelCase.
const ATTRIBUTES: readonly Rename[] = [
    {tags: ['FluxApplication'], from: 'show-desktop-menu-toggle', to: 'is-desktop-menu-toggle-visible'},
    {tags: ['FluxBoxedIcon'], from: 'rounded', to: 'is-rounded'},
    {tags: ['FluxFormTagsInput'], from: 'allow-duplicates', to: 'is-duplicates-allowed'},
    {tags: ['FluxFormRepeater'], from: 'can-add', to: 'is-addable'},
    {tags: ['FluxFormRepeater'], from: 'can-remove', to: 'is-removable'},
    {tags: ['FluxFormRating'], from: 'allow-half', to: 'is-half-allowed'},
    {tags: ['FluxFormRating'], from: 'clearable', to: 'is-clearable'},
    {tags: ['FluxCalendar'], from: 'draggable', to: 'is-draggable'},
    {tags: ['FluxCalendarItem'], from: 'all-day', to: 'is-all-day'},
    {tags: ['FluxInlineEdit', 'FluxVisualHighlighter', 'FluxVisualHighlighterGroup'], from: 'multiline', to: 'is-multiline'},
    {tags: ['FluxPaneMedia'], from: 'image-url', to: 'image-src'},
    {tags: ['FluxBadge'], from: 'colored', to: 'is-colored'},
    {tags: ['FluxBadge', 'FluxTag'], from: 'dot', to: 'has-dot'},
    {tags: ['FluxKanban'], from: 'reorderable-columns', to: 'has-reorderable-columns'},
    {tags: ['FluxProse'], from: 'container', to: 'is-contained'},
    {tags: ['FluxText'], from: 'tabular', to: 'is-tabular'},
    {tags: ['FluxText'], from: 'truncate', to: 'is-truncated'},
    {tags: ['FluxSplitButton'], from: 'flyout-is-auto-width', to: 'is-flyout-auto-width'},
    {tags: ['FluxMenuControl', 'FluxSegmentedControl'], from: 'is-fill', to: 'is-filled'},
    {tags: ['FluxPagination'], from: 'arrows', to: 'has-arrows'},
    {tags: ['FluxOverflowBar'], from: 'alignment', to: 'align'},
    {tags: ['FluxGalleryItem'], from: 'url', to: 'src'},
    {tags: ['FluxStatisticsMeter'], from: 'sub-title', to: 'subtitle'},
    {tags: ['FluxStatisticsSparkline'], from: 'options', to: 'advanced-options'},
    {tags: ['FluxStatisticsComparison'], from: 'show-delta', to: 'is-delta-visible'},
    {tags: ['FluxFlow'], from: 'interactive', to: 'is-interactive'},
    {tags: ['FluxFlowCard', 'FluxFlowTriggerCard', 'FluxFlowActionCard', 'FluxFlowConditionCard', 'FluxVisualBorderBeam'], from: 'active', to: 'is-active'},
    {tags: ['FluxFlowConnection', 'FluxVisualNoise'], from: 'animated', to: 'is-animated'},
    {tags: ['FluxFlowConnection'], from: 'dashed', to: 'is-dashed'},
    {tags: ['FluxFlowConnection'], from: 'dotted', to: 'is-dotted'},
    {tags: ['FluxVisualBorderBeam'], from: 'static-colors', to: 'has-static-colors'},
    {tags: ['FluxVisualAnimatedColors'], from: 'static', to: 'is-static'},
    {tags: ['FluxVisualDotPattern', 'FluxVisualGridPattern'], from: 'glow', to: 'has-glow'},
    {tags: ['FluxVisualSlotText'], from: 'chromatic', to: 'is-chromatic'},
    {tags: ['FluxSwipeActions'], from: 'open', to: 'open-side'},
    {tags: ['FluxTour'], from: 'active', to: 'is-active'},
    {tags: ['FluxMenuCollapsible', 'FluxExpandable', 'FluxExpandablePane'], from: 'is-opened', to: 'is-expanded'},
    {tags: ['FluxCardListGroup', 'FluxCardListItem'], from: 'expanded', to: 'is-expanded'},
    {tags: ['FluxFilterBar'], from: 'search', to: 'search-query'}
];

const EVENTS: readonly Rename[] = [
    {tags: ['FluxExpandable', 'FluxExpandablePane', 'FluxMenuCollapsible', 'FluxTableTreeCell'], from: 'toggle', to: 'update:is-expanded'},
    {tags: ['FluxFader'], from: 'update', to: 'update:current'},
    {tags: ['FluxFormRating'], from: 'change', to: 'update:model-value'},
    {tags: ['FluxTreeView'], from: 'click', to: 'select'},
    {tags: ['FluxVisualHighlighter'], from: 'shown', to: 'show'},
    {tags: ['FluxVisualHighlighter'], from: 'hidden', to: 'hide'},
    {tags: ['FluxVisualAttention', 'FluxVisualTextScramble'], from: 'finished', to: 'finish'}
];

const SLOTS: readonly Rename[] = [
    {tags: ['FluxMenuFlyout'], from: 'trigger', to: 'opener'}
];

// `model-value` also matches a `v-model` without an argument, `@name` matches a listener.
const NOTICES: readonly Notice[] = [
    {tags: ['FluxKanbanSwimlane'], attribute: 'is-collapsed', note: 'rename to is-expanded and invert the value (judgment call 1)'},
    {tags: ['FluxStepperSteps'], attribute: 'current', note: 'counts from 0 now (judgment call 2)'},
    {tags: ['FluxFocalPointEditor'], attribute: 'model-value', note: 'the model is {x, y} instead of [x, y] (judgment call 3)'},
    {tags: ['FluxPaneMedia'], attribute: 'image-focal-point', note: 'takes {x, y} instead of [x, y] (judgment call 4)'},
    {tags: ['FluxVisualBorderBeam', 'FluxVisualBorderShine', 'FluxVisualPing', 'FluxVisualTextShimmer'], attribute: 'duration', note: 'milliseconds instead of seconds (judgment call 5)'},
    {tags: ['FluxDatePicker'], attribute: 'range-mode', note: 'a range is [DateTime, DateTime] and ends at the end of its last day (judgment call 6)'},
    {tags: ['FluxDropZone'], attribute: '@select-multiple', note: 'passes File[] instead of FileList (judgment call 8)'},
    {tags: ['FluxPressable'], attribute: 'component-type', value: 'none', note: 'no role, tabindex or key handling any more (judgment call 11)'},
    {tags: ['FluxFilter', 'FluxFilterBar'], attribute: 'model-value', isOneWay: true, note: 'the model is replaced, not mutated; a one-way binding needs @update:model-value (judgment call 12)'},
    {tags: ['FluxTableTreeCell'], attribute: '@update:is-expanded', note: 'was @toggle; the handler now receives the new boolean (removal 2)'},
    {tags: ['FluxStatisticsSparkline'], attribute: 'series', note: 'removed, pass :data with the numbers of the first series (removal 8)'},
    {tags: ['FluxVisualBorderBeam'], attribute: 'variant', note: 'sm and md are small and medium'},
    {tags: ['FluxFormSelect', 'FluxFormSelectAsync', 'FluxFormCombobox', 'FluxFormTimeZonePicker', 'FluxFormTreeViewSelect', 'FluxFormSlider', 'FluxFormRangeSlider', 'FluxFormFader', 'FluxFormRangeFader', 'FluxFormDateRangeInput'], attribute: 'name', note: 'removed, delete it'},
    {tags: ['FluxFormSlider', 'FluxFormRangeSlider', 'FluxFormFader', 'FluxFormRangeFader'], attribute: 'error', note: 'removed, delete it'},
    {tags: ['FluxFormSlider', 'FluxFormRangeSlider', 'FluxFormFader', 'FluxFormRangeFader', 'FluxFormPinInput', 'FluxFormDateRangeInput'], attribute: 'is-loading', note: 'removed, delete it'},
    {tags: ['FluxFormTreeViewSelect', 'FluxFormDateRangeInput'], attribute: 'auto-focus', note: 'removed, delete it'},
    {tags: ['FluxMenu', 'FluxContextMenu'], attribute: 'debug-cone', note: 'removed, delete it'}
];

const CODE = ['.vue', '.ts', '.tsx', '.mts', '.js'];
const STYLE = ['.vue', '.ts', '.tsx', '.css', '.scss'];

const TEXT_RULES: readonly TextRule[] = [
    {name: 'FluxFormTime -> FluxFormTimeInput', extensions: CODE, pattern: /\bFluxFormTime\b/g, replacement: 'FluxFormTimeInput'},
    {name: 'flux-form-time -> flux-form-time-input', extensions: ['.vue'], pattern: /(<\/?flux-form-time)(?=[\s>/])/g, replacement: '$1-input'},
    {name: 'fluxRegisterIcons(icons) -> configureIcons({icons})', extensions: CODE, pattern: /\bfluxRegisterIcons\(\s*icons\s*\)/g, replacement: 'configureIcons({icons})'},
    {name: 'fluxRegisterIcons(icons) -> configureIcons({icons})', extensions: CODE, pattern: /\bfluxRegisterIcons\(\s*([\w.]+)\s*\)/g, replacement: 'configureIcons({icons: $1})'},
    // Skipped when the file already imports configureIcons; the type check then points at the leftover import.
    {name: 'fluxRegisterIcons -> configureIcons (import)', extensions: CODE, requires: /^(?![\s\S]*\bconfigureIcons\b(?!\(\{icons))/, pattern: /\bfluxRegisterIcons\b(?!\()/g, replacement: 'configureIcons'},
    {name: 'useFlowLayout -> layoutFlow', extensions: CODE, pattern: /\buseFlowLayout\b/g, replacement: 'layoutFlow'},
    {name: 'useFlowTrunkLayout -> layoutFlowTrunk', extensions: CODE, pattern: /\buseFlowTrunkLayout\b/g, replacement: 'layoutFlowTrunk'},
    {name: 'IconConfig -> FluxIconConfig', extensions: CODE, requires: /@flux-ui\/components/, pattern: /(?<![\w.])IconConfig\b/g, replacement: 'FluxIconConfig'},
    {name: 'IconRegistry -> FluxIconRegistry', extensions: CODE, requires: /@flux-ui\/components/, pattern: /(?<![\w.])IconRegistry\b/g, replacement: 'FluxIconRegistry'},
    {name: 'IconRenderMode -> FluxIconRenderMode', extensions: CODE, requires: /@flux-ui\/components/, pattern: /(?<![\w.])IconRenderMode\b/g, replacement: 'FluxIconRenderMode'},
    {name: 'ConfigureIconsOptions -> FluxConfigureIconsOptions', extensions: CODE, requires: /@flux-ui\/components/, pattern: /(?<![\w.])ConfigureIconsOptions\b/g, replacement: 'FluxConfigureIconsOptions'},
    {name: 'MarkdownCodeProps -> FluxAiMarkdownCodeProps', extensions: CODE, requires: /@flux-ui\/ai/, pattern: /(?<![\w.])MarkdownCodeProps\b/g, replacement: 'FluxAiMarkdownCodeProps'},
    {name: 'ChartTooltipValueFormatter -> FluxStatisticsChartTooltipValueFormatter', extensions: CODE, requires: /@flux-ui\/statistics/, pattern: /(?<![\w.])ChartTooltipValueFormatter\b/g, replacement: 'FluxStatisticsChartTooltipValueFormatter'},
    {name: 'SharedTooltipItem -> FluxStatisticsChartTooltipItem', extensions: CODE, requires: /@flux-ui\/statistics/, pattern: /(?<![\w.])SharedTooltipItem\b/g, replacement: 'FluxStatisticsChartTooltipItem'},
    {name: 'showDesktopMenuToggle -> isDesktopMenuToggleVisible', extensions: CODE, requires: /useApplicationInjection/, pattern: /\bshowDesktopMenuToggle\b/g, replacement: 'isDesktopMenuToggleVisible'},
    {name: '--control-height-xl -> --control-height-xlarge', extensions: STYLE, pattern: /--control-height-xl(?![\w-])/g, replacement: '--control-height-xlarge'},
    {name: '--swift-out -> --swift-out-curve', extensions: STYLE, pattern: /--swift-out(?![\w-])/g, replacement: '--swift-out-curve'},
    {name: '--beam-sm-* -> --beam-small-*', extensions: STYLE, pattern: /--beam-sm-/g, replacement: '--beam-small-'}
];

const SCRIPT_NAME = basename(import.meta.path);
const EXTENSIONS =[...new Set([...CODE, ...STYLE])];
const ELEMENT = 1;
const ATTRIBUTE = 6;
const DIRECTIVE = 7;

const counts = new Map<string, number>();
const notices: string[] = [];

function camelize(name: string): string {
    return name.replace(/-([a-z])/g, (_, char: string) => char.toUpperCase());
}

function hyphenate(name: string): string {
    return name.replace(/\B([A-Z])/g, '-$1').toLowerCase();
}

function pascalize(tag: string): string {
    return tag.includes('-') ? camelize(`-${tag}`) : tag;
}

// Keeps the spelling the app used: `isFill` becomes `isFilled`, `is-fill` becomes `is-filled`.
function respell(written: string, from: string, to: string): string {
    return written === from ? to : camelize(to);
}

function count(name: string, amount: number = 1): void {
    counts.set(name, (counts.get(name) ?? 0) + amount);
}

function listFiles(dir: string): string[] {
    const git = Bun.spawnSync(['git', 'ls-files', '-co', '--exclude-standard'], {cwd: dir});
    const paths = git.exitCode === 0
        ? git.stdout.toString().split('\n').filter(Boolean)
        : [...new Glob('**/*').scanSync({cwd: dir})].filter((path) => !/(^|\/)(node_modules|dist)\//.test(path));

    // A copy of this script inside the app would otherwise rewrite its own rename tables.
    return paths.filter((path) => EXTENSIONS.some((extension) => path.endsWith(extension)) && !path.endsWith(SCRIPT_NAME));
}

async function loadCompiler(dir: string): Promise<any> {
    const vue = Bun.resolveSync('vue/package.json', dir);

    return await import(Bun.resolveSync('@vue/compiler-sfc', dirname(vue)));
}

function collectTemplateEdits(compiler: any, source: string, path: string): Edit[] {
    const {descriptor, errors} = compiler.parse(source, {filename: path});
    const root = descriptor.template?.ast;
    const edits: Edit[] = [];

    if (!root || errors.length > 0) {
        if (descriptor.template) {
            notices.push(`${path}: template not parsed, check it by hand`);
        }

        return edits;
    }

    const replace = (loc: any, written: string, text: string, name: string): void => {
        if (source.slice(loc.start.offset, loc.start.offset + written.length) !== written) {
            notices.push(`${path}:${loc.start.line} could not place "${name}", check it by hand`);

            return;
        }

        edits.push({start: loc.start.offset, end: loc.start.offset + written.length, text});
        count(name);
    };

    const visit = (node: any, parent: string | null): void => {
        if (node.type !== ELEMENT) {
            return;
        }

        const tag = pascalize(node.tag);

        for (const prop of node.props) {
            const isDirective = prop.type === DIRECTIVE;
            const argument: string | null = isDirective ? (prop.arg?.isStatic ? prop.arg.content : null) : prop.name;
            const loc = isDirective ? prop.arg?.loc : prop.nameLoc ?? prop.loc;

            if (isDirective && prop.name === 'slot' && node.tag === 'template' && argument !== null) {
                const slot = SLOTS.find((rename) => parent !== null && rename.tags.includes(parent) && rename.from === argument);

                if (slot) {
                    replace(loc, argument, slot.to, `${parent} #${slot.from} -> #${slot.to}`);
                }

                continue;
            }

            if (isDirective && !['bind', 'model', 'on'].includes(prop.name)) {
                continue;
            }

            const isListener = isDirective && prop.name === 'on';
            const written = argument ?? (isDirective && prop.name === 'model' ? 'model-value' : null);

            if (written === null) {
                continue;
            }

            const isUpdate = isListener && written.startsWith('update:');
            const bare = isUpdate ? written.slice(7) : written;
            const key = hyphenate(bare);

            if (isListener && !isUpdate) {
                const event = EVENTS.find((rename) => rename.tags.includes(tag) && rename.from === key);

                if (event) {
                    replace(loc, written, event.to, `${tag} @${event.from} -> @${event.to}`);
                }
            } else if (argument !== null) {
                const rename = ATTRIBUTES.find((entry) => entry.tags.includes(tag) && entry.from === key);

                if (rename) {
                    replace(loc, written, (isUpdate ? 'update:' : '') + respell(bare, rename.from, rename.to), `${tag} ${rename.from} -> ${rename.to}`);
                }
            }

            const renamed = isListener && !isUpdate ? EVENTS.find((rename) => rename.tags.includes(tag) && rename.from === key)?.to : undefined;
            const noticeKey = isListener ? `@${renamed ?? hyphenate(written)}` : key;

            for (const notice of NOTICES) {
                const isValueMatch = notice.value === undefined || (!isDirective && prop.value?.content === notice.value);
                const isKindMatch = !notice.isOneWay || (isDirective && prop.name === 'bind');

                if (notice.tags.includes(tag) && notice.attribute === noticeKey && isValueMatch && isKindMatch) {
                    notices.push(`${path}:${prop.loc.start.line} ${tag} ${notice.attribute}: ${notice.note}`);
                }
            }
        }

        for (const child of node.children) {
            visit(child, tag);
        }
    };

    for (const child of root.children) {
        visit(child, null);
    }

    return edits;
}

function applyEdits(source: string, edits: Edit[]): string {
    let output = source;

    for (const edit of edits.toSorted((a, b) => b.start - a.start)) {
        output = output.slice(0, edit.start) + edit.text + output.slice(edit.end);
    }

    return output;
}

function applyTextRules(source: string, path: string): string {
    let output = source;

    for (const rule of TEXT_RULES) {
        if (!rule.extensions.some((extension) => path.endsWith(extension)) || (rule.requires && !rule.requires.test(output))) {
            continue;
        }

        const matches = output.match(rule.pattern)?.length ?? 0;

        if (matches > 0) {
            output = output.replace(rule.pattern, rule.replacement);
            count(rule.name, matches);
        }
    }

    return output;
}

const dirs = process.argv.slice(2).filter((argument) => !argument.startsWith('--')).map((argument) => resolve(argument));
const isWrite = process.argv.includes('--write');

if (dirs.length === 0) {
    console.error('Usage: bun 4.0.0-beta.28.codemod.ts <workspace dir>... [--write]');
    process.exit(1);
}

for (const dir of dirs) {
    const compiler = await loadCompiler(dir);

    for (const path of listFiles(dir)) {
        const file = relative(process.cwd(), join(dir, path));
        const source = await Bun.file(file).text();
        const before = [...counts.values()].reduce((total, amount) => total + amount, 0);
        const templated = path.endsWith('.vue') ? applyEdits(source, collectTemplateEdits(compiler, source, file)) : source;
        const output = applyTextRules(templated, path);
        const changes = [...counts.values()].reduce((total, amount) => total + amount, 0) - before;

        if (changes === 0) {
            continue;
        }

        console.log(`${file}: ${changes}`);

        if (isWrite) {
            await Bun.write(file, output);
        }
    }
}

console.log('\nPer rename:');

for (const [name, amount] of [...counts].toSorted(([a], [b]) => a.localeCompare(b))) {
    console.log(`  ${name}: ${amount}`);
}

console.log(`\nNeeds a decision (${notices.length}):`);

for (const notice of notices) {
    console.log(`  ${notice}`);
}

console.log(isWrite ? '\nWritten.' : '\nDry run, nothing was changed. Pass --write to apply.');
