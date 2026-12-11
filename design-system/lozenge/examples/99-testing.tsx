import React from 'react';

import Lozenge from '@atlaskit/lozenge/new/lozenge';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { Text } from '@atlaskit/primitives/compiled/text';

export default function Example(): React.JSX.Element {
	return (
		<Stack space="space.100">
			<Box>
				<Text>
					default: <Lozenge testId="default-lozenge">Default</Lozenge>
				</Text>
			</Box>

			<Box>
				<Text>
					appearance: new{' '}
					<Lozenge appearance="discovery" testId="new-lozenge">
						New
					</Lozenge>
				</Text>
			</Box>

			<Box>
				<Text>
					style: {`{ backgroundColor: 'green' }`}{' '}
					{/* dropped-incidental: style={{ backgroundColor: 'green', color: token('color.text.inverse') }} */}
					<Lozenge testId="themed-lozenge">Success</Lozenge>
				</Text>
			</Box>
		</Stack>
	);
}
