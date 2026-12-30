import React, { useState } from 'react';

import { IntlProvider } from 'react-intl';

import Button from '@atlaskit/button/default/button';
import { JiraIssuesConfigModalWithWrappers as JiraIssuesConfigModal } from '@atlaskit/link-datasource/jira-issues-config-modal-with-wrappers';
import { JIRA_LIST_OF_LINKS_DATASOURCE_ID } from '@atlaskit/link-datasource/jira-issues-modal';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import {
	defaultInitialVisibleJiraColumnKeys,
	mockBasicFilterAGGFetchRequests,
	mockDatasourceFetchRequests,
	mockProductsData,
	mockSiteData,
} from '@atlaskit/link-test-helpers/datasource';

import SmartLinkClient from '../../examples-helpers/smartLinkCustomClient';

mockDatasourceFetchRequests({
	delayedResponse: false,
	shouldMockORSBatch: true,
	availableSitesOverride: mockSiteData
		.map((site, index) => ({
			...site,
			cloudId: index === 0 ? 'doc-cloudId' : site.cloudId,
		}))
		.filter((site) => !['test1', 'test2', 'test4'].includes(site.displayName)),
	accessibleProductsOverride: mockProductsData
		.filter((product) => ['jira-servicedesk.ondemand'].includes(product.productId))
		.flatMap((product) => ({
			...product,
			workspaces: product.workspaces?.map((workspace, index) => ({
				...workspace,
				cloudId: index === 0 ? 'doc-cloudId' : workspace.cloudId,
			})),
		})),
});
mockBasicFilterAGGFetchRequests({ withJiraFilterHydration: false });

export default (): React.JSX.Element => {
	const [showModal, setShowModal] = useState(false);
	const [visibleColumnKeys] = useState<string[] | undefined>(defaultInitialVisibleJiraColumnKeys);
	const [columnCustomSizes] = useState<{ [key: string]: number } | undefined>();
	const [wrappedColumnKeys] = useState<string[] | undefined>();

	const toggleIsOpen = () => setShowModal((prevOpenState) => !prevOpenState);
	const closeModal = () => setShowModal(false);

	return (
		<IntlProvider locale="en">
			<SmartCardProvider client={new SmartLinkClient()}>
				<Button appearance="primary" onClick={toggleIsOpen}>
					Toggle Modal
				</Button>
				{showModal && (
					<JiraIssuesConfigModal
						datasourceId={JIRA_LIST_OF_LINKS_DATASOURCE_ID}
						visibleColumnKeys={visibleColumnKeys}
						columnCustomSizes={columnCustomSizes}
						wrappedColumnKeys={wrappedColumnKeys}
						parameters={{ cloudId: 'doc-cloudId' }}
						onCancel={closeModal}
						onInsert={closeModal}
					/>
				)}
			</SmartCardProvider>
		</IntlProvider>
	);
};
