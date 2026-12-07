import { WikiMarkupTransformer } from '../../index';
import { getEditorColor } from '../../parser/color';
import { parseAttrs } from '../../parser/utils/attrs';
import { getPanelType } from '../../parser/utils/panel-type';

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

	it('uses the first supplied value and retains equals signs within a value', () => {
		expect(parseAttrs('title=First|title=Second|url=https://example.com/?q=a=b')).toStrictEqual({
			title: 'First',
			url: 'https://example.com/?q=a=b',
		});
	});

	it('creates a typed panel through the public parser', () => {
		const node = new WikiMarkupTransformer().parse(
			'{panel:bgColor=rgb(255, 250, 230)}Details{panel}',
		).firstChild;

		expect(node?.type.name).toBe('panel');
		expect(node?.attrs.panelType).toBe('warning');
		expect(node?.textContent).toBe('Details');
	});

	it('creates a text color mark for a valid hex color', () => {
		const node = new WikiMarkupTransformer().parse('{color:#112233}text{color}').firstChild
			?.firstChild;

		expect(getEditorColor({ '#112233': '' })).toBe('#112233');
		expect(node?.marks[0]?.type.name).toBe('textColor');
		expect(node?.marks[0]?.attrs.color).toBe('#112233');
	});
});
