import type { ACTION, ACTION_SUBJECT, INPUT_METHOD } from './enums';
import type { MODE, PLATFORMS } from './general-events';
import type { TrackAEP } from './utils';

export type HeadingCollapseToggledAEP = TrackAEP<
	ACTION.TOGGLED,
	ACTION_SUBJECT.HEADING,
	undefined,
	{
		/** True when the toggle expands the section; false when it collapses it. */
		expanded: boolean;
		headingLevel: number;
		inputMethod: INPUT_METHOD.BUTTON | INPUT_METHOD.KEYBOARD;
		mode: MODE.EDITOR;
		platform: PLATFORMS.WEB;
	},
	undefined
>;

export type BlockCollapseEventPayload = HeadingCollapseToggledAEP;
