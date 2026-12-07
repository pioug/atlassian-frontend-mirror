import { WikiMarkupTransformer } from '../../index';

it('keeps a smiley before a separator and starts the next cell normally', () => {
	const row = new WikiMarkupTransformer().parse('| :) |Next|').firstChild?.firstChild;
	const paragraph = row?.firstChild?.firstChild;

	expect(row?.childCount).toBe(2);
	expect(paragraph?.toJSON().content).toEqual(
		expect.arrayContaining([expect.objectContaining({ type: 'emoji' })]),
	);
	expect(row?.lastChild?.textContent).toBe('Next');
});
