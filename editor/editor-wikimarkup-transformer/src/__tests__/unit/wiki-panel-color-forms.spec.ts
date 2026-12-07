import { WikiMarkupTransformer } from '../../index';

it('keeps the title and the body in a panel styled with unprefixed hex', () => {
	const panel = new WikiMarkupTransformer().parse(
		'{panel:bgColor=ffebe6|title=Notes}Body{panel}',
	).firstChild;

	expect(panel?.attrs.panelType).toBe('error');
	expect(panel?.firstChild?.toJSON()).toMatchObject({
		type: 'paragraph',
		content: [{ text: 'Notes', marks: [{ type: 'strong' }] }],
	});
	expect(panel?.lastChild?.textContent).toBe('Body');
});
