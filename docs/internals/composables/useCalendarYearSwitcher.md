# useCalendarYearSwitcher

This composable drives a year switcher. It determines which years are visible and navigates between pages of years.

## Usage

```ts
import { useCalendarYearSwitcher } from '@flux-ui/internals';
import { DateTime } from 'luxon';
import { ref } from 'vue';

const currentDate = ref(DateTime.now());

const {
    years,
    next,
    previous
} = useCalendarYearSwitcher(currentDate, 10);
```

## Type declarations

```ts
import type { DateTime } from 'luxon';
import type { Ref } from 'vue';

export declare function useCalendarYearSwitcher(
    currentDate: Ref<DateTime>,
    limit: number = 10
): UseCalendarYearSwitcherReturn;

type UseCalendarYearSwitcherReturn = {
    readonly years: Ref<number[]>;

    next(): void;
    previous(): void;
};
```

## Used by

- [Calendar](../../components/calendar)
- [Date picker](../../components/date-picker)
