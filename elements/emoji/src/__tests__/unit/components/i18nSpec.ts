import { createIntl } from 'react-intl';

import { messages } from '../../../components/i18n';

describe('emoji component messages', () => {
	it('defines unique translation ids and an English fallback for every message', () => {
		const descriptors = Object.values(messages);
		expect(new Set(descriptors.map(({ id }) => id)).size).toBe(descriptors.length);
		for (const descriptor of descriptors) {
			expect(descriptor.id).toMatch(/^(fabric\.)?emoji\./);
			expect(descriptor.defaultMessage).toMatch(/\S/);
		}
	});

	it('interpolates the emoji short name into the fallback delete instructions', () => {
		const intl = createIntl({ locale: 'en' });

		expect(
			intl.formatMessage(messages.deleteEmojiTooltipForScreenreader, { shortName: ':wave:' }),
		).toBe('To delete :wave: emoji, press Backspace');
	});
});
