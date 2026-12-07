import { WikiMarkupTransformer } from '../../index';

it('creates an empty Java block when the legacy language is unknown', () => {
	const block = new WikiMarkupTransformer().parse('{code:unlisted}\n \n{code}').firstChild;

	expect(block?.type.name).toBe('codeBlock');
	expect(block?.attrs.language).toBe('java');
	expect(block?.childCount).toBe(0);
});
