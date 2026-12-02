import React, { Fragment } from 'react';

import { Box } from '@atlaskit/primitives/compiled/box';
// eslint-disable-next-line @atlaskit/design-system/no-emotion-primitives -- TODO: migrate to @atlaskit/primitives/compiled
import { UNSAFE_BREAKPOINTS_ORDERED_LIST } from '@atlaskit/primitives/responsive/constants';
// eslint-disable-next-line @atlaskit/design-system/no-emotion-primitives -- TODO: migrate to @atlaskit/primitives/compiled
import { Hide } from '@atlaskit/primitives/responsive/hide';
// eslint-disable-next-line @atlaskit/design-system/no-emotion-primitives -- TODO: migrate to @atlaskit/primitives/compiled
import { Show } from '@atlaskit/primitives/responsive/show';

export default (): React.JSX.Element => {
	return (
		<Box>
			<h4>
				<code>{'<Show>'}</code>:
			</h4>
			{UNSAFE_BREAKPOINTS_ORDERED_LIST.map((breakpoint) => {
				if (breakpoint === 'xxs') {
					return null;
				}
				return (
					<Fragment key={`${breakpoint}-hidden`}>
						<Show above={breakpoint}>
							shown <u>above</u> {breakpoint}
						</Show>

						<Show below={breakpoint}>shown below {breakpoint}</Show>
					</Fragment>
				);
			})}
			<hr role="presentation" />
			<h4>
				<code>{'<Hide>'}</code>:
			</h4>
			{UNSAFE_BREAKPOINTS_ORDERED_LIST.map((breakpoint) => {
				if (breakpoint === 'xxs') {
					return null;
				}
				return (
					<Fragment key={`${breakpoint}-hidden`}>
						<Hide above={breakpoint}>
							hidden <u>above</u> {breakpoint}
						</Hide>

						<Hide below={breakpoint}>hidden below {breakpoint}</Hide>
					</Fragment>
				);
			})}
		</Box>
	);
};
