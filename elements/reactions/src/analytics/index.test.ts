import UIAnalyticsEvent from '@atlaskit/analytics-next/UIAnalyticsEvent';

import {
	isSampled,
	createAndFireEventInElementsChannel,
	createAndFireSafe,
	createRestSucceededEvent,
	createRestFailedEvent,
	createReactionsRenderedEvent,
	createPickerButtonClickedEvent,
	createPickerCancelledEvent,
	createPickerMoreClickedEvent,
	createReactionHoveredEvent,
	createReactionFocusedEvent,
	createReactionSelectionEvent,
	createReactionClickedEvent,
	extractErrorInfo,
} from './index';

const packageMetadata = {
	packageName: process.env._PACKAGE_NAME_,
	packageVersion: process.env._PACKAGE_VERSION_,
};

describe('reactions analytics', () => {
	afterEach(() => {
		jest.restoreAllMocks();
	});

	it('always samples a rate of one without drawing a random value', () => {
		const random = jest.spyOn(Math, 'random');

		expect(isSampled(1)).toBe(true);
		expect(random).not.toHaveBeenCalled();
	});

	it('never samples a rate of zero without drawing a random value', () => {
		const random = jest.spyOn(Math, 'random');

		expect(isSampled(0)).toBe(false);
		expect(random).not.toHaveBeenCalled();
	});

	it('samples a random value below the sampling threshold', () => {
		jest.spyOn(Math, 'random').mockReturnValue(0.24);

		expect(isSampled(4)).toBe(true);
	});

	it('samples a random value exactly at the sampling threshold', () => {
		jest.spyOn(Math, 'random').mockReturnValue(0.25);

		expect(isSampled(4)).toBe(true);
	});

	it('rejects a random value above the sampling threshold', () => {
		jest.spyOn(Math, 'random').mockReturnValue(0.26);

		expect(isSampled(4)).toBe(false);
	});

	it('fires an event on the elements channel and returns the original event', () => {
		const payload = { action: 'clicked', actionSubject: 'reactionPicker' };
		const onEvent = jest.fn();
		const event = new UIAnalyticsEvent({ payload, handlers: [onEvent] });
		const createAnalyticsEvent = jest.fn(() => event);

		const returnedEvent = createAndFireEventInElementsChannel(payload)(createAnalyticsEvent);

		expect(createAnalyticsEvent).toHaveBeenCalledWith(payload);
		expect(onEvent).toHaveBeenCalledTimes(1);
		expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ payload }), 'fabric-elements');
		expect(returnedEvent).toBe(event);
		expect(event.hasFired).toBe(false);
	});

	it('passes creator arguments and fires the resulting payload safely', () => {
		const payload = { action: 'clicked', emojiId: 'thumbsup' };
		const creator = jest.fn((_emojiId: string, _added: boolean) => payload);
		const onEvent = jest.fn();
		const event = new UIAnalyticsEvent({ payload, handlers: [onEvent] });
		const createAnalyticsEvent = jest.fn(() => event);

		createAndFireSafe(createAnalyticsEvent, creator, 'thumbsup', true);

		expect(creator).toHaveBeenCalledTimes(1);
		expect(creator).toHaveBeenCalledWith('thumbsup', true);
		expect(createAnalyticsEvent).toHaveBeenCalledWith(payload);
		expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ payload }), 'fabric-elements');
	});

	it('does not create a payload when analytics is unavailable', () => {
		const creator = jest.fn(() => ({ action: 'clicked' }));

		expect(createAndFireSafe(undefined, creator)).toBeUndefined();
		expect(creator).not.toHaveBeenCalled();
	});

	it('creates a successful REST event with its action subject', () => {
		expect(createRestSucceededEvent('reaction')).toEqual({
			action: 'succeeded',
			actionSubject: 'reaction',
			eventType: 'operational',
			actionSubjectId: undefined,
			attributes: {
				...packageMetadata,
			},
		});
	});

	it('includes the service error code in a failed REST event', () => {
		expect(createRestFailedEvent('reaction', 503)).toEqual({
			action: 'failed',
			actionSubject: 'reaction',
			eventType: 'operational',
			actionSubjectId: undefined,
			attributes: {
				...packageMetadata,
				errorCode: 503,
			},
		});
	});

	it('allows a failed REST event without an error code', () => {
		expect(createRestFailedEvent('reaction')).toEqual({
			action: 'failed',
			actionSubject: 'reaction',
			eventType: 'operational',
			actionSubjectId: undefined,
			attributes: {
				...packageMetadata,
				errorCode: undefined,
			},
		});
	});

	it('records the duration taken to render reactions', () => {
		jest.spyOn(Date, 'now').mockReturnValue(1250);

		expect(createReactionsRenderedEvent(1000)).toEqual({
			action: 'rendered',
			actionSubject: 'reactionView',
			eventType: 'operational',
			actionSubjectId: undefined,
			attributes: {
				...packageMetadata,
				duration: 250,
			},
		});
	});

	it('leaves render duration undefined for a zero start time', () => {
		expect(createReactionsRenderedEvent(0)).toEqual({
			action: 'rendered',
			actionSubject: 'reactionView',
			eventType: 'operational',
			actionSubjectId: undefined,
			attributes: {
				...packageMetadata,
				duration: undefined,
			},
		});
	});

	it('records the number of emoji when opening the picker', () => {
		expect(createPickerButtonClickedEvent(3)).toEqual({
			action: 'clicked',
			actionSubject: 'reactionPickerButton',
			eventType: 'ui',
			actionSubjectId: undefined,
			attributes: {
				...packageMetadata,
				reactionEmojiCount: 3,
			},
		});
	});

	it('preserves a zero emoji count when opening the picker', () => {
		expect(createPickerButtonClickedEvent(0)).toEqual({
			action: 'clicked',
			actionSubject: 'reactionPickerButton',
			eventType: 'ui',
			actionSubjectId: undefined,
			attributes: {
				...packageMetadata,
				reactionEmojiCount: 0,
			},
		});
	});

	it('records elapsed time when cancelling the picker', () => {
		jest.spyOn(Date, 'now').mockReturnValue(1250);

		expect(createPickerCancelledEvent(1000)).toEqual({
			action: 'cancelled',
			actionSubject: 'reactionPicker',
			eventType: 'ui',
			actionSubjectId: undefined,
			attributes: {
				...packageMetadata,
				duration: 250,
			},
		});
	});

	it('allows cancelling the picker without a start time', () => {
		expect(createPickerCancelledEvent()).toEqual({
			action: 'cancelled',
			actionSubject: 'reactionPicker',
			eventType: 'ui',
			actionSubjectId: undefined,
			attributes: {
				...packageMetadata,
				duration: undefined,
			},
		});
	});

	it('records elapsed time when opening more emoji', () => {
		jest.spyOn(Date, 'now').mockReturnValue(1250);

		expect(createPickerMoreClickedEvent(1000)).toEqual({
			action: 'clicked',
			actionSubject: 'reactionPicker',
			eventType: 'ui',
			actionSubjectId: 'more',
			attributes: {
				...packageMetadata,
				duration: 250,
			},
		});
	});

	it('allows opening more emoji without a start time', () => {
		expect(createPickerMoreClickedEvent()).toEqual({
			action: 'clicked',
			actionSubject: 'reactionPicker',
			eventType: 'ui',
			actionSubjectId: 'more',
			attributes: {
				...packageMetadata,
				duration: undefined,
			},
		});
	});

	it('records elapsed time when hovering a reaction', () => {
		jest.spyOn(Date, 'now').mockReturnValue(1250);

		expect(createReactionHoveredEvent(1000)).toEqual({
			action: 'hovered',
			actionSubject: 'existingReaction',
			eventType: 'ui',
			actionSubjectId: undefined,
			attributes: {
				...packageMetadata,
				duration: 250,
			},
		});
	});

	it('allows hovering a reaction without a start time', () => {
		expect(createReactionHoveredEvent()).toEqual({
			action: 'hovered',
			actionSubject: 'existingReaction',
			eventType: 'ui',
			actionSubjectId: undefined,
			attributes: {
				...packageMetadata,
				duration: undefined,
			},
		});
	});

	it('records elapsed time when focusing a reaction', () => {
		jest.spyOn(Date, 'now').mockReturnValue(1250);

		expect(createReactionFocusedEvent(1000)).toEqual({
			action: 'focused',
			actionSubject: 'existingReaction',
			eventType: 'ui',
			actionSubjectId: undefined,
			attributes: {
				...packageMetadata,
				duration: 250,
			},
		});
	});

	it('allows focusing a reaction without a start time', () => {
		expect(createReactionFocusedEvent()).toEqual({
			action: 'focused',
			actionSubject: 'existingReaction',
			eventType: 'ui',
			actionSubjectId: undefined,
			attributes: {
				...packageMetadata,
				duration: undefined,
			},
		});
	});

	it('records selecting a new reaction from the quick selector', () => {
		expect(createReactionSelectionEvent('quickSelector', 'thumbsup')).toEqual({
			action: 'clicked',
			actionSubject: 'reactionPicker',
			eventType: 'ui',
			actionSubjectId: 'emoji',
			attributes: {
				...packageMetadata,
				duration: undefined,
				source: 'quickSelector',
				previousState: 'new',
				emojiId: 'thumbsup',
			},
		});
	});

	it('records selecting an existing unselected reaction from the emoji picker', () => {
		jest.spyOn(Date, 'now').mockReturnValue(1250);
		const reaction = {
			ari: 'ari',
			containerAri: 'container',
			emojiId: 'thumbsup',
			count: 2,
			reacted: false,
		};

		expect(createReactionSelectionEvent('emojiPicker', 'thumbsup', reaction, 1000)).toEqual({
			action: 'clicked',
			actionSubject: 'reactionPicker',
			eventType: 'ui',
			actionSubjectId: 'emoji',
			attributes: {
				...packageMetadata,
				duration: 250,
				source: 'emojiPicker',
				previousState: 'existingNotReacted',
				emojiId: 'thumbsup',
			},
		});
	});

	it('records selecting an existing reaction that the user has already added', () => {
		const reaction = {
			ari: 'ari',
			containerAri: 'container',
			emojiId: 'thumbsup',
			count: 2,
			reacted: true,
		};

		expect(createReactionSelectionEvent('quickSelector', 'thumbsup', reaction)).toEqual({
			action: 'clicked',
			actionSubject: 'reactionPicker',
			eventType: 'ui',
			actionSubjectId: 'emoji',
			attributes: {
				...packageMetadata,
				duration: undefined,
				source: 'quickSelector',
				previousState: 'existingReacted',
				emojiId: 'thumbsup',
			},
		});
	});

	it('records adding an existing reaction', () => {
		expect(createReactionClickedEvent(true, 'thumbsup')).toEqual({
			action: 'clicked',
			actionSubject: 'existingReaction',
			eventType: 'ui',
			actionSubjectId: undefined,
			attributes: {
				...packageMetadata,
				added: true,
				emojiId: 'thumbsup',
			},
		});
	});

	it('records removing an existing reaction', () => {
		expect(createReactionClickedEvent(false, 'thumbsup')).toEqual({
			action: 'clicked',
			actionSubject: 'existingReaction',
			eventType: 'ui',
			actionSubjectId: undefined,
			attributes: {
				...packageMetadata,
				added: false,
				emojiId: 'thumbsup',
			},
		});
	});

	it('extracts only the name and message from native errors', () => {
		const error = new Error('Service unavailable');

		expect(extractErrorInfo(error)).toEqual({
			name: 'Error',
			message: 'Service unavailable',
		});
	});

	it('preserves the specific name of an error subclass', () => {
		const error = new TypeError('Invalid reaction');

		expect(extractErrorInfo(error)).toEqual({
			name: 'TypeError',
			message: 'Invalid reaction',
		});
	});

	it('passes service error metadata through unchanged', () => {
		const error = { code: 403, reason: 'Forbidden' };

		expect(extractErrorInfo(error)).toBe(error);
	});

	it('passes a null error through unchanged', () => {
		expect(extractErrorInfo(null)).toBeNull();
	});

	it('passes an undefined error through unchanged', () => {
		expect(extractErrorInfo(undefined)).toBeUndefined();
	});
});
