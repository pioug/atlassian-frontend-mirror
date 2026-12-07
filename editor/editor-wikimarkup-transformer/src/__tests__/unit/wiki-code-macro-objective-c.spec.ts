import { WikiMarkupTransformer } from '../../index';

it.each(['objc', 'OBJC'])('normalizes the %s language alias', (language) => {
	const code = new WikiMarkupTransformer().parse(`{code:${language}}int count;{code}`).firstChild;

	expect(code?.type.name).toBe('codeBlock');
	expect(code?.attrs.language).toBe('objective-c');
	expect(code?.textContent).toBe('int count;');
});
