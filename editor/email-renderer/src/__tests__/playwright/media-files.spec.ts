import { expect, test } from '@af/integration-testing';
import { doc, media, mediaGroup, p } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

// The example gives the serializer the metadata of these media IDs.
const file = (id: string) => media({ id, type: 'file', collection: 'collection' });

test.describe('files in an email', () => {
	test('should show a preview and the file name for each file of a media group', async ({
		page,
	}) => {
		const email = await renderEmail(
			page,
			doc(mediaGroup(file('media-type-doc'), file('media-type-video'))),
		);

		await expect(email.getByText('My bachelor thesis.pdf')).toBeVisible();
		await expect(email.getByText('Metallica full concert.mpeg')).toBeVisible();
		const previews = email.locator('.csg-media-preview-img');
		await expect(previews).toHaveCount(2);
		await expect(previews.first()).toHaveWidth(162);
		await expect(previews.first()).toHaveHeight(108);
	});

	test('should show an inline file as its name in the line of the text', async ({ page }) => {
		const email = await renderEmail(page, {
			type: 'doc',
			version: 1,
			content: [
				p('See ', {
					type: 'mediaInline',
					attrs: { id: 'media-type-archive', collection: 'collection' },
				}),
			],
		});

		const name = email.getByText('The Slackening.zip');
		await expect(name).toBeVisible();
		const textBox = await email.getByRole('paragraph').boundingBox();
		const nameBox = await name.boundingBox();
		expect(nameBox!.y).toBeGreaterThanOrEqual(textBox!.y);
		expect(nameBox!.y + nameBox!.height).toBeLessThanOrEqual(textBox!.y + textBox!.height);
	});
});
