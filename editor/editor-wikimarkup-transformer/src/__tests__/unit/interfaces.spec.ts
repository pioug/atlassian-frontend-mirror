import { WikiMarkupTransformer } from '../../index';
import type { Context } from '../../interfaces';

it('uses attachment conversion and hydration together through the typed context', () => {
	const context = {
		conversion: { mediaConversion: { 'diagram.png': { transform: 'diagram-id' } } },
		hydration: { media: { targetCollectionId: 'uploads' } },
	} satisfies Context;

	const parsed = new WikiMarkupTransformer().parse('[^diagram.png]', context);

	expect(parsed.firstChild?.firstChild?.attrs).toMatchObject({
		id: 'diagram-id',
		collection: 'uploads',
	});
});
