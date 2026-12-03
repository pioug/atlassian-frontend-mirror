import type { ReactElement } from 'react';

import { createIntl } from 'react-intl';

import AiGenerativeTextSummaryIcon from '@atlaskit/icon/core/ai-generative-text-summary';

import { getPromptAction, RovoChatPromptKey } from '../index';

describe('getPromptAction', () => {
	const intl = createIntl({ locale: 'en' });
	const url = 'https://docs.google.com/spreadsheets/d/abc123/edit';

	describe('SUMMARIZE_LINK', () => {
		const getIconType = () =>
			(
				getPromptAction({ promptKey: RovoChatPromptKey.SUMMARIZE_LINK, intl, url })
					?.icon as ReactElement
			).type;

		it('uses the summary icon', () => {
			expect(getIconType()).toBe(AiGenerativeTextSummaryIcon);
		});
	});
});
