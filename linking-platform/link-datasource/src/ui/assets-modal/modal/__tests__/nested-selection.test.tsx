import { fireEvent, within } from '@testing-library/react';

import * as platformFlags from '@atlaskit/platform-feature-flags/fg';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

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
	useDatasourceClientExtension: () => ({
		getDatasourceDetails: () => Promise.resolve({ meta: {}, data: { schema: { properties: [] } } }),
	}),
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

	it('saves direct columns in order and reopens with nesting disabled', async () => {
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
		expect(datasource.views[0].properties.nestedSelectionEnabled).toBe(false);
		modal.component.unmount();
		const reopened = await setup({
			parameters: datasource.parameters,
			visibleColumnKeys: datasource.views[0].properties.columns.map(
				({ key }: { key: string }) => key,
			),
			nestedSelectionEnabled: datasource.views[0].properties.nestedSelectionEnabled,
		});
		expect(await openSettings(reopened)).not.toBeChecked();
	});

	it('defaults new tables to direct attributes and remembers enabling nesting without selecting a child', async () => {
		const fresh = await setup({ parameters: undefined, visibleColumnKeys: undefined });
		expect(await openSettings(fresh)).not.toBeChecked();
		fresh.component.unmount();

		const modal = await setup({ parameters, visibleColumnKeys: ['myColumn'] });
		const checkbox = await openSettings(modal);
		expect(checkbox).not.toBeChecked();
		fireEvent.click(checkbox);
		fireEvent.click(modal.getByRole('button', { name: 'Configure table' }));
		fireEvent.click(modal.getByRole('button', { name: 'Update table' }));
		const { properties } = modal.onInsert.mock.calls[0][0].attrs.datasource.views[0];
		expect(properties).toEqual({ columns: [{ key: 'myColumn' }], nestedSelectionEnabled: true });
		modal.component.unmount();

		const reopened = await setup({
			parameters,
			visibleColumnKeys: ['myColumn'],
			nestedSelectionEnabled: properties.nestedSelectionEnabled,
		});
		expect(await openSettings(reopened)).toBeChecked();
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
		expect(await modal.findByRole('checkbox', { name: checkboxName })).not.toBeChecked();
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

	it.each([false, true])(
		'retains column widths and wrapping on a preference-only change from %s',
		async (saved) => {
			const modal = await setup({
				parameters,
				visibleColumnKeys: ['myColumn', 'otherColumn'],
				columnCustomSizes: { myColumn: 244 },
				wrappedColumnKeys: ['myColumn'],
				nestedSelectionEnabled: saved,
			});
			fireEvent.click(await openSettings(modal));
			fireEvent.click(modal.getByRole('button', { name: 'Configure table' }));
			fireEvent.click(modal.getByRole('button', { name: 'Update table' }));
			expect(modal.onInsert.mock.calls[0][0].attrs.datasource.views[0].properties).toEqual({
				columns: [{ key: 'myColumn', width: 244, isWrapped: true }, { key: 'otherColumn' }],
				nestedSelectionEnabled: !saved,
			});
		},
	);

	it('retains single-result inline cards when a legacy macro returns to its original setting', async () => {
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

it.each([
	{ nesting: false, uplift: false },
	{ nesting: true, uplift: false },
	{ nesting: false, uplift: true },
	{ nesting: true, uplift: true },
])(
	'shows gated controls only inside table settings (nesting=$nesting, uplift=$uplift)',
	async ({ nesting, uplift }) => {
		(nesting ? passGate : failGate)('platform_lp_sllv_assets_reference_attribute_headers');
		(uplift ? passGate : failGate)('astral_assets_macro_table_ui_uplift');
		const { component } = await setup({ parameters: undefined, visibleColumnKeys: undefined });
		expect(component.queryByRole('checkbox', { name: checkboxName })).not.toBeInTheDocument();
		const trigger = component.queryByRole('button', { name: 'Configure table' });
		if (!uplift) {
			expect(trigger).not.toBeInTheDocument();
			return;
		}
		fireEvent.click(component.getByRole('button', { name: 'Configure table' }));
		const popup = within(await component.findByRole('dialog', { name: 'Configure table' }));
		const checkbox = popup.queryByRole('checkbox', { name: checkboxName });
		if (nesting) {
			expect(checkbox).toBeVisible();
			expect(checkbox).not.toBeChecked();
		} else {
			expect(checkbox).not.toBeInTheDocument();
		}
		expect(popup.getByRole('combobox', { name: 'Table pagination:' })).toBeVisible();
	},
);

it('inserts a new macro in the legacy layout with direct columns and no inferred opt-in', async () => {
	passGate('platform_lp_sllv_assets_reference_attribute_headers');
	passGate('platform_lp_sllv_assets_default_schema_aql');
	failGate('astral_assets_macro_table_ui_uplift');
	const modal = await setup({
		parameters: undefined,
		visibleColumnKeys: undefined,
		datasourceTableHookState: getEmptyDatasourceTableHookState(),
	});
	await modal.selectNewSchema('schemaTwo');
	modal.setDatasourceTableHookState({
		...getTableStateWithChild(),
		defaultVisibleColumnKeys: ['myColumn', child],
	});
	modal.rerenderModal();
	expect(modal.queryByTestId(child + '-column-heading')).not.toBeInTheDocument();
	fireEvent.click(modal.getByTestId('assets-datasource-modal--insert-button'));
	expect(modal.onInsert.mock.calls[0][0].attrs.datasource.views[0].properties).toEqual({
		columns: [{ key: 'myColumn' }],
	});
});

it('preserves the saved preference when uplift rolls back after an unapplied checkbox edit', async () => {
	let upliftEnabled = true;
	await jest.spyOn(platformFlags, 'fg').withImplementation(
		(key) =>
			key === 'platform_lp_sllv_assets_reference_attribute_headers' ||
			(key === 'astral_assets_macro_table_ui_uplift' && upliftEnabled),
		async () => {
			const modal = await setup({
				parameters,
				visibleColumnKeys: ['myColumn', child],
				nestedSelectionEnabled: true,
				datasourceTableHookState: getTableStateWithChild(),
			});
			fireEvent.click(await openSettings(modal));
			expect(modal.queryByTestId(child + '-column-heading')).not.toBeInTheDocument();
			upliftEnabled = false;
			modal.rerenderModal();
			expect(
				modal.component.queryByRole('checkbox', { name: checkboxName }),
			).not.toBeInTheDocument();
			expect(modal.queryByTestId(child + '-column-heading')).not.toBeInTheDocument();
			fireEvent.click(modal.getByRole('button', { name: 'Update table' }));
			expect(modal.onInsert.mock.calls[0][0].attrs.datasource.views[0].properties).toEqual({
				columns: [{ key: 'myColumn' }, { key: child }],
				nestedSelectionEnabled: true,
			});
		},
	);
});

it.each([
	{ saved: true, keys: ['myColumn', child] },
	{ saved: undefined, keys: ['myColumn', child] },
	{ saved: false, keys: ['myColumn', child] },
	{ saved: false, keys: ['myColumn'] },
	{ saved: undefined, keys: ['myColumn'] },
])(
	'preserves the existing preference and columns in legacy Configure on Cancel and Update (saved=$saved, keys=$keys)',
	async ({ saved, keys }) => {
		passGate('platform_lp_sllv_assets_reference_attribute_headers');
		failGate('astral_assets_macro_table_ui_uplift');
		const props = {
			parameters,
			visibleColumnKeys: keys,
			nestedSelectionEnabled: saved,
			datasourceTableHookState: getTableStateWithChild(),
		};
		const modal = await setup(props);
		expect(
			modal.component.queryByRole('button', { name: 'Configure table' }),
		).not.toBeInTheDocument();
		expect(modal.queryByTestId(child + '-column-heading')).not.toBeInTheDocument();
		fireEvent.click(modal.getByTestId('asset-datasource-modal--cancel-button'));
		expect(modal.onCancel).toHaveBeenCalledTimes(1);
		expect(modal.onInsert).not.toHaveBeenCalled();
		modal.component.unmount();
		const reopened = await setup(props);
		fireEvent.click(reopened.getByRole('button', { name: 'Update table' }));
		expect(reopened.onInsert.mock.calls[0][0].attrs.datasource.views[0].properties).toEqual({
			columns: keys.map((key) => ({ key })),
			...(saved !== undefined && { nestedSelectionEnabled: saved }),
		});
	},
);

it.each([true, false])(
	'preserves the saved preference %s during a feature rollback',
	async (nestedSelectionEnabled) => {
		passGate('astral_assets_macro_table_ui_uplift');
		failGate('platform_lp_sllv_assets_reference_attribute_headers');
		const modal = await setup({
			parameters,
			visibleColumnKeys: ['myColumn', child],
			nestedSelectionEnabled,
		});
		fireEvent.click(modal.getByRole('button', { name: 'Update table' }));
		expect(modal.onInsert.mock.calls[0][0].attrs.datasource.views[0].properties).toEqual({
			columns: [{ key: 'myColumn' }, { key: child }],
			nestedSelectionEnabled,
		});
	},
);

it.each([
	{ references: true, uplift: true, saved: true },
	{ references: true, uplift: true, saved: false },
	{ references: false, uplift: true, saved: true },
	{ references: true, uplift: false, saved: true },
	{ references: false, uplift: false, saved: false },
])(
	'keeps the single-result inline link with an unchanged preference (references=$references, uplift=$uplift, saved=$saved)',
	async ({ references, uplift, saved }) => {
		(uplift ? passGate : failGate)('astral_assets_macro_table_ui_uplift');
		(references ? passGate : failGate)('platform_lp_sllv_assets_reference_attribute_headers');
		const modal = await setup({
			parameters,
			visibleColumnKeys: ['myColumn'],
			nestedSelectionEnabled: saved,
			datasourceTableHookState: getSingleAssetHookState(),
		});
		fireEvent.click(modal.getByRole('button', { name: 'Update table' }));
		expect(modal.onInsert.mock.calls[0][0]).toMatchObject({ type: 'inlineCard' });
	},
);
