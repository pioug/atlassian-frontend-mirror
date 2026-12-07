import { pickerClickedEvent } from '../../../../util/analytics/pickerClickedEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('pickerClickedEvent', () => {
	it('creates a ui "clicked" picker event for an emoji without a skin tone', () => {
		expect(
			pickerClickedEvent({
				queryLength: 4,
				emojiId: '1f600',
				category: 'PEOPLE',
				type: 'STANDARD',
				duration: 120,
			}),
		).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'emoji',
			attributes: {
				...packageAttributes,
				queryLength: 4,
				emojiId: '1f600',
				category: 'PEOPLE',
				type: 'STANDARD',
				duration: 120,
			},
		});
	});

	it('adds the skin tone and base emoji id while keeping the full emoji id', () => {
		const { attributes } = pickerClickedEvent({
			queryLength: 0,
			emojiId: '1f44d-1f3fe',
			category: 'PEOPLE',
			type: 'STANDARD',
			duration: 1,
		});

		expect(attributes).toMatchObject({
			emojiId: '1f44d-1f3fe',
			skinToneModifier: 'mediumDark',
			baseEmojiId: '1f44d',
		});
	});

	it('does not add skin tone attributes for a custom emoji id', () => {
		const { attributes } = pickerClickedEvent({
			queryLength: 0,
			emojiId: 'b2a1e9f0-custom',
			category: 'CUSTOM',
			type: 'SITE',
			duration: 1,
		});

		expect(attributes).not.toHaveProperty('skinToneModifier');
		expect(attributes).not.toHaveProperty('baseEmojiId');
	});

	it('prefers an explicitly supplied skin tone and base emoji id over the detected ones', () => {
		const { attributes } = pickerClickedEvent({
			queryLength: 0,
			emojiId: '1f44d-1f3fb',
			category: 'PEOPLE',
			type: 'STANDARD',
			duration: 1,
			skinToneModifier: 'dark',
			baseEmojiId: 'explicit-base',
		});

		expect(attributes).toMatchObject({
			skinToneModifier: 'dark',
			baseEmojiId: 'explicit-base',
		});
	});
});
