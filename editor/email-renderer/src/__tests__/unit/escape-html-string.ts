import { escapeHtmlString } from '../../escape-html-string';

describe('escapeHtmlString', () => {
	it('should return an empty string for undefined', () => {
		expect(escapeHtmlString(undefined)).toBe('');
	});

	it('should return an empty string for null', () => {
		expect(escapeHtmlString(null)).toBe('');
	});

	it('should return an empty string for an empty string', () => {
		expect(escapeHtmlString('')).toBe('');
	});

	it('should return plain text unchanged', () => {
		expect(escapeHtmlString('Hello world')).toBe('Hello world');
	});

	it('should escape less-than signs', () => {
		expect(escapeHtmlString('1 < 2')).toBe('1 &lt; 2');
	});

	it('should escape greater-than signs', () => {
		expect(escapeHtmlString('2 > 1')).toBe('2 &gt; 1');
	});

	it('should escape every occurrence of angle brackets', () => {
		expect(escapeHtmlString('<<a>>')).toBe('&lt;&lt;a&gt;&gt;');
	});

	it('should escape a script tag', () => {
		expect(escapeHtmlString('<script>alert(1)</script>')).toBe(
			'&lt;script&gt;alert(1)&lt;/script&gt;',
		);
	});

	it('should not escape ampersands or quotes', () => {
		expect(escapeHtmlString('a & b "c" \'d\'')).toBe('a & b "c" \'d\'');
	});
});
