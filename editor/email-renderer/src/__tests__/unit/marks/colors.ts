import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import backgroundColor from '../../../marks/background-color';
import textColor from '../../../marks/text-color';

describe('text-color mark serializer', () => {
	it('should render a span with the color style', () => {
		const mark = defaultSchema.marks.textColor.create({ color: '#ff0000' });

		expect(textColor({ mark, text: 'red' })).toBe('<span style="color: #ff0000;">red</span>');
	});

	it('should replace double quotes in the color value with single quotes', () => {
		const mark = defaultSchema.marks.textColor.create({ color: 'rgb("1")' });

		expect(textColor({ mark, text: 'a' })).toBe('<span style="color: rgb(\'1\');">a</span>');
	});
});

describe('background-color mark serializer', () => {
	it('should render a span with the background-color style', () => {
		const mark = defaultSchema.marks.backgroundColor.create({ color: '#ffff00' });

		expect(backgroundColor({ mark, text: 'hi' })).toBe(
			'<span style="background-color: #ffff00;">hi</span>',
		);
	});
});
