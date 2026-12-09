import { getEditorColor } from '../../../parser/color';

it.each([
	['#36B37E', '#36b37e'],
	['invalid', null],
])('normalizes the first color attribute in %j', (name, expected) => {
	expect(getEditorColor({ [name]: '' })).toBe(expected);
});
