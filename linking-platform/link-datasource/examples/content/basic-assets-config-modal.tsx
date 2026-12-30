import React, { useState } from 'react';

import Button from '@atlaskit/button/default/button';
import { AssetsConfigModalWithWrappers as JSMAssetsConfigModal } from '@atlaskit/link-datasource/assets-config-modal-with-wrappers';
import { ASSETS_LIST_OF_LINKS_DATASOURCE_ID } from '@atlaskit/link-datasource/assets-modal';
import { type AssetsDatasourceParameters } from '@atlaskit/link-datasource/assets-modal/types';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import { mockAssetsClientFetchRequests } from '@atlaskit/link-test-helpers/assets';

import SmartLinkClient from '../../examples-helpers/smartLinkCustomClient';

mockAssetsClientFetchRequests({ delayedResponse: false });

const mockVisibleColumnKeys = [
	'Key',
	'Label',
	'Created',
	'Is Virtual',
	'Hardware Components',
	'Applications',
	'Software Services',
	'Number of Slots',
	'Primary Capability',
	'Owners',
	'Notes',
];

export default (): React.JSX.Element => {
	const [showModal, setShowModal] = useState(false);
	const [parameters] = useState<AssetsDatasourceParameters>({
		aql: 'dummy aql',
		workspaceId: '',
		schemaId: '1',
	});
	const [visibleColumnKeys] = useState<string[] | undefined>(mockVisibleColumnKeys);

	const toggleIsOpen = () => setShowModal((prevOpenState) => !prevOpenState);
	const closeModal = () => setShowModal(false);

	return (
		<SmartCardProvider client={new SmartLinkClient()}>
			<Button appearance="primary" onClick={toggleIsOpen}>
				Toggle Modal
			</Button>
			{showModal && (
				<JSMAssetsConfigModal
					datasourceId={ASSETS_LIST_OF_LINKS_DATASOURCE_ID}
					visibleColumnKeys={visibleColumnKeys}
					parameters={parameters}
					onCancel={closeModal}
					onInsert={closeModal}
				/>
			)}
		</SmartCardProvider>
	);
};
