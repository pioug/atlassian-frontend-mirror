import React from 'react';

import noop from '@atlaskit/ds-lib/noop';
import Flag from '@atlaskit/flag/flag';
import { type AppearanceTypes } from '@atlaskit/flag/types';
import StatusErrorIcon from '@atlaskit/icon/core/status-error';
import StatusInformationIcon from '@atlaskit/icon/core/status-information';
import StatusSuccessIcon from '@atlaskit/icon/core/status-success';
import StatusWarningIcon from '@atlaskit/icon/core/status-warning';

const BoldFlag = ({
	appearance,
	icon,
}: {
	appearance: AppearanceTypes;
	icon: React.ReactElement;
}): React.JSX.Element => (
	<Flag
		id={appearance}
		appearance={appearance}
		icon={icon}
		title="Issue deleted"
		description="You can undo this for the next 30 seconds."
		actions={[{ content: 'Undo', onClick: noop }]}
		testId="flag"
	/>
);

export function BoldErrorFlag(): React.JSX.Element {
	return <BoldFlag appearance="error" icon={<StatusErrorIcon label="" />} />;
}

export function BoldInfoFlag(): React.JSX.Element {
	return <BoldFlag appearance="info" icon={<StatusInformationIcon label="" />} />;
}

export function BoldSuccessFlag(): React.JSX.Element {
	return <BoldFlag appearance="success" icon={<StatusSuccessIcon label="" />} />;
}

export function BoldWarningFlag(): React.JSX.Element {
	return <BoldFlag appearance="warning" icon={<StatusWarningIcon label="" />} />;
}

export default BoldErrorFlag;
