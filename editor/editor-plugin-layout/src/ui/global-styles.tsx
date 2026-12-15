/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { useMemo } from 'react';

// eslint-disable-next-line @atlaskit/ui-styling-standard/no-global-styles, @atlaskit/ui-styling-standard/use-compiled, @typescript-eslint/consistent-type-imports
import { Global, css, jsx } from '@emotion/react';
import { useIntl } from 'react-intl';

import { toolbarMessages as messages } from '@atlaskit/editor-common/messages/layout';
import { token } from '@atlaskit/tokens';

const PLACEHOLDER_SELECTOR = '.ProseMirror-focused .pm-layout-column-empty';

const layoutColumnDangerPreviewStyle = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
	'.ProseMirror [data-layout-column].layout-column-danger-preview': {
		backgroundColor: token('color.blanket.danger'),
		boxShadow: `inset 0 0 0 1px ${token('color.border.danger')}`,
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
		'&::before': {
			visibility: 'hidden',
		},
	},
});

const getPlaceholderStyle = (message: string) => {
	return css({
		// when the selected layout column only contains an empty paragraph.
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors, @atlaskit/ui-styling-standard/no-unsafe-values -- Ignored via go/DSP-18766
		[PLACEHOLDER_SELECTOR]: {
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-important-styles -- Ignored via go/DSP-18766
			'&::before': {
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-values
				content: `"${message}"`,
				position: 'absolute',
				color: token('color.text.subtlest'),
				pointerEvents: 'none',
			},
		},
	});
};

export const GlobalStylesWrapper = (): jsx.JSX.Element => {
	const { formatMessage } = useIntl();

	const placeholderStyle = useMemo(() => {
		const placeholderText = messages.controlslayoutPlaceholder;
		return getPlaceholderStyle(formatMessage(placeholderText));
	}, [formatMessage]);

	const globalStyles = useMemo(
		() => [placeholderStyle, layoutColumnDangerPreviewStyle],
		[placeholderStyle],
	);

	return <Global styles={globalStyles} />;
};
