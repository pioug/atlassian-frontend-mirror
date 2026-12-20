/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { useMemo, useState } from 'react';

import { css, jsx } from '@compiled/react';

import Button from '@atlaskit/button/default/button';
import SmartCardClient from '@atlaskit/link-provider/client';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import {
	forceCmdbBaseUrl,
	mockAssetsClientFetchRequests,
} from '@atlaskit/link-test-helpers/assets';
import { type InlineCardAdf } from '@atlaskit/linking-common/types';
import { Card } from '@atlaskit/smart-card/card/lazy';

import { ASSETS_LIST_OF_LINKS_DATASOURCE_ID } from '../src/ui/assets-modal';
import { AssetsConfigModalWithWrappers as JSMAssetsConfigModal } from '../src/ui/assets-modal/AssetsConfigModalWithWrappers';
import {
	type AssetsDatasourceAdf,
	type AssetsDatasourceParameters,
} from '../src/ui/assets-modal/types';
import { DatasourceTableViewWithWrappers as DatasourceTableView } from '../src/ui/datasource-table-view/DatasourceTableViewWithWrappers';

const tableContainerStyles = css({
	width: '700px',
	height: '400px',
	overflow: 'scroll',
});

mockAssetsClientFetchRequests();
// Change the below url to http://localhost:3000 when running locally with a proxy
// forceCmdbBaseUrl('http://localhost:3000');
forceCmdbBaseUrl('https://jsm-cmdb-dev1.jira-dev.com');

export default (): JSX.Element => {
	const [generatedAdf, setGeneratedAdf] = useState<InlineCardAdf | AssetsDatasourceAdf | null>(
		null,
	);
	const [showModal, setShowModal] = useState(true);
	const [parameters, setParameters] = useState<AssetsDatasourceParameters | undefined>(undefined);
	const [visibleColumnKeys, setVisibleColumnKeys] = useState<string[] | undefined>(undefined);

	const toggleIsOpen = () => setShowModal((prevOpenState) => !prevOpenState);
	const closeModal = () => setShowModal(false);
	const onInsert = (adf: InlineCardAdf | AssetsDatasourceAdf) => {
		if (adf.type === 'blockCard') {
			setParameters(adf.attrs.datasource.parameters);
			// @ts-expect-error - TS2532 - Value may be undefined.
			setVisibleColumnKeys(adf.attrs.datasource.views[0].properties?.columns.map((c) => c.key));
		}
		setGeneratedAdf(adf);
		closeModal();
	};
	const resultingComponent = useMemo(() => {
		if (!generatedAdf) {
			return null;
		}
		if (generatedAdf.type === 'blockCard') {
			if (parameters) {
				return (
					<div>
						<div css={tableContainerStyles}>
							In renderer:
							<DatasourceTableView
								datasourceId={generatedAdf.attrs.datasource.id}
								parameters={parameters}
								visibleColumnKeys={visibleColumnKeys}
								onVisibleColumnKeysChange={undefined} // readonly
							/>
						</div>
						<div css={tableContainerStyles}>
							In Editor:
							<DatasourceTableView
								datasourceId={generatedAdf.attrs.datasource.id}
								parameters={parameters}
								visibleColumnKeys={visibleColumnKeys}
								onVisibleColumnKeysChange={setVisibleColumnKeys}
							/>
						</div>
					</div>
				);
			}
		} else {
			return <Card url={generatedAdf.attrs.url} appearance={'inline'} />;
		}
	}, [generatedAdf, parameters, visibleColumnKeys]);

	return (
		<SmartCardProvider client={new SmartCardClient('staging')}>
			<Button appearance="primary" onClick={toggleIsOpen}>
				Toggle Modal
			</Button>
			{resultingComponent}
			{showModal && (
				<JSMAssetsConfigModal
					datasourceId={ASSETS_LIST_OF_LINKS_DATASOURCE_ID}
					visibleColumnKeys={visibleColumnKeys}
					parameters={parameters}
					onCancel={closeModal}
					onInsert={onInsert}
				/>
			)}
		</SmartCardProvider>
	);
};
