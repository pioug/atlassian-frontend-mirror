import { createEvent } from '../../../../util/analytics/createEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('createEvent', () => {
	it('builds a payload from the event type, action, subject, subject id and attributes', () => {
		expect(
			createEvent('ui', 'clicked', 'emojiPicker', 'emoji', { emojiId: '1f600' }),
		).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'emoji',
			attributes: { ...packageAttributes, emojiId: '1f600' },
		});
	});

	it('supports operational events', () => {
		expect(createEvent('operational', 'failed', 'emojiUploader').eventType).toBe('operational');
	});

	it('leaves the action subject id undefined and adds only package attributes when both are omitted', () => {
		expect(createEvent('ui', 'opened', 'emojiPicker')).toStrictEqual({
			eventType: 'ui',
			action: 'opened',
			actionSubject: 'emojiPicker',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes },
		});
	});

	it('falls back to only package attributes when attributes are explicitly undefined', () => {
		expect(
			createEvent('ui', 'opened', 'emojiPicker', 'trigger', undefined).attributes,
		).toStrictEqual({ ...packageAttributes });
	});

	it('lets caller attributes take precedence over the package attributes', () => {
		const { attributes } = createEvent('ui', 'clicked', 'emojiPicker', undefined, {
			packageName: 'custom-package',
			packageVersion: '9.9.9',
		});

		expect(attributes).toStrictEqual({ packageName: 'custom-package', packageVersion: '9.9.9' });
	});

	it('keeps attribute values that are explicitly undefined', () => {
		const { attributes } = createEvent('ui', 'clicked', 'emojiPicker', undefined, {
			emojiId: undefined,
		});

		expect(attributes).toHaveProperty('emojiId', undefined);
	});

	it('does not mutate the attributes it is given', () => {
		const attributes = { duration: 10 };

		const event = createEvent('operational', 'finished', 'emojiUploader', undefined, attributes);

		expect(attributes).toStrictEqual({ duration: 10 });
		expect(event.attributes).not.toBe(attributes);
	});
});
