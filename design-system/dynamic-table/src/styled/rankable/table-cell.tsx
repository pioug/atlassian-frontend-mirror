/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { type FC, type HTMLProps, type ReactNode } from 'react';

import { css, jsx } from '@compiled/react';

import { type TruncateStyleProps } from '../constants';
import { TableBodyCell } from '../table-cell';

type RankableTableBodyCellProps = HTMLProps<HTMLTableCellElement | HTMLTableRowElement> &
	TruncateStyleProps & {
		isRanking?: boolean;
		children?: ReactNode;
	};

const rankingStyles = css({
	boxSizing: 'border-box',
});

export const RankableTableBodyCell: FC<RankableTableBodyCellProps> = ({
	isRanking,
	innerRef,
	...props
}) => <TableBodyCell css={isRanking && rankingStyles} {...props} innerRef={innerRef} />;
