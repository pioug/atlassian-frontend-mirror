import { getPanelType } from '../../../../parser/utils/panel-type';

describe('wiki color attributes', () => {
	it.each([
		['#ffebe6', 'error'],
		['#efe', 'success'],
		['rgb(255, 250, 230)', 'warning'],
		['lavender', 'note'],
		['unknown-color', 'info'],
	])('converts %s to the closest %s panel', (bgColor, panelType) => {
		expect(getPanelType({ bgColor })).toBe(panelType);
	});
});
