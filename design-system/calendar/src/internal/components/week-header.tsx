/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { memo } from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Text } from '@atlaskit/primitives/compiled/text';

import type { WeekDay } from '../../types';
import WeekDayGrid from './week-day-grid';

const styles = cssMap({
	columnHeader: {
		minWidth: '2.5rem',
		whiteSpace: 'nowrap',
		display: 'flex',
		justifyContent: 'center',
	},
});

interface WeekHeaderProps {
	weekStartDay: WeekDay;
	daysShort: string[];
	testId?: string;
}

const WeekHeader: import('react').NamedExoticComponent<WeekHeaderProps> = memo<WeekHeaderProps>(
	function WeekHeader({ daysShort, weekStartDay, testId }) {
		return (
			<WeekDayGrid isHidden testId={testId && `${testId}--column-headers`}>
				{daysShort.map((shortDay, offset) => (
					<Box
						padding="space.100"
						xcss={styles.columnHeader}
						key={(weekStartDay + offset) % 7}
						role="columnheader"
						testId={testId && `${testId}--column-header`}
					>
						<Text weight="bold" size="small" align="center" color="color.text.subtle">
							{shortDay}
						</Text>
					</Box>
				))}
			</WeekDayGrid>
		);
	},
);

WeekHeader.displayName = 'WeekHeader';

// eslint-disable-next-line @repo/internal/react/require-jsdoc
export default WeekHeader;
