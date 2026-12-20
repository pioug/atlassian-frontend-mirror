import type { AnalyticsEventPayload } from '@atlaskit/analytics-next/AnalyticsEvent';
import type { CreateUIAnalyticsEvent } from '@atlaskit/analytics-next/types';

import { type EmojiDescription, SearchSourceTypes } from '../../../types';
import * as analytics from '../../../util/analytics/analytics';
import {
	aiGenerationCompletedEvent,
	aiGenerationFailedEvent,
	aiGenerationStartedEvent,
	categoryClickedEvent,
	closedPickerEvent,
	createAndFireEventInElementsChannel,
	createEvent,
	deleteBeginEvent,
	deleteCancelEvent,
	deleteConfirmEvent,
	emojiPickerEvent,
	emojiUploaderEvent,
	extractCommonAttributes,
	extractErrorInfo,
	getSkinTone,
	openedPickerEvent,
	pickerClickedEvent,
	pickerSearchedEvent,
	recordFailed,
	recordFailedEmoji,
	recordSelectionFailedSli,
	recordSelectionSucceededSli,
	recordSucceeded,
	recordSucceededEmoji,
	selectedFileEvent,
	skinTones,
	skintoneSelectorEvent,
	toneSelectedEvent,
	toneSelectorClosedEvent,
	toneSelectorOpenedEvent,
	typeaheadCancelledEvent,
	typeaheadRenderedEvent,
	typeaheadSelectedEvent,
	uploadBeginButton,
	uploadCancelButton,
	uploadConfirmButton,
	uploadFailedEvent,
	uploadSucceededEvent,
} from '../../../util/analytics/analytics';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

const emoji: EmojiDescription = {
	id: '1f600',
	shortName: ':grinning:',
	type: 'STANDARD',
	category: 'PEOPLE',
	representation: undefined,
	searchable: true,
};

const listedEmojiWithId = (id?: string): EmojiDescription => ({
	id,
	shortName: ':emoji:',
	type: 'STANDARD',
	category: 'PEOPLE',
	representation: undefined,
	searchable: true,
});

/**
 * Mimics analytics-next: the created event is cloned and the clone is fired on a channel.
 */
const createSliAnalyticsEventMock = () => {
	const fire = jest.fn();
	const createAnalyticsEvent = jest.fn((payload: AnalyticsEventPayload) => ({
		payload,
		clone: () => ({ payload, fire }),
	})) as unknown as jest.MockedFunction<CreateUIAnalyticsEvent>;
	return { createAnalyticsEvent, fire };
};

const attributesForId = (emojiId: string) =>
	pickerClickedEvent({
		queryLength: 0,
		emojiId,
		category: 'PEOPLE',
		type: 'STANDARD',
		duration: 1,
	}).attributes;

const makeMatcher = (attrs: any) =>
	expect.objectContaining({
		packageName: expect.any(String),
		packageVersion: expect.any(String),
		...attrs,
		queryLength: 0,
		category: 'PEOPLE',
		type: 'STANDARD',
		duration: 1,
	});

describe('Picker clicked', () => {
	describe('SkinToneModifier', () => {
		it('should detect skin tones', () => {
			expect(attributesForId('1f3c2-1f3fb')).toEqual(
				makeMatcher({
					skinToneModifier: 'light',
					baseEmojiId: '1f3c2',
				}),
			);

			expect(attributesForId('1f9d7-1f3fc')).toEqual(
				makeMatcher({
					skinToneModifier: 'mediumLight',
					baseEmojiId: '1f9d7',
				}),
			);

			expect(attributesForId('1f939-1f3fd')).toEqual(
				makeMatcher({
					skinToneModifier: 'medium',
					baseEmojiId: '1f939',
				}),
			);

			expect(attributesForId('1f3c4-1f3fe')).toEqual(
				makeMatcher({
					skinToneModifier: 'mediumDark',
					baseEmojiId: '1f3c4',
				}),
			);

			expect(attributesForId('1f6c0-1f3ff')).toEqual(
				makeMatcher({
					skinToneModifier: 'dark',
					baseEmojiId: '1f6c0',
				}),
			);
		});
	});
});

describe('createAndFireEventInElementsChannel', () => {
	const createAnalyticsEventMock = () => {
		const fire = jest.fn();
		const consumerEvent = { clone: jest.fn(() => ({ fire })) };
		const createAnalyticsEvent = jest.fn(() => consumerEvent);
		return { createAnalyticsEvent, consumerEvent, fire };
	};

	it('creates the event from the payload and fires a clone of it on the fabric-elements channel', () => {
		const { createAnalyticsEvent, consumerEvent, fire } = createAnalyticsEventMock();
		const payload = pickerClickedEvent({
			queryLength: 2,
			emojiId: '1f600',
			category: 'PEOPLE',
			type: 'STANDARD',
			duration: 10,
		});

		createAndFireEventInElementsChannel(payload)(
			createAnalyticsEvent as unknown as CreateUIAnalyticsEvent,
		);

		expect(createAnalyticsEvent).toHaveBeenCalledTimes(1);
		expect(createAnalyticsEvent).toHaveBeenCalledWith(payload);
		expect(consumerEvent.clone).toHaveBeenCalledTimes(1);
		expect(fire).toHaveBeenCalledTimes(1);
		expect(fire).toHaveBeenCalledWith('fabric-elements');
	});

	it('returns the created event so the consumer can still fire it on their own channel', () => {
		const { createAnalyticsEvent, consumerEvent } = createAnalyticsEventMock();

		const result = createAndFireEventInElementsChannel({ action: 'opened' })(
			createAnalyticsEvent as unknown as CreateUIAnalyticsEvent,
		);

		expect(result).toBe(consumerEvent);
	});

	it('does not fire anything until it is given createAnalyticsEvent', () => {
		const { createAnalyticsEvent } = createAnalyticsEventMock();

		createAndFireEventInElementsChannel({ action: 'opened' });

		expect(createAnalyticsEvent).not.toHaveBeenCalled();
	});

	it('does not throw when the created event cannot be cloned', () => {
		const consumerEvent = { clone: jest.fn(() => null) };
		const createAnalyticsEvent = jest.fn(() => consumerEvent);

		const result = createAndFireEventInElementsChannel({ action: 'opened' })(
			createAnalyticsEvent as unknown as CreateUIAnalyticsEvent,
		);

		expect(result).toBe(consumerEvent);
	});
});

describe('deprecated analytics re-exports', () => {
	it.each([
		'recordSucceededEmoji',
		'recordSucceeded',
		'recordFailedEmoji',
		'recordFailed',
		'openedPickerEvent',
		'closedPickerEvent',
		'pickerClickedEvent',
		'categoryClickedEvent',
		'pickerSearchedEvent',
		'toneSelectedEvent',
		'toneSelectorOpenedEvent',
		'toneSelectorClosedEvent',
		'uploadBeginButton',
		'uploadConfirmButton',
		'uploadCancelButton',
		'uploadSucceededEvent',
		'uploadFailedEvent',
		'aiGenerationStartedEvent',
		'aiGenerationCompletedEvent',
		'aiGenerationFailedEvent',
		'deleteBeginEvent',
		'deleteConfirmEvent',
		'deleteCancelEvent',
		'selectedFileEvent',
		'typeaheadCancelledEvent',
		'typeaheadSelectedEvent',
		'typeaheadRenderedEvent',
		'recordSelectionSucceededSli',
		'recordSelectionFailedSli',
		'extractErrorInfo',
		'createEvent',
		'emojiPickerEvent',
		'skinTones',
		'getSkinTone',
		'skintoneSelectorEvent',
		'emojiUploaderEvent',
		'extractCommonAttributes',
	] as const)('re-exports %s from its own module', (name) => {
		const source = jest.requireActual(`../../../util/analytics/${name}`);

		expect(analytics[name]).toBeDefined();
		expect(analytics[name]).toBe(source[name]);
	});
});

describe('aiGenerationCompletedEvent', () => {
	it('creates an operational "completed" event carrying the generation duration', () => {
		expect(aiGenerationCompletedEvent({ duration: 1234 })).toStrictEqual({
			eventType: 'operational',
			action: 'completed',
			actionSubject: 'emojiPickerAiGeneration',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes, duration: 1234 },
		});
	});
});

describe('aiGenerationFailedEvent', () => {
	it('creates an operational "failed" event carrying the error type', () => {
		expect(aiGenerationFailedEvent({ errorType: 'timeout' })).toStrictEqual({
			eventType: 'operational',
			action: 'failed',
			actionSubject: 'emojiPickerAiGeneration',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes, errorType: 'timeout' },
		});
	});
});

describe('aiGenerationStartedEvent', () => {
	it('creates a ui "started" event for the generate button carrying the prompt length', () => {
		expect(aiGenerationStartedEvent({ promptLength: 42 })).toStrictEqual({
			eventType: 'ui',
			action: 'started',
			actionSubject: 'emojiPickerAiGeneration',
			actionSubjectId: 'generateButton',
			attributes: { ...packageAttributes, promptLength: 42 },
		});
	});
});

describe('categoryClickedEvent', () => {
	it('creates a ui "clicked" event for the picker category carrying the category', () => {
		expect(categoryClickedEvent({ category: 'FLAGS' })).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'category',
			attributes: { ...packageAttributes, category: 'FLAGS' },
		});
	});
});

describe('closedPickerEvent', () => {
	it('creates a ui "closed" picker event carrying how long the picker was open', () => {
		expect(closedPickerEvent({ duration: 5000 })).toStrictEqual({
			eventType: 'ui',
			action: 'closed',
			actionSubject: 'emojiPicker',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes, duration: 5000 },
		});
	});
});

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

describe('deleteBeginEvent', () => {
	it('creates a ui "clicked" picker event for deleteEmojiTrigger carrying the emoji id', () => {
		expect(deleteBeginEvent({ emojiId: 'custom-emoji-1' })).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'deleteEmojiTrigger',
			attributes: { ...packageAttributes, emojiId: 'custom-emoji-1' },
		});
	});

	it('omits the emoji id when none is known', () => {
		expect(deleteBeginEvent({})).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'deleteEmojiTrigger',
			attributes: { ...packageAttributes },
		});
	});
});

describe('deleteCancelEvent', () => {
	it('creates a ui "clicked" picker event for deleteEmojiCancel carrying the emoji id', () => {
		expect(deleteCancelEvent({ emojiId: 'custom-emoji-1' })).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'deleteEmojiCancel',
			attributes: { ...packageAttributes, emojiId: 'custom-emoji-1' },
		});
	});

	it('omits the emoji id when none is known', () => {
		expect(deleteCancelEvent({})).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'deleteEmojiCancel',
			attributes: { ...packageAttributes },
		});
	});
});

describe('deleteConfirmEvent', () => {
	it('creates a ui "clicked" picker event for deleteEmojiConfirm carrying the emoji id', () => {
		expect(deleteConfirmEvent({ emojiId: 'custom-emoji-1' })).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'deleteEmojiConfirm',
			attributes: { ...packageAttributes, emojiId: 'custom-emoji-1' },
		});
	});

	it('omits the emoji id when none is known', () => {
		expect(deleteConfirmEvent({})).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'deleteEmojiConfirm',
			attributes: { ...packageAttributes },
		});
	});
});

describe('emojiPickerEvent', () => {
	it('creates a ui picker event with only the package attributes when given just an action', () => {
		expect(emojiPickerEvent('opened')).toStrictEqual({
			eventType: 'ui',
			action: 'opened',
			actionSubject: 'emojiPicker',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes },
		});
	});

	it('passes through the attributes and action subject id', () => {
		expect(emojiPickerEvent('clicked', { category: 'FOODS' }, 'category')).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'category',
			attributes: { ...packageAttributes, category: 'FOODS' },
		});
	});

	it('falls back to no extra attributes when attributes are explicitly undefined', () => {
		expect(emojiPickerEvent('clicked', undefined, 'emoji')).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'emoji',
			attributes: { ...packageAttributes },
		});
	});
});

describe('emojiUploaderEvent', () => {
	it('creates a ui uploader event with only the package attributes when given just an action', () => {
		expect(emojiUploaderEvent('clicked')).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiUploader',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes },
		});
	});

	it('passes through the action subject id and attributes', () => {
		expect(emojiUploaderEvent('clicked', 'confirmButton', { retry: true })).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiUploader',
			actionSubjectId: 'confirmButton',
			attributes: { ...packageAttributes, retry: true },
		});
	});

	it('supports attributes without an action subject id', () => {
		expect(emojiUploaderEvent('dismissed', undefined, { reason: 'escape' })).toStrictEqual({
			eventType: 'ui',
			action: 'dismissed',
			actionSubject: 'emojiUploader',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes, reason: 'escape' },
		});
	});
});

describe('extractCommonAttributes', () => {
	const emojiWithId = (id?: string): EmojiDescription => ({
		id,
		shortName: `:${id ?? 'no-id'}:`,
		type: 'STANDARD',
		category: 'PEOPLE',
		representation: undefined,
		searchable: true,
	});

	it('returns empty defaults when there is no query and no emoji list', () => {
		expect(extractCommonAttributes()).toStrictEqual({
			queryLength: 0,
			spaceInQuery: false,
			emojiIds: [],
		});
	});

	it('treats an empty query the same as a missing query', () => {
		expect(extractCommonAttributes('', [])).toStrictEqual({
			queryLength: 0,
			spaceInQuery: false,
			emojiIds: [],
		});
	});

	it('reports the query length and no space for a single-word query', () => {
		expect(extractCommonAttributes(':smile')).toMatchObject({
			queryLength: 6,
			spaceInQuery: false,
		});
	});

	it.each([
		['in the middle', ':thumbs up'],
		['at the start', ' up'],
		['at the end', ':thumbs '],
		['as the whole query', ' '],
	])('detects a space %s of the query', (_position, query) => {
		expect(extractCommonAttributes(query)).toMatchObject({
			queryLength: query.length,
			spaceInQuery: true,
		});
	});

	it('lists the emoji ids in the order of the emoji list', () => {
		const emojiList = [emojiWithId('1f600'), emojiWithId('1f44d'), emojiWithId('custom-1')];

		expect(extractCommonAttributes('q', emojiList).emojiIds).toStrictEqual([
			'1f600',
			'1f44d',
			'custom-1',
		]);
	});

	it('skips emojis that have no id', () => {
		const emojiList = [
			emojiWithId('1f600'),
			emojiWithId(undefined),
			emojiWithId(''),
			emojiWithId('1f44d'),
		];

		expect(extractCommonAttributes('q', emojiList).emojiIds).toStrictEqual(['1f600', '1f44d']);
	});

	it('keeps only the first 20 emoji ids', () => {
		const emojiList = Array.from({ length: 25 }, (_, index) => emojiWithId(`emoji-${index}`));

		const { emojiIds } = extractCommonAttributes('q', emojiList);

		expect(emojiIds).toHaveLength(20);
		expect(emojiIds[0]).toBe('emoji-0');
		expect(emojiIds[19]).toBe('emoji-19');
	});

	it('applies the limit of 20 after emojis without an id have been skipped', () => {
		const emojiList = [
			emojiWithId(undefined),
			...Array.from({ length: 20 }, (_, index) => emojiWithId(`emoji-${index}`)),
		];

		const { emojiIds } = extractCommonAttributes('q', emojiList);

		expect(emojiIds).toHaveLength(20);
		expect(emojiIds[19]).toBe('emoji-19');
	});

	it('returns the emoji ids even when there is no query', () => {
		expect(extractCommonAttributes(undefined, [emojiWithId('1f600')])).toStrictEqual({
			queryLength: 0,
			spaceInQuery: false,
			emojiIds: ['1f600'],
		});
	});
});

describe('extractErrorInfo', () => {
	it('reduces an Error to its name and message', () => {
		expect(extractErrorInfo(new Error('Request failed'))).toStrictEqual({
			name: 'Error',
			message: 'Request failed',
		});
	});

	it('keeps the name of built-in Error subclasses', () => {
		expect(extractErrorInfo(new TypeError('Not a function'))).toStrictEqual({
			name: 'TypeError',
			message: 'Not a function',
		});
	});

	it('keeps a custom name and drops any other properties of a custom Error', () => {
		class UploadError extends Error {
			code = 413;

			constructor(message: string) {
				super(message);
				this.name = 'UploadError';
			}
		}

		expect(extractErrorInfo(new UploadError('File too large'))).toStrictEqual({
			name: 'UploadError',
			message: 'File too large',
		});
	});

	it('reports an empty message for an Error created without one', () => {
		expect(extractErrorInfo(new Error())).toStrictEqual({ name: 'Error', message: '' });
	});

	it('returns a service error object untouched', () => {
		const serviceError = { code: 500, reason: 'Internal Server Error' };

		expect(extractErrorInfo(serviceError)).toBe(serviceError);
	});

	it('does not treat a plain object that only looks like an Error as an Error', () => {
		const errorLike = { name: 'Error', message: 'nope', stack: 'trace' };

		expect(extractErrorInfo(errorLike)).toBe(errorLike);
	});

	it.each([
		['a string', 'boom'],
		['a number', 404],
		['null', null],
		['undefined', undefined],
	])('returns %s as is', (_description, value) => {
		expect(extractErrorInfo(value)).toBe(value);
	});
});

describe('getSkinTone', () => {
	it.each([
		['1f44d-1f3fb', 'light'],
		['1f44d-1f3fc', 'mediumLight'],
		['1f44d-1f3fd', 'medium'],
		['1f44d-1f3fe', 'mediumDark'],
		['1f44d-1f3ff', 'dark'],
	])('detects the skin tone of %s as %s and strips it from the base id', (emojiId, tone) => {
		expect(getSkinTone(emojiId)).toStrictEqual({
			skinToneModifier: tone,
			baseEmojiId: '1f44d',
		});
	});

	it('strips a skin tone modifier that sits in the middle of a multi-part emoji id', () => {
		expect(getSkinTone('1f468-1f3fd-200d-1f4bb')).toStrictEqual({
			skinToneModifier: 'medium',
			baseEmojiId: '1f468-200d-1f4bb',
		});
	});

	it('returns nothing for an emoji id without a skin tone modifier', () => {
		expect(getSkinTone('1f44d')).toStrictEqual({});
	});

	it('returns nothing for a multi-part emoji id without a skin tone modifier', () => {
		expect(getSkinTone('1f468-200d-1f4bb')).toStrictEqual({});
	});

	it('does not treat a standalone skin tone code point as a modifier', () => {
		expect(getSkinTone('1f3fb')).toStrictEqual({});
	});

	it('returns nothing for a custom (non-unicode) emoji id', () => {
		expect(getSkinTone('2b3c1a9e-7a0d-4f0b-9c7e-3d1f3fa0aa11')).toStrictEqual({});
	});

	it.each([
		['undefined', undefined],
		['an empty string', ''],
	])('returns nothing when the emoji id is %s', (_description, emojiId) => {
		expect(getSkinTone(emojiId)).toStrictEqual({});
	});

	it('can be spread into attributes without adding keys when there is no skin tone', () => {
		expect({ emojiId: '1f44d', ...getSkinTone('1f44d') }).toStrictEqual({ emojiId: '1f44d' });
	});
});

describe('openedPickerEvent', () => {
	it('creates a ui "opened" picker event with only the package attributes', () => {
		expect(openedPickerEvent()).toStrictEqual({
			eventType: 'ui',
			action: 'opened',
			actionSubject: 'emojiPicker',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes },
		});
	});
});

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

describe('pickerSearchedEvent', () => {
	it('creates a ui "searched" event for the picker query carrying the query length and match count', () => {
		expect(pickerSearchedEvent({ queryLength: 3, numMatches: 0 })).toStrictEqual({
			eventType: 'ui',
			action: 'searched',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'query',
			attributes: { ...packageAttributes, queryLength: 3, numMatches: 0 },
		});
	});
});

describe('recordFailed', () => {
	it.each([SearchSourceTypes.PICKER, SearchSourceTypes.TYPEAHEAD] as const)(
		'creates an operational "failed" selection-record event for the %s source',
		(source) => {
			expect(recordFailed(source)).toStrictEqual({
				eventType: 'operational',
				action: 'failed',
				actionSubject: 'recordEmojiSelection',
				actionSubjectId: undefined,
				attributes: { ...packageAttributes, source },
			});
		},
	);
});

describe('recordFailedEmoji', () => {
	it('creates an operational "failed" selection-record event describing the emoji and source', () => {
		expect(recordFailedEmoji(emoji)(SearchSourceTypes.PICKER)).toStrictEqual({
			eventType: 'operational',
			action: 'failed',
			actionSubject: 'recordEmojiSelection',
			actionSubjectId: undefined,
			attributes: {
				...packageAttributes,
				source: 'picker',
				emojiId: '1f600',
				emojiType: 'STANDARD',
				emojiCategory: 'PEOPLE',
			},
		});
	});

	it('reuses the same emoji for events from different sources', () => {
		const forSource = recordFailedEmoji(emoji);

		expect(forSource(SearchSourceTypes.PICKER).attributes.source).toBe('picker');
		expect(forSource(SearchSourceTypes.TYPEAHEAD).attributes.source).toBe('typeahead');
	});

	it('leaves the emoji attributes undefined when there is no emoji', () => {
		expect(recordFailedEmoji(undefined)(SearchSourceTypes.TYPEAHEAD)).toStrictEqual({
			eventType: 'operational',
			action: 'failed',
			actionSubject: 'recordEmojiSelection',
			actionSubjectId: undefined,
			attributes: {
				...packageAttributes,
				source: 'typeahead',
				emojiId: undefined,
				emojiType: undefined,
				emojiCategory: undefined,
			},
		});
	});
});

describe('recordSelectionFailedSli', () => {
	const error = new Error('Failed to record selection');

	it('fires a typeahead selection failure event for the emoji on the editor channel', async () => {
		const { createAnalyticsEvent, fire } = createSliAnalyticsEventMock();

		await expect(recordSelectionFailedSli(emoji, { createAnalyticsEvent })(error)).rejects.toBe(
			error,
		);

		expect(createAnalyticsEvent).toHaveBeenCalledTimes(1);
		expect(createAnalyticsEvent).toHaveBeenCalledWith({
			eventType: 'operational',
			action: 'failed',
			actionSubject: 'recordEmojiSelection',
			actionSubjectId: undefined,
			attributes: {
				packageName: expect.any(String),
				packageVersion: expect.any(String),
				source: 'typeahead',
				emojiId: '1f600',
				emojiType: 'STANDARD',
				emojiCategory: 'PEOPLE',
			},
		});
		expect(fire).toHaveBeenCalledTimes(1);
		expect(fire).toHaveBeenCalledWith('editor');
	});

	it('fires the event without emoji details when there is no emoji', async () => {
		const { createAnalyticsEvent, fire } = createSliAnalyticsEventMock();

		await expect(recordSelectionFailedSli(undefined, { createAnalyticsEvent })(error)).rejects.toBe(
			error,
		);

		// @ts-expect-error - TS2532 - Value may be undefined.
		expect(createAnalyticsEvent.mock.calls[0][0].attributes).toMatchObject({
			source: 'typeahead',
			emojiId: undefined,
			emojiType: undefined,
			emojiCategory: undefined,
		});
		expect(fire).toHaveBeenCalledWith('editor');
	});

	it('does not fire anything until the returned callback is invoked', () => {
		const { createAnalyticsEvent } = createSliAnalyticsEventMock();

		recordSelectionFailedSli(emoji, { createAnalyticsEvent });

		expect(createAnalyticsEvent).not.toHaveBeenCalled();
	});

	it('rejects with the very same error it was given, so callers can keep handling it', async () => {
		const { createAnalyticsEvent } = createSliAnalyticsEventMock();

		const result = recordSelectionFailedSli(emoji, { createAnalyticsEvent })(error);

		await expect(result).rejects.toBe(error);
	});

	it.each([
		['no options are given', undefined],
		['the options have no createAnalyticsEvent', {}],
		['createAnalyticsEvent is undefined', { createAnalyticsEvent: undefined }],
	])('still rejects with the error when %s', async (_description, options) => {
		await expect(recordSelectionFailedSli(emoji, options)(error)).rejects.toBe(error);
	});
});

describe('recordSelectionSucceededSli', () => {
	it('fires a typeahead selection success event for the emoji on the editor channel', () => {
		const { createAnalyticsEvent, fire } = createSliAnalyticsEventMock();

		recordSelectionSucceededSli(emoji, { createAnalyticsEvent })();

		expect(createAnalyticsEvent).toHaveBeenCalledTimes(1);
		expect(createAnalyticsEvent).toHaveBeenCalledWith({
			eventType: 'operational',
			action: 'succeeded',
			actionSubject: 'recordEmojiSelection',
			actionSubjectId: undefined,
			attributes: {
				packageName: expect.any(String),
				packageVersion: expect.any(String),
				source: 'typeahead',
				emojiId: '1f600',
				emojiType: 'STANDARD',
				emojiCategory: 'PEOPLE',
			},
		});
		expect(fire).toHaveBeenCalledTimes(1);
		expect(fire).toHaveBeenCalledWith('editor');
	});

	it('fires the event without emoji details when there is no emoji', () => {
		const { createAnalyticsEvent, fire } = createSliAnalyticsEventMock();

		recordSelectionSucceededSli(undefined, { createAnalyticsEvent })();

		// @ts-expect-error - TS2532 - Value may be undefined.
		expect(createAnalyticsEvent.mock.calls[0][0].attributes).toMatchObject({
			source: 'typeahead',
			emojiId: undefined,
			emojiType: undefined,
			emojiCategory: undefined,
		});
		expect(fire).toHaveBeenCalledWith('editor');
	});

	it('does not fire anything until the returned callback is invoked', () => {
		const { createAnalyticsEvent } = createSliAnalyticsEventMock();

		recordSelectionSucceededSli(emoji, { createAnalyticsEvent });

		expect(createAnalyticsEvent).not.toHaveBeenCalled();
	});

	it('returns nothing', () => {
		const { createAnalyticsEvent } = createSliAnalyticsEventMock();

		expect(recordSelectionSucceededSli(emoji, { createAnalyticsEvent })()).toBeUndefined();
	});

	it.each([
		['no options are given', undefined],
		['the options have no createAnalyticsEvent', {}],
		['createAnalyticsEvent is undefined', { createAnalyticsEvent: undefined }],
	])('does not throw when %s', (_description, options) => {
		expect(() => recordSelectionSucceededSli(emoji, options)()).not.toThrow();
	});
});

describe('recordSucceeded', () => {
	it.each([SearchSourceTypes.PICKER, SearchSourceTypes.TYPEAHEAD] as const)(
		'creates an operational "succeeded" selection-record event for the %s source',
		(source) => {
			expect(recordSucceeded(source)).toStrictEqual({
				eventType: 'operational',
				action: 'succeeded',
				actionSubject: 'recordEmojiSelection',
				actionSubjectId: undefined,
				attributes: { ...packageAttributes, source },
			});
		},
	);
});

describe('recordSucceededEmoji', () => {
	it('creates an operational "succeeded" selection-record event describing the emoji and source', () => {
		expect(recordSucceededEmoji(emoji)(SearchSourceTypes.PICKER)).toStrictEqual({
			eventType: 'operational',
			action: 'succeeded',
			actionSubject: 'recordEmojiSelection',
			actionSubjectId: undefined,
			attributes: {
				...packageAttributes,
				source: 'picker',
				emojiId: '1f600',
				emojiType: 'STANDARD',
				emojiCategory: 'PEOPLE',
			},
		});
	});

	it('reuses the same emoji for events from different sources', () => {
		const forSource = recordSucceededEmoji(emoji);

		expect(forSource(SearchSourceTypes.PICKER).attributes.source).toBe('picker');
		expect(forSource(SearchSourceTypes.TYPEAHEAD).attributes.source).toBe('typeahead');
	});

	it('leaves the emoji attributes undefined when there is no emoji', () => {
		expect(recordSucceededEmoji(undefined)(SearchSourceTypes.TYPEAHEAD)).toStrictEqual({
			eventType: 'operational',
			action: 'succeeded',
			actionSubject: 'recordEmojiSelection',
			actionSubjectId: undefined,
			attributes: {
				...packageAttributes,
				source: 'typeahead',
				emojiId: undefined,
				emojiType: undefined,
				emojiCategory: undefined,
			},
		});
	});
});

describe('selectedFileEvent', () => {
	it('creates a ui "clicked" uploader event for the file chooser with only the package attributes', () => {
		expect(selectedFileEvent()).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiUploader',
			actionSubjectId: 'selectFile',
			attributes: { ...packageAttributes },
		});
	});
});

describe('skinTones', () => {
	it('maps the five Fitzpatrick modifier suffixes (U+1F3FB to U+1F3FF) to tone names, lightest first', () => {
		expect(skinTones).toStrictEqual([
			{ id: '-1f3fb', skinToneModifier: 'light' },
			{ id: '-1f3fc', skinToneModifier: 'mediumLight' },
			{ id: '-1f3fd', skinToneModifier: 'medium' },
			{ id: '-1f3fe', skinToneModifier: 'mediumDark' },
			{ id: '-1f3ff', skinToneModifier: 'dark' },
		]);
	});
});

describe('skintoneSelectorEvent', () => {
	it('creates a ui skin tone selector event with only the package attributes when given just an action', () => {
		expect(skintoneSelectorEvent('cancelled')).toStrictEqual({
			eventType: 'ui',
			action: 'cancelled',
			actionSubject: 'emojiSkintoneSelector',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes },
		});
	});

	it('passes through the attributes', () => {
		expect(skintoneSelectorEvent('clicked', { skinToneModifier: 'dark' })).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiSkintoneSelector',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes, skinToneModifier: 'dark' },
		});
	});
});

describe('toneSelectedEvent', () => {
	it('creates a ui "clicked" skin tone selector event carrying the chosen tone', () => {
		expect(toneSelectedEvent({ skinToneModifier: 'mediumDark' })).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiSkintoneSelector',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes, skinToneModifier: 'mediumDark' },
		});
	});
});

describe('toneSelectorClosedEvent', () => {
	it('creates a ui "cancelled" skin tone selector event with only the package attributes', () => {
		expect(toneSelectorClosedEvent()).toStrictEqual({
			eventType: 'ui',
			action: 'cancelled',
			actionSubject: 'emojiSkintoneSelector',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes },
		});
	});
});

describe('toneSelectorOpenedEvent', () => {
	it('creates a ui "opened" skin tone selector event carrying the current tone', () => {
		expect(toneSelectorOpenedEvent({ skinToneModifier: 'light' })).toStrictEqual({
			eventType: 'ui',
			action: 'opened',
			actionSubject: 'emojiSkintoneSelector',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes, skinToneModifier: 'light' },
		});
	});

	it('keeps an undefined tone when no tone is currently selected', () => {
		expect(toneSelectorOpenedEvent({ skinToneModifier: undefined })).toStrictEqual({
			eventType: 'ui',
			action: 'opened',
			actionSubject: 'emojiSkintoneSelector',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes, skinToneModifier: undefined },
		});
	});
});

describe('typeaheadCancelledEvent', () => {
	it('creates a ui "cancelled" typeahead event describing the duration, query and listed emojis', () => {
		expect(
			typeaheadCancelledEvent(150, ':thumbs up', [
				listedEmojiWithId('1f44d'),
				listedEmojiWithId(undefined),
				listedEmojiWithId('1f44e'),
			]),
		).toStrictEqual({
			eventType: 'ui',
			action: 'cancelled',
			actionSubject: 'emojiTypeahead',
			actionSubjectId: undefined,
			attributes: {
				...packageAttributes,
				duration: 150,
				queryLength: 10,
				spaceInQuery: true,
				emojiIds: ['1f44d', '1f44e'],
			},
		});
	});

	it('falls back to an empty query and no emojis when only the duration is known', () => {
		expect(typeaheadCancelledEvent(0).attributes).toStrictEqual({
			...packageAttributes,
			duration: 0,
			queryLength: 0,
			spaceInQuery: false,
			emojiIds: [],
		});
	});
});

describe('typeaheadRenderedEvent', () => {
	it('creates an operational "rendered" typeahead event describing the duration, query and listed emojis', () => {
		expect(
			typeaheadRenderedEvent(150, ':thumbs up', [
				listedEmojiWithId('1f44d'),
				listedEmojiWithId(undefined),
				listedEmojiWithId('1f44e'),
			]),
		).toStrictEqual({
			eventType: 'operational',
			action: 'rendered',
			actionSubject: 'emojiTypeahead',
			actionSubjectId: undefined,
			attributes: {
				...packageAttributes,
				duration: 150,
				queryLength: 10,
				spaceInQuery: true,
				emojiIds: ['1f44d', '1f44e'],
			},
		});
	});

	it('falls back to an empty query and no emojis when only the duration is known', () => {
		expect(typeaheadRenderedEvent(0).attributes).toStrictEqual({
			...packageAttributes,
			duration: 0,
			queryLength: 0,
			spaceInQuery: false,
			emojiIds: [],
		});
	});
});

describe('typeaheadSelectedEvent', () => {
	const emojiWithId = (id: string, type = 'STANDARD'): EmojiDescription => ({
		id,
		shortName: `:${id}:`,
		type,
		category: 'PEOPLE',
		representation: undefined,
		searchable: true,
	});

	const grinning = emojiWithId('1f600');
	const thumbsUp = emojiWithId('1f44d');
	const siteEmoji = emojiWithId('site-emoji-1', 'SITE');

	it('creates a ui "pressed" typeahead event with the full set of attributes for a keyboard selection', () => {
		expect(
			typeaheadSelectedEvent(
				true,
				300,
				thumbsUp,
				[grinning, thumbsUp, siteEmoji],
				':thumbs up',
				true,
			),
		).toStrictEqual({
			eventType: 'ui',
			action: 'pressed',
			actionSubject: 'emojiTypeahead',
			actionSubjectId: undefined,
			attributes: {
				...packageAttributes,
				duration: 300,
				position: 1,
				queryLength: 10,
				spaceInQuery: true,
				emojiIds: ['1f600', '1f44d', 'site-emoji-1'],
				emojiType: 'STANDARD',
				exactMatch: true,
			},
		});
	});

	it('uses the "clicked" action for a mouse selection', () => {
		expect(typeaheadSelectedEvent(false, 300, thumbsUp, [thumbsUp], ':th').action).toBe('clicked');
	});

	it('falls back to defaults when the emoji list, query and exact match are not provided', () => {
		expect(typeaheadSelectedEvent(false, 50, siteEmoji).attributes).toStrictEqual({
			...packageAttributes,
			duration: 50,
			position: undefined,
			queryLength: 0,
			spaceInQuery: false,
			emojiIds: [],
			emojiType: 'SITE',
			exactMatch: false,
		});
	});

	it('reports position 0 for the first emoji in the list', () => {
		const { attributes } = typeaheadSelectedEvent(true, 1, grinning, [grinning, thumbsUp]);

		expect(attributes.position).toBe(0);
	});

	it('leaves the position undefined when the selected emoji is not in the list', () => {
		const { attributes } = typeaheadSelectedEvent(true, 1, siteEmoji, [grinning, thumbsUp]);

		expect(attributes.position).toBeUndefined();
	});

	it('leaves the position undefined for an empty list', () => {
		const { attributes } = typeaheadSelectedEvent(true, 1, grinning, []);

		expect(attributes.position).toBeUndefined();
		expect(attributes.emojiIds).toStrictEqual([]);
	});

	it('adds the skin tone and base emoji id when a skin tone variation is selected', () => {
		const darkThumbsUp = emojiWithId('1f44d-1f3ff');

		const { attributes } = typeaheadSelectedEvent(true, 1, darkThumbsUp, [grinning, darkThumbsUp]);

		expect(attributes).toMatchObject({
			position: 1,
			skinToneModifier: 'dark',
			baseEmojiId: '1f44d',
		});
	});

	it('does not add skin tone attributes for an emoji without a skin tone', () => {
		const { attributes } = typeaheadSelectedEvent(true, 1, grinning, [grinning]);

		expect(attributes).not.toHaveProperty('skinToneModifier');
		expect(attributes).not.toHaveProperty('baseEmojiId');
	});

	it('normalises an explicit exactMatch of false to false', () => {
		const { attributes } = typeaheadSelectedEvent(
			true,
			1,
			grinning,
			[grinning],
			':grinning:',
			false,
		);

		expect(attributes.exactMatch).toBe(false);
	});
});

describe('uploadBeginButton', () => {
	it('creates a ui "clicked" uploader event for the add button with only the package attributes', () => {
		expect(uploadBeginButton()).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiUploader',
			actionSubjectId: 'addButton',
			attributes: { ...packageAttributes },
		});
	});
});

describe('uploadCancelButton', () => {
	it('creates a ui "clicked" uploader event for the cancel button with only the package attributes', () => {
		expect(uploadCancelButton()).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiUploader',
			actionSubjectId: 'cancelButton',
			attributes: { ...packageAttributes },
		});
	});
});

describe('uploadConfirmButton', () => {
	it('creates a ui "clicked" uploader event for the confirm button on a first attempt', () => {
		expect(uploadConfirmButton({ retry: false })).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiUploader',
			actionSubjectId: 'confirmButton',
			attributes: { ...packageAttributes, retry: false },
		});
	});

	it('flags the event as a retry when confirming after a failed upload', () => {
		expect(uploadConfirmButton({ retry: true })).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiUploader',
			actionSubjectId: 'confirmButton',
			attributes: { ...packageAttributes, retry: true },
		});
	});
});

describe('uploadFailedEvent', () => {
	it('creates an operational "failed" uploader event carrying the reason and duration', () => {
		expect(uploadFailedEvent({ reason: 'Upload failed', duration: 250 })).toStrictEqual({
			eventType: 'operational',
			action: 'failed',
			actionSubject: 'emojiUploader',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes, reason: 'Upload failed', duration: 250 },
		});
	});
});

describe('uploadSucceededEvent', () => {
	it('creates an operational "finished" uploader event carrying the upload duration', () => {
		expect(uploadSucceededEvent({ duration: 250 })).toStrictEqual({
			eventType: 'operational',
			action: 'finished',
			actionSubject: 'emojiUploader',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes, duration: 250 },
		});
	});
});
