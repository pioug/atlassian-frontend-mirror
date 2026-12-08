import { expect, test } from '@af/integration-testing';
import { doc, media, mediaSingle } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

// The example gives the serializer the metadata of these media IDs.
const file = (id: string) => media({ id, type: 'file', collection: 'collection' });

test.describe('images in an email', () => {
	test('should show an image that loads and is not wider than the email', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(mediaSingle({ layout: 'center' })(file('media-type-image'))),
		);

		const image = email.locator('.csg-media-img');
		await expect(image).toBeVisible();
		expect(await image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
		await expect(image).toHaveCSS('max-width', '100%');
	});

	test('should show "Attached file" for an external image', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(
				mediaSingle({ layout: 'center' })(
					media({ type: 'external', url: 'https://example.com/picture.png' }),
				),
			),
		);

		await expect(email.getByText('Attached file')).toBeVisible();
		await expect(email.locator('img[src^="https://example.com"]')).toHaveCount(0);
	});
});
