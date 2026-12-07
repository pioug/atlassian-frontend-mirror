/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { type ReactNode, useRef } from 'react';

import { cssMap, jsx } from '@compiled/react';

import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import Tooltip from '@atlaskit/tooltip/Tooltip';

const styles = cssMap({
	nameWrapper: {
		minWidth: '0px',
	},
	// A native span rather than `Text`, because `Text` sets its own font and would override the
	// picker's inherited font size and line height.
	name: {
		display: '-webkit-box',
		overflow: 'hidden',
		WebkitBoxOrient: 'vertical',
		WebkitLineClamp: 1,
		// The line clamp works on wrapped lines, so an inherited `nowrap` would clip without an
		// ellipsis. `break-all` lets a long name with no spaces wrap and get an ellipsis too.
		whiteSpace: 'normal',
		wordBreak: 'break-all',
	},
	elemAfter: {
		display: 'flex',
		alignItems: 'center',
		flexShrink: 0,
		// Callers may pass content that renders nothing, e.g. an icon component returning null.
		'&:empty': {
			display: 'none',
		},
	},
});

export type TruncatedNameProps = {
	/**
	 * The name to render, e.g. with search matches highlighted.
	 */
	children: ReactNode;
	/**
	 * Content that always stays visible after the name, e.g. the verified team icon.
	 */
	elemAfter?: ReactNode;
	/**
	 * Full name, shown in a tooltip when the name is truncated. Omit it where the name can't
	 * receive hover or focus, e.g. under the select input.
	 */
	tooltipContent?: string;
};

export const TruncatedName = ({
	children,
	elemAfter,
	tooltipContent,
}: TruncatedNameProps): JSX.Element => {
	const nameRef = useRef<HTMLSpanElement | null>(null);

	const isTruncated = () =>
		nameRef.current !== null && nameRef.current.scrollHeight > nameRef.current.clientHeight;

	const nameText = (
		<span ref={nameRef} css={styles.name} data-testid="user-picker-truncated-name">
			{children}
		</span>
	);

	return (
		<Inline alignBlock="center">
			<Box xcss={styles.nameWrapper}>
				{tooltipContent ? (
					// The full name is already in the DOM, so screen readers don't need the tooltip.
					<Tooltip
						content={tooltipContent}
						canAppear={isTruncated}
						isScreenReaderAnnouncementDisabled
					>
						{nameText}
					</Tooltip>
				) : (
					nameText
				)}
			</Box>
			{elemAfter ? (
				<span css={styles.elemAfter} data-testid="user-picker-truncated-name-elem-after">
					{elemAfter}
				</span>
			) : null}
		</Inline>
	);
};
