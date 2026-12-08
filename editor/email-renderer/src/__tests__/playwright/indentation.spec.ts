import { expect, test } from '@af/integration-testing';
import { doc, indentation, p } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('indentation in an email', () => {
	test('should move an indented paragraph 30px to the right for each level', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(
				p('Not indented'),
				indentation({ level: 1 })(p('Level one')),
				indentation({ level: 2 })(p('Level two')),
			),
		);

		const base = await email.getByText('Not indented').boundingBox();
		const levelOne = await email.getByText('Level one').boundingBox();
		const levelTwo = await email.getByText('Level two').boundingBox();
		expect(levelOne!.x - base!.x).toBeCloseTo(30, 1);
		expect(levelTwo!.x - base!.x).toBeCloseTo(60, 1);
	});
});
