/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import type React from 'react';
import { useEffect, useMemo, useState } from 'react';

// eslint-disable-next-line @typescript-eslint/consistent-type-imports -- jsx required at runtime for @jsxRuntime classic
import { css, jsx } from '@compiled/react';
import debounce from 'lodash/debounce';

export type AssistiveTextProps = {
	assistiveText: string;
	debounce?: boolean;
	id: string;
	isInFocus: boolean;
	statusDebounceMillis?: number;
};

// Compiled extracts these at build time, so opening the type-ahead no longer inserts an emotion rule,
// which dirties style for the whole document. `marginbottom`, `marginright` and `whitespace` were
// misspelled in the emotion version, so browsers ignored them; they are left out.
const assitiveTextStyles = css({
	borderWidth: 0,
	clip: 'rect(0 0 0 0)',
	height: '1px',
	overflow: 'hidden',
	paddingTop: 0,
	paddingRight: 0,
	paddingBottom: 0,
	paddingLeft: 0,
	position: 'absolute',
	width: '1px',
});

export const AssistiveTextCompiled = ({
	assistiveText = '',
	isInFocus = false,
	id = '',
	statusDebounceMillis: _statusDebounceMillis = 1400,
}: AssistiveTextProps): React.JSX.Element => {
	const [bump, setBump] = useState(false);
	const [debounced, setDebounced] = useState(false);
	const [silenced, setSilenced] = useState(false);

	const debounceStatusUpdate = useMemo(
		() =>
			debounce(() => {
				const shouldSilence = !isInFocus;
				setBump((prevBump) => !prevBump);
				setDebounced(true);
				setSilenced(shouldSilence);
			}),
		[isInFocus],
	);

	useEffect(() => {
		if (!debounced) {
			// eslint-disable-next-line @atlassian/perf-linting/no-chain-state-updates -- Ignored via go/ees017 (to be fixed)
			debounceStatusUpdate();
			return () => {
				debounceStatusUpdate.cancel();
			};
		}
	}, [assistiveText, isInFocus, debounced, debounceStatusUpdate]);

	useEffect(() => {
		if (debounced) {
			// eslint-disable-next-line @atlassian/perf-linting/no-chain-state-updates -- Ignored via go/ees017 (to be fixed)
			setBump((prevBump) => !prevBump);
			// eslint-disable-next-line @atlassian/perf-linting/no-chain-state-updates -- Ignored via go/ees017 (to be fixed)
			setDebounced(true);
			// eslint-disable-next-line @atlassian/perf-linting/no-chain-state-updates -- Ignored via go/ees017 (to be fixed)
			setSilenced(!isInFocus);
		}
	}, [assistiveText, isInFocus, debounced]);

	return (
		<div css={assitiveTextStyles}>
			<div
				data-testid={id + '__status--A'}
				id={id + '__status--A'}
				role="status"
				aria-atomic="true"
				aria-live="polite"
			>
				{!silenced && debounced && bump ? assistiveText : ''}
			</div>
			<div
				data-testid={id + '__status--B'}
				id={id + '__status--B'}
				role="status"
				aria-atomic="true"
				aria-live="polite"
			>
				{!silenced && debounced && !bump ? assistiveText : ''}
			</div>
		</div>
	);
};
