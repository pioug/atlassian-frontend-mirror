/**
 * The table element toolbar surface. Element toolbar roots use their node type name as their key.
 */
export const TABLE_TOOLBAR = { key: 'table', type: 'toolbar' } as const;

/**
 * Section ranks inside the table toolbar. Leave gaps so other plugins can slot in, e.g. AI at 50
 * (first) or 250 (between layout and column).
 */
export const TABLE_TOOLBAR_RANK = {
	options: 100,
	layout: 200,
	column: 300,
	overflow: 1000,
} as const;

export const TABLE_OPTIONS_SECTION = { key: 'table-options-section', type: 'section' } as const;
export const TABLE_OPTIONS_GROUP = { key: 'table-options-group', type: 'group' } as const;
export const TABLE_OPTIONS_MENU = { key: 'table-options-menu', type: 'menu' } as const;
export const TABLE_OPTIONS_MENU_SECTION = {
	key: 'table-options-menu-section',
	type: 'menu-section',
} as const;

export const TABLE_LAYOUT_SECTION = { key: 'table-layout-section', type: 'section' } as const;
export const TABLE_LAYOUT_GROUP = { key: 'table-layout-group', type: 'group' } as const;
export const TABLE_LAYOUT_MENU = { key: 'table-layout-menu', type: 'menu' } as const;
export const TABLE_LAYOUT_MENU_SECTION = {
	key: 'table-layout-menu-section',
	type: 'menu-section',
} as const;

export const TABLE_COLUMN_SECTION = { key: 'table-column-section', type: 'section' } as const;
// One group for each button: buttons in one group share the hover highlight.
export const TABLE_DISTRIBUTE_GROUP = { key: 'table-distribute-group', type: 'group' } as const;
export const TABLE_FIT_TO_CONTENT_GROUP = {
	key: 'table-fit-to-content-group',
	type: 'group',
} as const;
export const TABLE_DISTRIBUTE_BUTTON = { key: 'table-distribute-button', type: 'button' } as const;
export const TABLE_FIT_TO_CONTENT_BUTTON = {
	key: 'table-fit-to-content-button',
	type: 'button',
} as const;

export const TABLE_OVERFLOW_SECTION = { key: 'table-overflow-section', type: 'section' } as const;
export const TABLE_OVERFLOW_GROUP = { key: 'table-overflow-group', type: 'group' } as const;
export const TABLE_OVERFLOW_MENU = { key: 'table-overflow-menu', type: 'menu' } as const;
export const TABLE_OVERFLOW_EXTENSION_SECTION = {
	key: 'table-overflow-extension-section',
	type: 'menu-section',
} as const;
export const TABLE_OVERFLOW_MENU_SECTION = {
	key: 'table-overflow-menu-section',
	type: 'menu-section',
} as const;
