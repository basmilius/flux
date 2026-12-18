import type { VNode } from 'vue';
import type { FluxColor, FluxIconName, FluxPressableType, FluxSize, FluxTo } from './common';

export type FluxButtonSize = FluxSize | 'xl';

export type FluxButtonEmits = {
    click: [MouseEvent];
    mouseenter: [MouseEvent];
    mouseleave: [MouseEvent];
};

export type FluxButtonProps = {
    readonly type?: FluxPressableType;
    readonly disabled?: boolean;
    readonly iconLeading?: FluxIconName | null;
    readonly iconTrailing?: FluxIconName | null;
    readonly isActive?: boolean;
    readonly isFilled?: boolean;
    readonly isLoading?: boolean;
    readonly isSubmit?: boolean;
    readonly label?: string;
    readonly size?: FluxButtonSize;
    readonly tabindex?: string | number;
    readonly href?: string;
    readonly rel?: string;
    readonly target?: string;
    readonly to?: FluxTo;
};

export type FluxButtonSlots = {
    default(): VNode[];
    after(): VNode[];
    before(): VNode[];
    iconLeading(): VNode[];
    iconTrailing(): VNode[];
    label(): VNode[];
};

export type FluxFocalPointObject = {
    readonly x: number;
    readonly y: number;
};

export type FluxKanbanMoveEvent = {
    readonly itemId: string | number;
    readonly fromColumnId: string | number;
    readonly toColumnId: string | number;
    readonly beforeItemId?: string | number;
};

export type FluxKanbanMoveColumnEvent = {
    readonly columnId: string | number;
    readonly beforeColumnId?: string | number;
};

export type FluxTableMoveEvent = {
    readonly rowId: string | number;
    readonly beforeRowId?: string | number;
};

export type FluxKanbanSwimlaneMoveEvent = FluxKanbanMoveEvent & {
    readonly fromSwimlaneId?: string | number;
    readonly toSwimlaneId?: string | number;
};

/** One field a table column can sort on, when the column shows more than one value. */
export type FluxTableSortOption = {
    readonly value: string;
    readonly label: string;
    readonly dataType?: 'text' | 'numeric' | 'date';
};

export type FluxTreeViewOption = {
    readonly id: string | number;
    readonly label: string;
    readonly icon?: FluxIconName;
    readonly color?: FluxColor | string;
    readonly disabled?: boolean;
    readonly children?: FluxTreeViewOption[];
};

export type FluxCommandSubAction = {
    readonly label: string;
    readonly icon?: FluxIconName;
    readonly onActivate: () => void;
};

export type FluxCommandSourceItem = {
    readonly id: string | number;
    readonly label: string;
    readonly subLabel?: string;
    readonly icon?: FluxIconName;
    readonly command?: string;
    readonly subActions?: FluxCommandSubAction[];
    readonly onActivate: () => void;
};

export type FluxCommandSource = {
    readonly key: string;
    readonly label: string;
    readonly icon?: FluxIconName;
    readonly tab?: boolean;
    readonly items: FluxCommandSourceItem[];
    readonly fetchSearch?: (query: string) => Promise<FluxCommandSourceItem[]>;
};
