class FocusTrapLockStack {
    get active(): boolean {
        return this.current?.isEnabled ?? false;
    }

    get current(): FocusTrap | null {
        return this.#traps[this.#traps.length - 1] ?? null;
    }

    #listeners: FocusTrapListener[] = [];
    #traps: FocusTrap[] = [];

    add(id: FocusTrap['id'], setEnabled: FocusTrap['setEnabled'], autoFocus: boolean = true): void {
        if (this.#traps.some(entry => entry.id === id)) {
            return;
        }

        const trap: FocusTrap = {id, setEnabled, isEnabled: false};

        if (autoFocus) {
            this.current && this.toggle(this.current, false);
            this.#traps.push(trap);
            this.toggle(trap, true);
        } else {
            this.#traps.push(trap);
        }

        this.emit();
    }

    remove(id: FocusTrap['id']): void {
        const trap = this.#traps.find(entry => entry.id === id);

        if (!trap) {
            return;
        }

        this.toggle(trap, false);

        const current = this.current;
        const wasCurrent = current?.id === id;
        this.#traps = this.#traps.filter(entry => entry.id !== id);

        wasCurrent && this.current && this.toggle(this.current, true);
        this.emit();
    }

    emit(): void {
        this.#listeners.forEach(listener => listener(this.active, this.#traps));
    }

    subscribe(listener: FocusTrapListener): () => void {
        this.#listeners.push(listener);
        listener(this.active, this.#traps);

        return () => this.#listeners = this.#listeners.filter(entry => entry !== listener);
    }

    toggle(trap: FocusTrap, isEnabled: boolean): void {
        trap.setEnabled(isEnabled);
        trap.isEnabled = isEnabled;
    }
}

export interface FocusTrap {
    id: string;
    isEnabled: boolean;

    setEnabled(isEnabled: boolean): void;
}

export type FocusTrapListener = (isEnabled: boolean, focusTraps: FocusTrap[]) => void;

const _default: FocusTrapLockStack = new FocusTrapLockStack();
export default _default;
