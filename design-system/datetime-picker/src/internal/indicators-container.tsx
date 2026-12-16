/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { cssMap, jsx } from '@atlaskit/css';
import { components } from '@atlaskit/react-select/components';
import type { IndicatorsContainerProps } from '@atlaskit/select/types';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	calendarButtonInclusionStyles: { marginInlineStart: token('space.400') },
	calendarButtonOnlyInclusionStyles: { marginInlineStart: token('space.300') },
});

export const IndicatorsContainer: ({
	showClearIndicator,
	...rest
}: IndicatorsContainerProps<any> & {
	showClearIndicator?: boolean;
}) => JSX.Element = ({
	showClearIndicator,
	...rest
}: IndicatorsContainerProps<any> & {
	showClearIndicator?: boolean;
}) => (
	<div
		css={[
			showClearIndicator
				? styles.calendarButtonInclusionStyles
				: styles.calendarButtonOnlyInclusionStyles,
		]}
	>
		{/* We're allowing this because this is just a passthrough component. */}
		<components.IndicatorsContainer {...rest} />
	</div>
);
