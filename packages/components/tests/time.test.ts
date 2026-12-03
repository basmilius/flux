import { describe, expect, test } from 'bun:test';
import { DateTime } from 'luxon';
import { applyTime, formatTime, isTimeWithin, parseTime } from '../src/util/time';

describe('time', () => {
    test('parses HH:mm strings, seconds included, and DateTime values', () => {
        expect(parseTime('09:05')).toEqual({hour: 9, minute: 5});
        expect(parseTime('9:05')).toEqual({hour: 9, minute: 5});
        expect(parseTime('23:59:30')).toEqual({hour: 23, minute: 59});
        expect(parseTime(DateTime.fromISO('2026-12-03T14:30:15'))).toEqual({hour: 14, minute: 30});
    });

    test('rejects values that are no time of day', () => {
        expect(parseTime('24:00')).toBeNull();
        expect(parseTime('12:60')).toBeNull();
        expect(parseTime('noon')).toBeNull();
        expect(parseTime('')).toBeNull();
        expect(parseTime(null)).toBeNull();
        expect(parseTime(DateTime.invalid('test'))).toBeNull();
    });

    test('formats with two digit hours and minutes', () => {
        expect(formatTime({hour: 7, minute: 5})).toBe('07:05');
        expect(formatTime(null)).toBeNull();
    });

    test('keeps the date of a DateTime model and clears its seconds', () => {
        const current = DateTime.fromISO('2026-12-03T08:15:42.123');
        const next = applyTime(current, {hour: 19, minute: 30});

        expect(DateTime.isDateTime(next)).toBe(true);
        expect((next as DateTime).toISO({includeOffset: false})).toBe('2026-12-03T19:30:00.000');
    });

    test('puts the time on the given date when the model holds no DateTime', () => {
        const date = DateTime.fromISO('2026-12-24T00:00');
        const fromEmpty = applyTime(null, {hour: 18, minute: 15}, date);
        const fromString = applyTime('08:00', {hour: 9, minute: 0}, date);
        const fromModel = applyTime(DateTime.fromISO('2026-01-02T08:00'), {hour: 9, minute: 0}, date);

        expect((fromEmpty as DateTime).toISO({includeOffset: false})).toBe('2026-12-24T18:15:00.000');
        expect((fromString as DateTime).toISODate()).toBe('2026-12-24');
        expect((fromModel as DateTime).toISODate()).toBe('2026-01-02');
    });

    test('writes a string for a string or empty model and null without a time', () => {
        expect(applyTime('08:00', {hour: 19, minute: 30})).toBe('19:30');
        expect(applyTime(null, {hour: 6, minute: 0})).toBe('06:00');
        expect(applyTime('08:00', null)).toBeNull();
    });

    test('checks a time against an inclusive range', () => {
        const min = {hour: 9, minute: 0};
        const max = {hour: 17, minute: 30};

        expect(isTimeWithin({hour: 9, minute: 0}, min, max)).toBe(true);
        expect(isTimeWithin({hour: 17, minute: 30}, min, max)).toBe(true);
        expect(isTimeWithin({hour: 8, minute: 59}, min, max)).toBe(false);
        expect(isTimeWithin({hour: 17, minute: 31}, min, max)).toBe(false);
        expect(isTimeWithin({hour: 3, minute: 0}, null, null)).toBe(true);
    });
});
