import { serializeStyle } from '../../serialize-style';

describe('serializeStyle', () => {
	it('should return an empty string for an empty style', () => {
		expect(serializeStyle({})).toBe('');
	});

	it('should serialize a single property', () => {
		expect(serializeStyle({ color: 'red' })).toBe('color: red;');
	});

	it('should serialize multiple properties without separators between them', () => {
		expect(serializeStyle({ color: 'red', margin: '0px' })).toBe('color: red;margin: 0px;');
	});

	it('should serialize number values', () => {
		expect(serializeStyle({ 'line-height': 20, opacity: 0 })).toBe('line-height: 20;opacity: 0;');
	});

	it('should skip undefined values', () => {
		expect(serializeStyle({ color: 'red', margin: undefined, padding: '1px' })).toBe(
			'color: red;padding: 1px;',
		);
	});

	it('should return an empty string when all values are undefined', () => {
		expect(serializeStyle({ color: undefined })).toBe('');
	});

	it('should keep empty string values', () => {
		expect(serializeStyle({ color: '' })).toBe('color: ;');
	});

	it('should replace double quotes in values with single quotes', () => {
		expect(serializeStyle({ 'font-family': '"Helvetica Neue", Arial' })).toBe(
			"font-family: 'Helvetica Neue', Arial;",
		);
	});
});
