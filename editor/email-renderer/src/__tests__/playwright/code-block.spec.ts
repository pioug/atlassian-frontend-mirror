import { expect, test } from '@af/integration-testing';
import { codeBlock, doc, text } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('code blocks in an email', () => {
	test('should show a code block in a monospace font on a grey background', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(codeBlock({ language: 'javascript' })(text('const a = 1;'))),
		);

		const pre = email.locator('pre');
		await expect(pre).toHaveText('const a = 1;');
		await expect(pre).toHaveCSS('font-family', /monospace/u);
		await expect(pre).toHaveCSS('background-color', 'rgb(244, 245, 247)');
	});

	test('should keep the line breaks and the indentation of a code block', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(codeBlock({ language: 'javascript' })(text('function a() {\n    return 1;\n}'))),
		);

		const pre = email.locator('pre');
		await expect(pre).toHaveCSS('white-space', 'pre-wrap');
		expect(await pre.evaluate((element: HTMLElement) => element.innerText)).toBe(
			'function a() {\n    return 1;\n}',
		);
		// Three lines of 20px.
		await expect(pre).toHaveHeight(60);
	});
});
