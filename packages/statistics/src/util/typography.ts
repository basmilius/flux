// Canvas text needs a real font family. With `inherit` the browser rejects the whole `ctx.font` shorthand, including the font size.
// Never use these in `tooltip.textStyle`. ECharts computes `fontSize * 3 / 2` there, which is NaN for a string.

export const CHART_FONT_FAMILY = 'var(--font-sans)';

export const CHART_TEXT_2XSMALL = {
    fontSize: 'var(--font-size-2xsmall)',
    fontFamily: CHART_FONT_FAMILY
} as const;

export const CHART_TEXT_XSMALL = {
    fontSize: 'var(--font-size-xsmall)',
    fontFamily: CHART_FONT_FAMILY
} as const;
