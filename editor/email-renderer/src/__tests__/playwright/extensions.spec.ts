import { expect, test } from '@af/integration-testing';
import { bodiedExtension, doc, extension, inlineExtension, p } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

const attrs = (extensionKey: string) => ({ extensionType: 'com.example.macros', extensionKey });

test.describe('extensions in an email', () => {
	test('should show the key of an extension in place of its content', async ({ page }) => {
		const email = await renderEmail(page, doc(extension(attrs('chart-macro'))));

		const placeholder = email.getByText('chart-macro');
		await expect(placeholder).toBeVisible();
		await expect(placeholder).toHaveCSS('background-color', 'rgb(235, 236, 240)');
	});

	test('should show the key of a bodied extension and not its body', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(bodiedExtension(attrs('bodied-macro'))(p('Hidden body'))),
		);

		await expect(email.getByText('bodied-macro')).toBeVisible();
		await expect(email.getByText('Hidden body')).toHaveCount(0);
	});

	test('should show the key of an inline extension in the line of its paragraph', async ({
		page,
	}) => {
		const email = await renderEmail(
			page,
			doc(p('Before ', inlineExtension(attrs('inline-macro'))(), ' after')),
		);

		await expect(email.getByText('inline-macro')).toBeVisible();
		await expect(email.getByRole('paragraph')).toContainText('Before');
		await expect(email.getByRole('paragraph')).toContainText('after');
	});
});
