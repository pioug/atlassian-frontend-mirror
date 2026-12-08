import { fireEvent } from '@testing-library/react';

import { passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import * as referenceGate from '../../is-assets-reference-attribute-feature-enabled';
import {
	getDefaultDataSourceTableHookState,
	getDefaultParameters,
	getEmptyDatasourceTableHookState,
	getLoadingDatasourceTableHookState,
	getSingleAssetHookState,
	setup,
} from './_utils';

jest.mock('@atlaskit/link-client-extension/use-data-source-client-extension', () => ({
	useDatasourceClientExtension: () => ({ getDatasourceDetails: jest.fn() }),
}));

const child = 'os:1::version:0:0';
const parameters = { ...getDefaultParameters(), version: '2' };
const checkboxName = 'Enable nested reference attribute selection';

function getTableStateWithChild() {
	const state = getDefaultDataSourceTableHookState();
	state.columns.push({ key: child, title: 'Version', parentKey: 'os:1', type: 'string' });
	return state;
}

async function openSettings(modal: Awaited<ReturnType<typeof setup>>) {
	fireEvent.click(modal.getByRole('button', { name: 'Configure table' }));
	return modal.findByRole('checkbox', { name: checkboxName });
}

describe('nested attribute selection in Configure macro', () => {
	beforeEach(() => {
		passGate('astral_assets_macro_table_ui_uplift');
		passGate('platform_lp_sllv_assets_reference_attribute_headers');
	});

	it('previews and applies direct columns in order, without saving a preference', async () => {
		const modal = await setup({
			parameters,
			visibleColumnKeys: ['otherColumn', child, 'myColumn'],
			columnCustomSizes: { otherColumn: 180, [child]: 99 },
			wrappedColumnKeys: ['myColumn', child],
			datasourceTableHookState: getTableStateWithChild(),
		});
		expect(modal.getByTestId(child + '-column-heading')).toBeVisible();
		const checkbox = await openSettings(modal);
		expect(checkbox).toBeChecked();
		fireEvent.click(checkbox);
		expect(modal.queryByTestId(child + '-column-heading')).toBeNull();
		expect(modal.onInsert).not.toHaveBeenCalled();
		fireEvent.click(modal.getByRole('button', { name: 'Configure table' }));
		fireEvent.click(modal.getByRole('button', { name: 'Update table' }));
		const { datasource } = modal.onInsert.mock.calls[0][0].attrs;
		expect(modal.onInsert.mock.calls[0][1].payload.attributes.displayedColumnCount).toBe(2);
		expect(datasource.parameters).toEqual(parameters);
		expect(datasource.views[0].properties.columns).toEqual([
			{ key: 'otherColumn', width: 180 },
			{ key: 'myColumn', isWrapped: true },
		]);
	});

	it('keeps the first picker edit after searching in a new macro', async () => {
		passGate('platform_lp_sllv_assets_default_schema_aql');
		const modal = await setup({
			parameters: undefined,
			visibleColumnKeys: undefined,
			datasourceTableHookState: getEmptyDatasourceTableHookState(),
		});
		await modal.selectNewSchema('schemaTwo');
		modal.setDatasourceTableHookState({
			...getDefaultDataSourceTableHookState(),
			defaultVisibleColumnKeys: ['myColumn', 'otherColumn'],
		});
		modal.rerenderModal();
		fireEvent.click(await modal.findByRole('button', { name: 'Configure columns' }));
		fireEvent.click(await modal.findByRole('option', { name: 'My Other Column' }));
		expect(modal.queryByTestId('otherColumn-column-heading')).toBeNull();

		fireEvent.click(modal.getByTestId('assets-datasource-modal--insert-button'));
		expect(modal.onInsert.mock.calls[0][0].attrs.datasource.views[0].properties.columns).toEqual([
			{ key: 'myColumn' },
		]);
	});

	it('restores the saved columns when the modal is cancelled and reopened', async () => {
		const props = {
			parameters,
			visibleColumnKeys: ['otherColumn', child, 'myColumn'],
			datasourceTableHookState: getTableStateWithChild(),
		};
		const modal = await setup(props);
		fireEvent.click(await openSettings(modal));
		expect(modal.queryByTestId(child + '-column-heading')).toBeNull();
		fireEvent.click(modal.getByRole('button', { name: 'Configure table' }));
		fireEvent.click(modal.getByTestId('asset-datasource-modal--cancel-button'));
		expect(modal.onCancel).toHaveBeenCalledTimes(1);
		expect(modal.onInsert).not.toHaveBeenCalled();
		modal.component.unmount();

		const reopened = await setup(props);
		expect(reopened.getByTestId('otherColumn-column-heading')).toBeVisible();
		expect(reopened.getByTestId(child + '-column-heading')).toBeVisible();
		expect(reopened.getByTestId('myColumn-column-heading')).toBeVisible();
		expect(await openSettings(reopened)).toBeChecked();
	});

	it('uses direct defaults when a nested-only table is unchecked before the first response', async () => {
		const modal = await setup({
			parameters,
			visibleColumnKeys: [child],
			datasourceTableHookState: getLoadingDatasourceTableHookState(),
		});
		fireEvent.click(await openSettings(modal));
		fireEvent.click(modal.getByRole('button', { name: 'Configure table' }));
		const ready = getDefaultDataSourceTableHookState();
		modal.setDatasourceTableHookState(ready);
		modal.rerenderModal();
		fireEvent.click(modal.getByRole('button', { name: 'Update table' }));
		expect(modal.onInsert.mock.calls[0][0].attrs.datasource.views[0].properties.columns).toEqual(
			ready.defaultVisibleColumnKeys.map((key) => ({ key })),
		);
	});

	it('retains hidden nested columns when direct columns are edited in the picker', async () => {
		const modal = await setup({
			parameters,
			visibleColumnKeys: ['otherColumn', child, 'myColumn'],
			datasourceTableHookState: getTableStateWithChild(),
		});
		fireEvent.click(await openSettings(modal));
		fireEvent.click(modal.getByRole('button', { name: 'Configure table' }));
		fireEvent.click(modal.getByRole('button', { name: 'Configure columns' }));
		fireEvent.click(await modal.findByRole('option', { name: 'My Other Column' }));
		expect(modal.queryByTestId('otherColumn-column-heading')).toBeNull();

		const checkbox = await openSettings(modal);
		fireEvent.click(checkbox);
		expect(modal.getByTestId(child + '-column-heading')).toBeVisible();
		expect(modal.queryByTestId('otherColumn-column-heading')).toBeNull();
		fireEvent.click(checkbox);
		fireEvent.click(modal.getByRole('button', { name: 'Configure table' }));
		fireEvent.click(modal.getByRole('button', { name: 'Update table' }));
		expect(modal.onInsert.mock.calls[0][0].attrs.datasource.views[0].properties.columns).toEqual([
			{ key: 'myColumn' },
		]);
	});

	it('reflects the modal selection when nested references become available after mount', async () => {
		const gate = jest.spyOn(referenceGate, 'isAssetsReferenceAttributeFeatureEnabled');
		gate.mockReturnValue(false);
		const modal = await setup({ parameters, visibleColumnKeys: ['myColumn'] });
		fireEvent.click(modal.getByRole('button', { name: 'Configure table' }));
		expect(modal.component.queryByRole('checkbox', { name: checkboxName })).toBeNull();
		gate.mockRestore();
		modal.rerenderModal();
		expect(await modal.findByRole('checkbox', { name: checkboxName })).toBeChecked();
	});

	it('keeps the direct selection after editing AQL within the same schema', async () => {
		const modal = await setup({
			parameters,
			visibleColumnKeys: ['otherColumn', child, 'myColumn'],
		});
		fireEvent.click(await openSettings(modal));
		fireEvent.click(modal.getByRole('button', { name: 'Configure table' }));
		modal.searchWithNewAql('objectType = Laptop');
		await modal.clickSearchButton();
		fireEvent.click(modal.getByRole('button', { name: 'Update table' }));
		const { datasource } = modal.onInsert.mock.calls[0][0].attrs;
		expect(datasource.parameters.aql).toBe('objectType = Laptop');
		expect(datasource.views[0].properties.columns).toEqual([
			{ key: 'otherColumn' },
			{ key: 'myColumn' },
		]);
	});

	it('retains single-result inline cards after toggling a direct-only macro off and on', async () => {
		const modal = await setup({
			parameters,
			visibleColumnKeys: ['myColumn'],
			datasourceTableHookState: getSingleAssetHookState(),
		});
		const checkbox = await openSettings(modal);
		fireEvent.click(checkbox);
		fireEvent.click(checkbox);
		fireEvent.click(modal.getByRole('button', { name: 'Configure table' }));
		fireEvent.click(modal.getByRole('button', { name: 'Update table' }));
		expect(modal.onInsert.mock.calls[0][0]).toMatchObject({ type: 'inlineCard' });
	});
});
