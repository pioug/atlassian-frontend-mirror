/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { cssMap, jsx } from '@atlaskit/css';
import DateLabel from '@atlaskit/date-label/date-label';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	wrapper: {
		display: 'flex',
		gap: token('space.100'),
		flexWrap: 'wrap',
	},
});

export default function DateLabelNoIcon(): React.JSX.Element {
	return (
		<div css={styles.wrapper}>
			<DateLabel
				label="29 Jul 2026"
				dateTime="2026-07-29"
				appearance="neutral"
				hasIconBefore={false}
			/>
			<DateLabel
				label="29 Jul 2026"
				dateTime="2026-07-29"
				appearance="warning"
				hasIconBefore={false}
			/>
			<DateLabel
				label="29 Jul 2026"
				dateTime="2026-07-29"
				appearance="danger"
				hasIconBefore={false}
			/>
		</div>
	);
}
