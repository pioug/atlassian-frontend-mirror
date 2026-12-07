import { createTag } from '../../create-tag';

describe('createTag', () => {
	it('should create a self-closing tag when there are no attrs and no content', () => {
		expect(createTag('br')).toBe('<br/>');
	});

	it('should create a self-closing tag when content is an empty string', () => {
		expect(createTag('td', {}, '')).toBe('<td/>');
	});

	it('should create a self-closing tag when content is null', () => {
		expect(createTag('td', {}, null)).toBe('<td/>');
	});

	it('should wrap content in opening and closing tags', () => {
		expect(createTag('p', undefined, 'Hello')).toBe('<p>Hello</p>');
	});

	it('should not escape the content', () => {
		expect(createTag('p', {}, '<b>bold</b>')).toBe('<p><b>bold</b></p>');
	});

	it('should serialize attributes in insertion order', () => {
		expect(createTag('a', { href: 'http://x.com', title: 'X' }, 'link')).toBe(
			'<a href="http://x.com" title="X">link</a>',
		);
	});

	it('should serialize number attributes as strings', () => {
		expect(createTag('table', { border: 0, cellpadding: 5 })).toBe(
			'<table border="0" cellpadding="5"/>',
		);
	});

	it('should skip attributes with an undefined value', () => {
		expect(createTag('a', { href: undefined, title: 'X' }, 'link')).toBe('<a title="X">link</a>');
	});

	it('should omit the attribute list when all attributes are undefined', () => {
		expect(createTag('a', { href: undefined }, 'link')).toBe('<a>link</a>');
	});

	it('should keep attributes with an empty string value', () => {
		expect(createTag('td', { style: '' })).toBe('<td style=""/>');
	});

	it('should replace double quotes in attribute values with single quotes', () => {
		expect(createTag('div', { title: 'say "hi"' })).toBe('<div title="say \'hi\'"/>');
	});

	it('should escape angle brackets in attribute values', () => {
		expect(createTag('div', { title: '<b>' })).toBe('<div title="&lt;b&gt;"/>');
	});
});
