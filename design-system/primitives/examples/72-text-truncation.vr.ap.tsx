import React from 'react';

import { cssMap } from '@atlaskit/css';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { Text } from '@atlaskit/primitives/compiled/text';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	label: {
		width: '160px',
	},
	truncation: {
		width: '140px',
		backgroundColor: token('color.background.accent.lime.subtlest'),
	},
});

export default (): React.JSX.Element => {
	return (
		<Stack space="space.100">
			<Inline space="space.100">
				<Box xcss={styles.label}>
					<Text>Text - no truncation:</Text>
				</Box>
				<Box xcss={styles.truncation}>
					<Text>The quick brown fox jumped over the lazy dog</Text>
				</Box>
			</Inline>

			<Inline space="space.100">
				<Box xcss={styles.label}>
					<Text>Text - 1 line:</Text>
				</Box>
				<Box xcss={styles.truncation}>
					<Text maxLines={1}>The quick brown fox jumped over the lazy dog</Text>
				</Box>
			</Inline>

			<Inline space="space.100">
				<Box xcss={styles.label}>
					<Text>Text - 2 lines:</Text>
				</Box>
				<Box xcss={styles.truncation}>
					<Text maxLines={2}>The quick brown fox jumped over the lazy dog</Text>
				</Box>
			</Inline>

			<Inline space="space.100">
				<Box xcss={styles.label}>
					<Text>Text - 3 lines:</Text>
				</Box>
				<Box xcss={styles.truncation}>
					<Text maxLines={3}>The quick brown fox jumped over the lazy dog</Text>
				</Box>
			</Inline>

			<Inline space="space.100">
				<Box xcss={styles.label}>
					<Text>Text - no truncation:</Text>
				</Box>
				<Box xcss={styles.truncation}>
					<Text>Your upload of somereallylongfilename.jpg is now complete</Text>
				</Box>
			</Inline>

			<Inline space="space.100">
				<Box xcss={styles.label}>
					<Text>Text - 1 line:</Text>
				</Box>
				<Box xcss={styles.truncation}>
					<Text maxLines={1}>Your upload of somereallylongfilename.jpg is now complete</Text>
				</Box>
			</Inline>

			<Inline space="space.100">
				<Box xcss={styles.label}>
					<Text>Text - 2 lines:</Text>
				</Box>
				<Box xcss={styles.truncation}>
					<Text maxLines={2}>Your upload of somereallylongfilename.jpg is now complete</Text>
				</Box>
			</Inline>

			<Inline space="space.100">
				<Box xcss={styles.label}>
					<Text>Text - 3 lines:</Text>
				</Box>
				<Box xcss={styles.truncation}>
					<Text maxLines={3}>Your upload of somereallylongfilename.jpg is now complete</Text>
				</Box>
			</Inline>

			<Inline space="space.100">
				<Box xcss={styles.label}>
					<Text>Text - no truncation:</Text>
				</Box>
				<Box xcss={styles.truncation}>
					<Text>Pneumonoultramicroscopicsilicovolcanoconiosis</Text>
				</Box>
			</Inline>

			<Inline space="space.100">
				<Box xcss={styles.label}>
					<Text>Text - 1 line:</Text>
				</Box>
				<Box xcss={styles.truncation}>
					<Text maxLines={1}>Pneumonoultramicroscopicsilicovolcanoconiosis</Text>
				</Box>
			</Inline>

			<Inline space="space.100">
				<Box xcss={styles.label}>
					<Text>Text - 2 lines:</Text>
				</Box>
				<Box xcss={styles.truncation}>
					<Text maxLines={2}>Pneumonoultramicroscopicsilicovolcanoconiosis</Text>
				</Box>
			</Inline>

			<Inline space="space.100">
				<Box xcss={styles.label}>
					<Text>Text - 3 lines:</Text>
				</Box>
				<Box xcss={styles.truncation}>
					<Text maxLines={3}>Pneumonoultramicroscopicsilicovolcanoconiosis</Text>
				</Box>
			</Inline>
		</Stack>
	);
};
