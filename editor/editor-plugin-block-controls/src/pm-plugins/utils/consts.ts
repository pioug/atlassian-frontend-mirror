export const MAX_LAYOUT_COLUMN = 5;

export const MAX_STANDARD_LAYOUT_COLUMN = 3;

export const getMaxLayoutColumn = (allowAdvancedLayouts: boolean): number =>
	allowAdvancedLayouts ? MAX_LAYOUT_COLUMN : MAX_STANDARD_LAYOUT_COLUMN;

export const MIN_LAYOUT_COLUMN = 2;
