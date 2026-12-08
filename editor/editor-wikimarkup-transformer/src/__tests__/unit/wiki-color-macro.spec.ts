import { WikiMarkupTransformer } from '../../index';
import { getEditorColor } from '../../parser/color';

describe('wiki color attributes', () => {
	it('creates a text color mark for a valid hex color', () => {
		const node = new WikiMarkupTransformer().parse('{color:#112233}text{color}').firstChild
			?.firstChild;

		expect(getEditorColor({ '#112233': '' })).toBe('#112233');
		expect(node?.marks[0]?.type.name).toBe('textColor');
		expect(node?.marks[0]?.attrs.color).toBe('#112233');
	});
});
