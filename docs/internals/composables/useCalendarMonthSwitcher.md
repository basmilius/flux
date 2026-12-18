# useCalendarMonthSwitcher

This composable drives a month switcher. It returns the twelve months in the year of the current date, labeled in the locale of the user.

## Usage

```ts
import { useCalendarMonthSwitcher } from '@flux-ui/internals';
import { DateTime } from 'luxon';
import { ref } from 'vue';

const currentDate = ref(DateTime.now());

const {
    months
} = useCalendarMonthSwitcher(currentDate, 'short');
```

## Type declarations

```ts
import type { DateTime } from 'luxon';
import type { Ref } from 'vue';

export declare function useCalendarMonthSwitcher(
    currentDate: Ref<DateTime>,
    displayLength: 'short' | 'long'
): UseCalendarMonthSwitcherReturn;

type MonthEntry = {
    readonly date: DateTime;
    readonly label: string;
};

type UseCalendarMonthSwitcherReturn = {
    readonly months: Ref<MonthEntry[]>;
};
```

## Used by

- [Calendar](../../components/calendar)
- [Date picker](../../components/date-picker)
