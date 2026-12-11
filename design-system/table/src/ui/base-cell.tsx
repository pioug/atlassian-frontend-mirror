import React, { forwardRef, type ReactNode } from 'react';

import { cssMap as unboundedCssMap } from '@compiled/react';

import { cssMap, cx } from '@atlaskit/css';
import { Box, type BoxProps } from '@atlaskit/primitives/compiled/box';
import { token } from '@atlaskit/tokens';

export type BaseCellProps = {
	/**
	 * A percentage of pixel width of the table to apply to a column.
	 */
	width?: string;
	/**
	 * Horizontal alignment of content.
	 */
	align?: 'icon' | 'text' | 'number';
	/**
	 * Whether the cell should render as a `td` or `th` element.
	 */
	as?: 'td' | 'th';
	/**
	 * Same behavior as the HTML attribute.
	 *
	 * @see 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/th#attr-scope'
	 */
	scope?: 'col' | 'row';
	/**
	 * A `testId` prop is a unique string that appears as a data attribute `data-testid`
	 * in the rendered code, serving as a hook for automated tests.
	 */
	testId?: string;
	/**
	 * Content of the cell.
	 */
	children?: ReactNode;
	/**
	 * Number of columns to span.
	 */
	colSpan?: number;
	/**
	 * Number of rows to span.
	 */
	rowSpan?: number;
} & Pick<BoxProps<any>, 'paddingBlock' | 'paddingInline' | 'backgroundColor' | 'xcss'>;

/**
 * https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-sort
 */
export type SortDirection = 'ascending' | 'descending' | 'none' | 'other';

type InternalBaseCellProps = BaseCellProps & { sortDirection?: SortDirection };

// These positional selectors are not supported by @atlaskit/css.
const styles = unboundedCssMap({
	base: {
		display: 'table-cell',
		verticalAlign: 'middle',
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
		'&:first-of-type': {
			paddingInlineStart: token('space.100'),
		},
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
		'&:last-of-type': {
			paddingInlineEnd: token('space.100'),
		},
	},
});

const alignMapStyles = cssMap({
	text: {
		textAlign: 'left',
	},
	icon: {
		textAlign: 'center',
	},
	number: {
		textAlign: 'right',
	},
});

/**
 * __BaseCell__
 *
 * @internal
 *
 * Basic cell element.
 */
export const BaseCell: React.ForwardRefExoticComponent<
	React.PropsWithoutRef<InternalBaseCellProps> & React.RefAttributes<HTMLTableCellElement>
> = forwardRef<HTMLTableCellElement, InternalBaseCellProps>(
	(
		{
			testId,
			as,
			children,
			align = 'text',
			paddingBlock = 'space.100',
			paddingInline = 'space.100',
			backgroundColor,
			scope,
			width,
			xcss,
			sortDirection,
			colSpan,
			rowSpan,
		},
		ref,
	) => {
		return (
			<Box
				xcss={cx(styles.base, alignMapStyles[align], xcss)}
				ref={ref}
				scope={scope}
				backgroundColor={backgroundColor}
				paddingBlock={paddingBlock}
				paddingInline={paddingInline}
				as={as}
				testId={testId}
				style={{ width }}
				aria-sort={sortDirection}
				colSpan={colSpan}
				rowSpan={rowSpan}
			>
				{children}
			</Box>
		);
	},
);
