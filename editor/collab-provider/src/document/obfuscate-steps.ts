import type { ADFEntity } from '@atlaskit/adf-utils/types';
import type { ResolvedEditorState } from '@atlaskit/editor-common/collab';
import type { JSONDocNode } from '@atlaskit/editor-json-transformer/types';
import type { Step as ProseMirrorStep } from '@atlaskit/editor-prosemirror/transform-override';

import { getDocAdfWithObfuscationFromJSON, getObfuscatedSteps } from '../helpers/utils';

/**
 * Obfuscates unconfirmed steps and, when given, the current document, for analytics
 */
export const obfuscateStepsAndState = (
	unconfirmedSteps: readonly ProseMirrorStep[] | undefined,
	currentState?: ResolvedEditorState<JSONDocNode>,
): {
	obfuscatedDoc: string | ADFEntity | null | undefined;
	obfuscatedSteps:
		| string
		| {
				stepContent: ADFEntity[] | null;
				stepMetadata:
					| {
							createdOffline?: boolean;
							prevStepId?: string;
							rebased?: boolean;
							reqId?: string;
							schemaVersion?: string;
							source?: string;
							stepId?: string;
							traceId?: string;
							unconfirmedStepAfterRecovery?: boolean;
					  }
					| undefined;
				stepPositions: {
					from?: number | undefined;
					gapFrom?: number | undefined;
					gapTo?: number | undefined;
					insert?: number | undefined;
					pos?: number | undefined;
					to?: number | undefined;
				};
				stepType: {
					contentTypes: string | null;
					type: string;
				};
		  }[];
} => {
	let obfuscatedSteps;
	try {
		obfuscatedSteps = unconfirmedSteps
			? getObfuscatedSteps(unconfirmedSteps.map((pmStep) => pmStep.toJSON()))
			: 'None';
	} catch (error) {
		// Note that we do not log this error immediately - this string will be logged later.
		// This avoids double logging and keeps this function pure.
		obfuscatedSteps = 'Failed to obfuscate steps';
	}

	let obfuscatedDoc;
	if (currentState) {
		try {
			obfuscatedDoc = getDocAdfWithObfuscationFromJSON(currentState.content);
		} catch (error) {
			obfuscatedDoc = 'Failed to obfuscate doc';
		}
	}

	return { obfuscatedSteps, obfuscatedDoc };
};
