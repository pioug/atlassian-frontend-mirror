/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { forwardRef, type ForwardRefExoticComponent, type RefAttributes } from 'react';

import { css, jsx } from '@compiled/react';

import { token } from '@atlaskit/tokens';

import type { QuerySpanWrapperProps } from './QuerySpanWrapperTypes';

const querySpanStyles = css({
	outline: 'none',

	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	'& input': {
		width: '5px',
		border: 'none',
		background: 'transparent',
		padding: 0,
		margin: 0,
		// TODO: ED-17022 - Fixes firefox caret position
		// Do not migrate font when em is used as unit
		// eslint-disable-next-line @atlaskit/design-system/use-tokens-typography
		fontSize: '1em',
		// Inlined from `blockNodesVerticalMargin` in `@atlaskit/editor-shared-styles/constants`,
		// because Compiled can't resolve imported style values.
		height: '0.75rem',
		caretColor: token('color.text.accent.blue'),
	},
});

export const QuerySpanWrapperCompiled: ForwardRefExoticComponent<
	QuerySpanWrapperProps & RefAttributes<HTMLSpanElement>
> = forwardRef<HTMLSpanElement, QuerySpanWrapperProps>(
	(
		{
			'aria-activedescendant': ariaActiveDescendant,
			'aria-autocomplete': ariaAutocomplete,
			'aria-controls': ariaControls,
			'aria-expanded': ariaExpanded,
			'aria-haspopup': ariaHasPopup,
			'aria-label': ariaLabel,
			'aria-labelledby': ariaLabelledBy,
			children,
			contentEditable,
			'data-place-holder': dataPlaceHolder,
			'data-query-prefix': dataQueryPrefix,
			'data-testid': dataTestId,
			onCompositionEnd,
			onCompositionStart,
			onInput,
			onKeyUp,
			onPaste,
			role,
			suppressContentEditableWarning,
		},
		ref,
	) => (
		<span
			css={querySpanStyles}
			ref={ref}
			aria-activedescendant={ariaActiveDescendant}
			aria-autocomplete={ariaAutocomplete}
			aria-controls={ariaControls}
			aria-expanded={ariaExpanded}
			aria-haspopup={ariaHasPopup}
			aria-label={ariaLabel}
			aria-labelledby={ariaLabelledBy}
			contentEditable={contentEditable}
			data-place-holder={dataPlaceHolder}
			data-query-prefix={dataQueryPrefix}
			data-testid={dataTestId}
			onCompositionEnd={onCompositionEnd}
			onCompositionStart={onCompositionStart}
			onInput={onInput}
			onKeyUp={onKeyUp}
			onPaste={onPaste}
			role={role}
			suppressContentEditableWarning={suppressContentEditableWarning}
			tabIndex={-1}
		>
			{children}
		</span>
	),
);

QuerySpanWrapperCompiled.displayName = 'QuerySpanWrapperCompiled';
