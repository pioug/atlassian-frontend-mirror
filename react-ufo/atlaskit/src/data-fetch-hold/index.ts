import type { HoldOptions } from '@atlaskit/interaction-context/hold-options';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import type { InteractionType } from '../common';
import { addHold, getActiveInteraction, tryComplete } from '../interaction-metrics';
import scheduleOnPaint from '../segment/schedule-on-paint';

type DataFetchHoldOptions = {
	label: string;
	name: string;
	options?: Pick<HoldOptions, 'type'>;
	/** Holds only interactions of these types. Holds every type when omitted. */
	interactionTypes?: ReadonlyArray<InteractionType>;
};

export function startDataFetchHold({
	label,
	name,
	interactionTypes,
	options,
}: DataFetchHoldOptions): (() => void) | undefined {
	const interaction = getActiveInteraction();

	if (!interaction || interaction.end !== 0) {
		return;
	}

	if (interactionTypes && !interactionTypes.includes(interaction.type)) {
		return;
	}

	const labelStack = [{ name: label }];
	const releaseHold = fg('platform_ufo_loading_state_tst')
		? addHold(interaction.id, labelStack, name, false, undefined, {
				type: options?.type ?? 'network',
			})
		: addHold(interaction.id, labelStack, name, false);
	let released = false;

	return () => {
		if (released) {
			return;
		}
		released = true;

		scheduleOnPaint(() => {
			releaseHold();
			tryComplete(interaction.id);
		});
	};
}
