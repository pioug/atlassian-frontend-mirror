import React from 'react';

import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import { AssistiveText as AssistiveTextEmotion } from './AssistiveText';
import type { AssistiveTextProps } from './AssistiveTextCompiled';
import { AssistiveTextCompiled } from './AssistiveTextCompiled';

/**
 * Entry point for `@atlaskit/editor-common/AssistiveText`.
 *
 * The emotion version inserts a style rule on first render, which dirties style for the whole
 * document and is paid at the next forced style recalc. The Compiled version has no runtime cost.
 */
export const AssistiveText = ({
	assistiveText,
	debounce,
	id,
	isInFocus,
	statusDebounceMillis,
}: AssistiveTextProps): React.JSX.Element =>
	isExperimentEnabled('platform_editor_quick_insert_inp') ? (
		<AssistiveTextCompiled
			assistiveText={assistiveText}
			debounce={debounce}
			id={id}
			isInFocus={isInFocus}
			statusDebounceMillis={statusDebounceMillis}
		/>
	) : (
		<AssistiveTextEmotion
			assistiveText={assistiveText}
			debounce={debounce}
			id={id}
			isInFocus={isInFocus}
			statusDebounceMillis={statusDebounceMillis}
		/>
	);
