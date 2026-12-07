import React, { useMemo } from 'react';

import { IntlProvider } from 'react-intl';

import { cssMap } from '@atlaskit/css';
import Heading from '@atlaskit/heading/heading';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { Text } from '@atlaskit/primitives/compiled/text';
import { token } from '@atlaskit/tokens';
// These imports are not included in the manifest file to avoid circular package dependencies blocking our Typescript and bundling tooling
// eslint-disable-next-line import/no-extraneous-dependencies
import { getEmojiResource } from '@atlaskit/util-data-test/get-emoji-resource';
// eslint-disable-next-line import/no-extraneous-dependencies
import { loggedUser } from '@atlaskit/util-data-test/logged-user';

import EmojiUploader from '../src/components/uploader/EmojiUploader';
import type { EmojiProvider } from '../src/resource';

const styles = cssMap({
	modalBody: {
		width: '352px',
		overflow: 'auto',
		paddingBlock: token('space.300'),
		paddingInline: token('space.300'),
		borderRadius: token('radius.large'),
		backgroundColor: token('elevation.surface.overlay'),
		boxShadow: token('elevation.shadow.overlay'),
	},
});

interface UploaderInModalBodyProps {
	description: string;
	label: string;
	shouldFitContainer?: boolean;
}

const UploaderInModalBody = ({
	label,
	description,
	shouldFitContainer,
}: UploaderInModalBodyProps): React.JSX.Element => {
	const emojiProvider = useMemo<Promise<EmojiProvider>>(
		() => getEmojiResource({ uploadSupported: true, currentUser: { id: loggedUser } }),
		[],
	);

	return (
		<Stack space="space.150">
			<Heading size="xsmall">{label}</Heading>
			<Text color="color.text.subtle">{description}</Text>
			<Box xcss={styles.modalBody}>
				<EmojiUploader emojiProvider={emojiProvider} shouldFitContainer={shouldFitContainer} />
			</Box>
		</Stack>
	);
};

export default function EmojiUploaderFitContainer(): React.JSX.Element {
	return (
		<IntlProvider locale="en">
			<Box padding="space.300">
				<Inline space="space.600" alignBlock="start">
					<UploaderInModalBody
						label="Default"
						description="Sized for the emoji picker's footer, so the form is cut off here."
					/>
					<UploaderInModalBody
						label="shouldFitContainer"
						description="Fills the container's width and grows to the form's height."
						shouldFitContainer
					/>
				</Inline>
			</Box>
		</IntlProvider>
	);
}
