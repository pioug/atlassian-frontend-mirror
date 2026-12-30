import React, { useState } from 'react';

import { IntlProvider } from 'react-intl';

import Button from '@atlaskit/button/standard-button';
import { CONFLUENCE_SEARCH_DATASOURCE_ID } from '@atlaskit/link-datasource/confluence-search-modal';
import { type ConfluenceSearchDatasourceParameters } from '@atlaskit/link-datasource/confluence-search-modal/types';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import {
	defaultInitialVisibleConfluenceColumnKeys,
	mockBasicFilterAGGFetchRequests,
	mockDatasourceFetchRequests,
	mockProductsData,
	mockSiteData,
} from '@atlaskit/link-test-helpers/datasource';

import SmartLinkClient from '../../examples-helpers/smartLinkCustomClient';
import { ConfluenceSearchConfigModal } from '../../src/ui/confluence-search-modal/modal/ConfluenceSearchConfigModal';

mockDatasourceFetchRequests({
	type: 'confluence',
	delayedResponse: false,
	shouldMockORSBatch: true,
	availableSitesOverride: mockSiteData.filter(
		(site) => !['test1', 'test2', 'test4'].includes(site.displayName),
	),
	accessibleProductsOverride: mockProductsData.filter((product) =>
		['confluence.ondemand'].includes(product.productId),
	),
});
mockBasicFilterAGGFetchRequests();

export default (): React.JSX.Element => {
	const [showModal, setShowModal] = useState(false);
	const [parameters] = useState<ConfluenceSearchDatasourceParameters>({
		cloudId: '67899',
		searchString: 'Searched something',
	});
	const [visibleColumnKeys] = useState<string[] | undefined>(
		defaultInitialVisibleConfluenceColumnKeys,
	);

	const toggleIsOpen = () => setShowModal((prevOpenState) => !prevOpenState);
	const closeModal = () => setShowModal(false);

	return (
		<IntlProvider locale="en">
			<SmartCardProvider client={new SmartLinkClient()}>
				<Button appearance="primary" onClick={toggleIsOpen}>
					Toggle Modal
				</Button>
				{showModal && (
					<ConfluenceSearchConfigModal
						datasourceId={CONFLUENCE_SEARCH_DATASOURCE_ID}
						visibleColumnKeys={visibleColumnKeys}
						parameters={parameters}
						onCancel={closeModal}
						onInsert={closeModal}
					/>
				)}
			</SmartCardProvider>
		</IntlProvider>
	);
};
