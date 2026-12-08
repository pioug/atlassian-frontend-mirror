import React from 'react';

import { FormattedMessage } from 'react-intl';

import { Stack } from '@atlaskit/primitives/compiled/stack';
import { Text } from '@atlaskit/primitives/compiled/text';

import { messages } from '../../../../../messages';

type AssetsNameTooltipContentProps = {
	displayName: string;
	name: string;
};

const AssetsNameTooltipContent = ({
	displayName,
	name,
}: AssetsNameTooltipContentProps): JSX.Element => (
	<Stack space="space.050">
		<Text size="small" color="color.text.inverse">
			<FormattedMessage {...messages.assets_display_name} values={{ displayName }} />
		</Text>
		<Text size="small" color="color.text.inverse">
			<FormattedMessage {...messages.assets_name} values={{ name }} />
		</Text>
	</Stack>
);

export default AssetsNameTooltipContent;
