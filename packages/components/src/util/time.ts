import { DateTime } from 'luxon';

export type FluxTimeParts = {
    readonly hour: number;
    readonly minute: number;
};

export type FluxTimeValue = DateTime | string | null;

const TIME_PATTERN = /^(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/;

/**
 * Reads the time of day from a `DateTime` or an `HH:mm` / `HH:mm:ss` string.
 */
export function parseTime(value: FluxTimeValue | undefined): FluxTimeParts | null {
    if (DateTime.isDateTime(value)) {
        return value.isValid ? {hour: value.hour, minute: value.minute} : null;
    }

    const match = typeof value === 'string' ? TIME_PATTERN.exec(value.trim()) : null;

    if (!match) {
        return null;
    }

    const hour = Number(match[1]);
    const minute = Number(match[2]);

    if (hour > 23 || minute > 59) {
        return null;
    }

    return {hour, minute};
}

export function formatTime(parts: FluxTimeParts | null): string | null {
    if (!parts) {
        return null;
    }

    return `${String(parts.hour).padStart(2, '0')}:${String(parts.minute).padStart(2, '0')}`;
}

/**
 * Sets a time on the current model value. A `DateTime` keeps its date. Without one, the time
 * goes on `date` when given, so a cleared `DateTime` model stays a `DateTime`, and otherwise
 * becomes an `HH:mm` string.
 */
export function applyTime(current: FluxTimeValue | undefined, parts: FluxTimeParts | null, date: DateTime | null = null): FluxTimeValue {
    if (!parts) {
        return null;
    }

    const base = DateTime.isDateTime(current) && current.isValid ? current : date;

    if (base) {
        return base.set({hour: parts.hour, minute: parts.minute, second: 0, millisecond: 0});
    }

    return formatTime(parts);
}

export function isTimeWithin(parts: FluxTimeParts, min: FluxTimeParts | null, max: FluxTimeParts | null): boolean {
    const minutes = toMinutes(parts);

    return (!min || minutes >= toMinutes(min)) && (!max || minutes <= toMinutes(max));
}

function toMinutes(parts: FluxTimeParts): number {
    return parts.hour * 60 + parts.minute;
}
