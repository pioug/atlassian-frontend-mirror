import React from 'react';

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { IntlProvider } from 'react-intl';

import { useDatasourceClientExtension } from '@atlaskit/link-client-extension/use-data-source-client-extension';
import { asMock } from '@atlaskit/link-test-helpers/jest';
import { ManualPromise } from '@atlaskit/link-test-helpers/promise/manual-promise';
import type {
	DatasourceDataResponse,
	DatasourceResponseSchemaProperty,
} from '@atlaskit/linking-types/datasource';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { userEvent } from '@atlassian/testing-library/user-event';
import { within } from '@atlassian/testing-library/within';

import { ASSETS_LIST_OF_LINKS_DATASOURCE_ID } from '../..';
import { useAssetsClient } from '../../../../hooks/useAssetsClient';
import { useObjectSchemas } from '../../../../hooks/useObjectSchemas';
import { useValidateAqlText } from '../../../../hooks/useValidateAqlText';
import * as referenceGate from '../../is-assets-reference-attribute-feature-enabled';
import type { AssetsConfigModalProps } from '../../types';
import { AssetsConfigModal } from '../index';

jest.mock('../../../../hooks/useAssetsClient');
jest.mock('../../../../hooks/useObjectSchemas');
jest.mock('../../../../hooks/useValidateAqlText');

jest.mock('@atlaskit/link-client-extension/use-data-source-client-extension', () => ({
	...jest.requireActual('@atlaskit/link-client-extension/use-data-source-client-extension'),
	useDatasourceClientExtension: jest.fn(),
}));

const property = (key: string): DatasourceResponseSchemaProperty => ({
	key,
	title: key,
	type: 'string',
});

const dataResponse = ({
	properties,
	defaultProperties,
	items,
}: {
	defaultProperties: string[];
	items: DatasourceDataResponse['data']['items'];
	properties: string[];
}): DatasourceDataResponse => ({
	meta: {
		key: 'jsm-cmdb-gateway',
		access: 'granted',
		auth: [],
		definitionId: 'object-resolver-service',
		visibility: 'restricted',
		extensionKey: 'jsm-cmdb-gateway',
		providerName: 'Assets',
		destinationObjectTypes: ['assets'],
	},
	data: {
		totalCount: items.length,
		items,
		schema: {
			properties: properties.map(property),
			defaultProperties,
		},
	},
});

// This file deliberately does not mock useDatasourceTableState. The modal has to reconcile its
// selection against whatever the hook derives from a real /data response, and the hook narrows the
// response schema to the requested `fields` - so a selection that the edited query no longer
// reports leaves the hook with no columns and no defaults at all. A mocked hook cannot express that.
describe('AssetsConfigModal with the real useDatasourceTableState', () => {
	const getDatasourceData: jest.Mock = jest.fn();
	const getDatasourceDetails: jest.Mock = jest.fn();

	// What the macro was saved with, and what the first response still reports
	const savedColumnKeys = ['myColumn', 'otherColumn'];

	const originalSchemaResponse = dataResponse({
		properties: [...savedColumnKeys, 'myId'],
		defaultProperties: savedColumnKeys,
		items: [{ myColumn: { data: 'a' }, otherColumn: { data: 'b' }, myId: { data: 'id-1' } }],
	});

	beforeEach(() => {
		jest.resetAllMocks();

		asMock(useDatasourceClientExtension).mockReturnValue({
			getDatasourceData,
			getDatasourceDetails,
		});
		asMock(useAssetsClient).mockReturnValue({
			workspaceId: 'some-workspace-id',
			workspaceError: undefined,
			existingObjectSchema: { name: 'test schema', id: '123' },
			existingObjectSchemaError: undefined,
			objectSchemas: [{ name: 'test schema', id: '123' }],
			objectSchemasError: undefined,
			totalObjectSchemas: 1,
			assetsClientLoading: false,
		});
		asMock(useObjectSchemas).mockReturnValue({
			fetchObjectSchemas: jest.fn().mockResolvedValue({ objectSchemas: [], totalObjectSchemas: 0 }),
			objectSchemasError: undefined,
			objectSchemasLoading: false,
			objectSchemas: undefined,
			totalObjectSchemas: undefined,
		});
		asMock(useValidateAqlText).mockReturnValue({
			lastValidationResult: { type: 'valid', validatedAql: 'valid aql' },
			debouncedValidation: jest.fn().mockResolvedValue(undefined),
			validateAqlText: jest.fn().mockRejectedValue(undefined),
		});
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	// Every request a test does not set up is a defect, not noise. The hook used to read a column
	// the edited query had stopped reporting as newly selected and refetch for it, which threw away
	// the results already on screen - and rejecting here reproduces the rest of that: an error state
	// and a disabled Update table.
	const respondWith = (...responses: DatasourceDataResponse[]) => {
		responses.forEach((response) => getDatasourceData.mockResolvedValueOnce(response));
		getDatasourceData.mockRejectedValue(new Error('unexpected extra /data request'));
	};

	// A spurious follow-up request lands a tick after the response it reacts to, so the count is
	// only trustworthy once everything has settled
	const settle = async () => {
		await act(async () => {
			await new Promise((resolve) => setTimeout(resolve, 50));
		});
	};

	const setup = async (
		initialKeys = savedColumnKeys,
		overrides: Partial<AssetsConfigModalProps> = {},
	) => {
		const onInsert = jest.fn();

		const renderModal = () => (
			<IntlProvider locale="en">
				<AssetsConfigModal
					datasourceId={ASSETS_LIST_OF_LINKS_DATASOURCE_ID}
					parameters={{
						workspaceId: 'some-workspace-id',
						aql: 'name like a',
						schemaId: '123',
						version: '2',
					}}
					onCancel={jest.fn()}
					onInsert={onInsert}
					visibleColumnKeys={initialKeys}
					{...overrides}
				/>
			</IntlProvider>
		);
		const { container, findByRole, findByTestId, getByTestId, rerender, unmount } =
			render(renderModal());

		// Let the first /data request settle so the saved selection is the live one
		await waitFor(() => {
			expect(getDatasourceData).toHaveBeenCalledTimes(1);
		});
		await findByTestId('asset-datasource-table--head');

		// `totalRequests` is both a synchronisation point and an assertion: the recovery path adds a
		// request of its own, and anything beyond that means the hook refetched something it should
		// not have
		const searchWithNewAql = async (aql: string, totalRequests: number) => {
			const textInput = getByTestId('assets-datasource-modal--aql-search-input');
			fireEvent.focus(textInput);
			fireEvent.change(textInput, { target: { value: aql } });

			const searchButton = getByTestId('assets-datasource-modal--aql-search-button');
			await waitFor(() => {
				expect(searchButton).toBeEnabled();
			});
			searchButton.click();

			await waitFor(() => {
				expect(getDatasourceData).toHaveBeenCalledTimes(totalRequests);
			});
			await settle();
			expect(getDatasourceData).toHaveBeenCalledTimes(totalRequests);
		};

		const insert = async () => {
			const insertButton = await findByRole('button', { name: 'Update table' });
			await waitFor(() => {
				expect(insertButton).toBeEnabled();
			});
			insertButton.click();
			await waitFor(() => {
				expect(onInsert).toHaveBeenCalledTimes(1);
			});

			const [insertedAdf] = onInsert.mock.calls[0];
			return insertedAdf.attrs.datasource.views[0].properties.columns.map(
				({ key }: { key: string }) => key,
			);
		};

		return {
			container,
			searchWithNewAql,
			insert,
			onInsert,
			unmount,
			rerenderModal: () => rerender(renderModal()),
		};
	};

	const requestedFieldsFor = (callIndex: number) =>
		getDatasourceData.mock.calls[callIndex][1].fields;

	it.each([
		{ gate: true, card: 'inlineCard' },
		{ gate: false, card: 'blockCard' },
	])('saves a single result as $card when the nested gate is $gate', async ({ gate, card }) => {
		passGate('astral_assets_macro_table_ui_uplift');
		(gate ? passGate : failGate)('platform_lp_sllv_assets_reference_attribute_headers');
		respondWith(
			dataResponse({
				properties: ['myColumn', 'trainer::name', 'myId'],
				defaultProperties: ['myColumn'],
				items: [
					{
						key: { data: { url: 'https://example.com/asset' } },
						myColumn: { data: 'asset' },
						myId: { data: 'id-1' },
					},
				],
			}),
		);
		const { onInsert } = await setup(['myColumn', 'trainer::name']);
		fireEvent.click(screen.getByRole('button', { name: 'Update table' }));
		expect(onInsert.mock.calls[0][0].type).toBe(card);
		if (!gate) {
			expect(onInsert.mock.calls[0][0].attrs.datasource.views[0].properties.columns).toEqual([
				{ key: 'myColumn' },
				{ key: 'trainer::name' },
			]);
		}
	});

	it.each([
		{ version: undefined, saved: ['123', '456::789'], direct: ['123'] },
		{ version: '1', saved: ['456::789'], direct: [] },
		{ version: '2', saved: ['trainer:1::name:0:1', 'myColumn'], direct: ['myColumn'] },
	])(
		'requests direct fields and retains the saved configuration during rollback for $saved',
		async ({ version, saved, direct }) => {
			failGate('platform_lp_sllv_assets_reference_attribute_headers');
			const parameters = {
				workspaceId: 'some-workspace-id',
				aql: 'name like a',
				schemaId: '123',
				...(version && { version }),
			};
			const directKey = direct[0] ?? '123';
			const response = dataResponse({
				properties: [directKey, 'myId', 'unexpected::child'],
				defaultProperties: [directKey, 'unexpected::child'],
				items: [{ [directKey]: { data: 'value' }, myId: { data: 'id-1' } }],
			});
			respondWith(response, response);
			const { insert, searchWithNewAql, onInsert } = await setup(saved, {
				parameters,
				// @ts-expect-error - TS2322 - Value may be undefined.
				wrappedColumnKeys: [saved[0]],
				// @ts-expect-error - TS2464 - Paired type diagnostic at this site.
				columnCustomSizes: { [saved[0]]: 180 },
			});
			expect(requestedFieldsFor(0)).toEqual(direct);
			expect(screen.queryByTestId('unexpected::child-column-heading')).not.toBeInTheDocument();
			await searchWithNewAql('name like b', 2);
			expect(requestedFieldsFor(1)).toEqual([directKey]);
			for (const [, request] of getDatasourceData.mock.calls) {
				expect(request.parameters.version).toBe(version);
			}
			expect(getDatasourceDetails).not.toHaveBeenCalled();
			expect(await insert()).toEqual(saved);
			const macro = onInsert.mock.calls[0][0].attrs.datasource;
			expect(macro.parameters).toEqual({ ...parameters, aql: 'name like b' });
			expect(macro.views[0].properties.columns[0]).toEqual({
				key: saved[0],
				width: 180,
				isWrapped: true,
			});
		},
	);

	it.each([
		{ version: undefined, direct: '123', nested: '456::789' },
		{ version: '1', direct: '123', nested: '456::789' },
		{ version: '2', direct: 'name:0:0', nested: 'os:1::version:0:0' },
	])(
		'restores the edited AQL and the hidden columns in their original $version format',
		async ({ version, direct, nested }) => {
			const gate = jest
				.spyOn(referenceGate, 'isAssetsReferenceAttributeFeatureEnabled')
				.mockReturnValue(false);
			const saved = [direct, nested];
			const response = dataResponse({
				properties: [...saved, 'myId'],
				defaultProperties: [direct],
				items: [{ [direct]: { data: 'a' }, [nested]: { data: '9' }, myId: { data: 'id-1' } }],
			});
			respondWith(response, response, response);
			const parameters = {
				workspaceId: 'some-workspace-id',
				aql: 'name like a',
				schemaId: '123',
				...(version && { version }),
			};
			const { searchWithNewAql, rerenderModal, insert, onInsert } = await setup(saved, {
				parameters,
				columnCustomSizes: { [direct]: 150, [nested]: 220 },
				wrappedColumnKeys: [nested],
			});
			await searchWithNewAql('objectType = Laptop', 2);
			expect(requestedFieldsFor(0)).toEqual([direct]);
			expect(requestedFieldsFor(1)).toEqual([direct]);
			gate.mockReturnValue(true);
			rerenderModal();
			await screen.findByTestId(nested + '-column-heading');
			expect(requestedFieldsFor(2)).toEqual(saved);
			expect(getDatasourceData.mock.calls.map(([, request]) => request.parameters.version)).toEqual(
				[version, version, version],
			);
			expect(await insert()).toEqual(saved);
			const { datasource } = onInsert.mock.calls[0][0].attrs;
			expect(datasource.parameters).toEqual({ ...parameters, aql: 'objectType = Laptop' });
			expect(datasource.views[0].properties.columns).toEqual([
				{ key: direct, width: 150 },
				{ key: nested, width: 220, isWrapped: true },
			]);
		},
	);

	it('retains direct column edits when the parent gate is re-enabled before Update', async () => {
		const gate = jest
			.spyOn(referenceGate, 'isAssetsReferenceAttributeFeatureEnabled')
			.mockReturnValue(false);
		const child = 'os:1::version:0:0';
		const saved = ['otherColumn', child, 'myColumn'];
		const response = dataResponse({
			properties: [...saved, 'myId'],
			defaultProperties: ['myColumn'],
			items: [
				{
					myColumn: { data: 'a' },
					otherColumn: { data: 'b' },
					[child]: { data: '9' },
					myId: { data: 'id-1' },
				},
			],
		});
		respondWith(response, response);
		getDatasourceDetails.mockResolvedValue(response);
		const { rerenderModal, insert } = await setup(saved);
		await userEvent.click(screen.getByRole('button', { name: 'Configure columns' }));
		await userEvent.click(await screen.findByRole('option', { name: 'otherColumn' }));
		expect(screen.queryByTestId('otherColumn-column-heading')).not.toBeInTheDocument();

		gate.mockReturnValue(true);
		rerenderModal();
		expect(await screen.findByTestId(child + '-column-heading')).toBeVisible();
		expect(await insert()).toEqual([child, 'myColumn']);
	});

	const nestedKey = 'os:1::version:0:0';
	const directKey = 'Asset tag';
	const removedKey = 'Serial';
	it.each([
		{ savedKeys: [nestedKey], enableBeforeUpdate: true },
		{ savedKeys: [directKey, nestedKey], enableBeforeUpdate: false },
		{ savedKeys: [directKey, nestedKey], enableBeforeUpdate: true },
		{ savedKeys: [removedKey, nestedKey, directKey], enableBeforeUpdate: false },
	])(
		'keeps the draft after returning to the original schema (saved=$savedKeys, gate=$enableBeforeUpdate)',
		async ({ savedKeys, enableBeforeUpdate }) => {
			const retainedKeys = savedKeys.filter((key) => key !== removedKey);
			const schemas = [
				{ id: '123', name: 'Laptops' },
				{ id: '456', name: 'Printers' },
			];
			const [original, other] = schemas;
			const gate = jest
				.spyOn(referenceGate, 'isAssetsReferenceAttributeFeatureEnabled')
				.mockReturnValue(false);
			passGate('platform_lp_sllv_assets_default_schema_aql');
			asMock(useAssetsClient).mockReturnValue({
				workspaceId: 'some-workspace-id',
				workspaceError: undefined,
				existingObjectSchemaError: undefined,
				objectSchemasError: undefined,
				assetsClientLoading: false,
				existingObjectSchema: original,
				objectSchemas: schemas,
				totalObjectSchemas: schemas.length,
			});
			asMock(useObjectSchemas).mockReturnValue({
				objectSchemasError: undefined,
				objectSchemasLoading: false,
				objectSchemas: schemas,
				totalObjectSchemas: schemas.length,
				fetchObjectSchemas: jest
					.fn()
					.mockResolvedValue({ objectSchemas: schemas, totalObjectSchemas: schemas.length }),
			});
			getDatasourceData.mockImplementation(async (_id, { parameters }) => {
				// @ts-expect-error - TS18048 - Value may be undefined.
				const defaults = parameters.schemaId === other.id ? ['Model'] : ['Device'];
				return dataResponse({
					defaultProperties: defaults,
					properties:
						// @ts-expect-error - TS18048 - Value may be undefined.
						parameters.schemaId === other.id
							? defaults
							: [...defaults, directKey, nestedKey, removedKey],
					// @ts-expect-error - TS2464 - Paired type diagnostic at this site.
					items: [{ [defaults[0]]: { data: 'Example' } }],
				});
			});
			const parameters = {
				workspaceId: 'some-workspace-id',
				// @ts-expect-error - TS18048 - Value may be undefined.
				schemaId: original.id,
				aql: 'objectSchema = "Laptops"',
				version: '2',
			};
			const layout = { columnCustomSizes: { [nestedKey]: 210 }, wrappedColumnKeys: [nestedKey] };
			const modal = await setup(savedKeys, { parameters, ...layout });
			const chooseSchema = async (name: string) => {
				await userEvent.click(
					within(screen.getByTestId('assets-datasource-modal--object-schema-select')).getByRole(
						'button',
					),
				);
				await userEvent.click(await screen.findByRole('option', { name }));
			};
			if (savedKeys.includes(removedKey)) {
				getDatasourceDetails.mockResolvedValue(
					dataResponse({ defaultProperties: [], properties: savedKeys, items: [] }),
				);
				await userEvent.click(screen.getByRole('button', { name: 'Configure columns' }));
				await userEvent.click(await screen.findByRole('option', { name: removedKey }));
				await userEvent.keyboard('{Escape}');
				expect(screen.queryByTestId(removedKey + '-column-heading')).not.toBeInTheDocument();
			}
			// @ts-expect-error - TS18048 - Value may be undefined.
			await chooseSchema(other.name);
			await screen.findByTestId('Model-column-heading');
			expect(screen.getByRole('button', { name: 'Update table' })).toBeDisabled();
			// @ts-expect-error - TS18048 - Value may be undefined.
			await chooseSchema(original.name);
			await screen.findByTestId(
				(retainedKeys.includes(directKey) ? directKey : 'Device') + '-column-heading',
			);
			expect(getDatasourceData.mock.calls.flatMap(([, request]) => request.fields)).not.toContain(
				nestedKey,
			);
			if (enableBeforeUpdate) {
				gate.mockReturnValue(true);
				modal.rerenderModal();
				await settle();
			}
			await modal.insert();
			const document = JSON.parse(
				JSON.stringify({ type: 'doc', version: 1, content: [modal.onInsert.mock.calls[0][0]] }),
			);
			const saved = document.content[0].attrs.datasource;
			const savedColumns: { key: string; width?: number; isWrapped?: boolean }[] =
				saved.views[0].properties.columns;
			expect(saved.parameters).toEqual(parameters);
			expect(savedColumns).toEqual(
				retainedKeys.map((key) =>
					key === nestedKey ? { key, width: 210, isWrapped: true } : { key },
				),
			);

			modal.unmount();
			getDatasourceData.mockClear();
			gate.mockReturnValue(true);
			await setup(
				savedColumns.map(({ key }) => key),
				{ parameters: saved.parameters },
			);
			expect(await screen.findByTestId(nestedKey + '-column-heading')).toBeVisible();
			expect(requestedFieldsFor(0)).toEqual(retainedKeys);
		},
	);

	const mockOperatingSystemFields = () => {
		const parent = 'os:1';
		const child = 'os:1::version:0:0';
		const direct = 'myColumn';
		const selected = [direct, child];
		const results = dataResponse({
			properties: [direct, parent, child, 'myId'],
			defaultProperties: [direct],
			items: [{ [direct]: { data: 'a' }, [child]: { data: '9' }, myId: { data: 'id-1' } }],
		});
		const reference: DatasourceResponseSchemaProperty = {
			key: parent,
			title: 'OS',
			type: 'objectReference',
			nestedPropertiesAvailable: true,
		};
		const nested: DatasourceResponseSchemaProperty = {
			key: child,
			title: 'OS.Version',
			displayTitle: 'Version',
			type: 'string',
			parentKey: parent,
		};
		getDatasourceData.mockResolvedValue(results);
		getDatasourceDetails.mockImplementation(async (_id, { parameters }) => ({
			meta: results.meta,
			data: {
				schema: {
					properties: parameters.parentFieldKey ? [nested] : [property(direct), reference],
				},
			},
		}));
		return { parent, child, direct, selected };
	};

	const toggleNesting = async () => {
		fireEvent.click(screen.getByRole('button', { name: 'Configure table' }));
		fireEvent.click(
			await screen.findByRole('checkbox', {
				name: 'Enable nested reference attribute selection',
			}),
		);
		fireEvent.click(screen.getByRole('button', { name: 'Configure table' }));
	};

	it.each(['Cancel', 'Update table'])(
		'keeps a newly picked child through a gate cycle, then handles %s',
		async (action) => {
			passGate('astral_assets_macro_table_ui_uplift');
			const gate = jest
				.spyOn(referenceGate, 'isAssetsReferenceAttributeFeatureEnabled')
				.mockReturnValue(true);
			const { parent, child, direct, selected } = mockOperatingSystemFields();
			const onCancel = jest.fn();
			const { rerenderModal, insert, onInsert } = await setup([direct], { onCancel });
			await toggleNesting();
			await userEvent.click(screen.getByRole('button', { name: 'Configure columns' }));
			await userEvent.click(await screen.findByTestId('reference-expander-' + parent));
			await userEvent.click(await screen.findByRole('option', { name: 'Version' }));
			await screen.findByTestId(child + '-column-heading');
			gate.mockReturnValue(false);
			rerenderModal();
			await settle();
			expect(screen.queryByTestId(child + '-column-heading')).not.toBeInTheDocument();
			expect(requestedFieldsFor(getDatasourceData.mock.calls.length - 1)).toEqual([direct]);
			gate.mockReturnValue(true);
			rerenderModal();
			await screen.findByTestId(child + '-column-heading');
			expect(requestedFieldsFor(getDatasourceData.mock.calls.length - 1)).toEqual(selected);
			if (action === 'Cancel') {
				await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
				expect(onCancel).toHaveBeenCalledTimes(1);
				expect(onInsert).not.toHaveBeenCalled();
			} else {
				expect(await insert()).toEqual(selected);
			}
		},
	);

	it('saves the direct selection after the last nested field is removed and the gate cycles', async () => {
		const gate = jest
			.spyOn(referenceGate, 'isAssetsReferenceAttributeFeatureEnabled')
			.mockReturnValue(false);
		const { parent, child, direct, selected } = mockOperatingSystemFields();
		const modal = await setup(selected);
		gate.mockReturnValue(true);
		modal.rerenderModal();
		await screen.findByTestId(child + '-column-heading');
		await userEvent.click(screen.getByRole('button', { name: 'Configure columns' }));
		const selectedVersion = { name: /version/i, selected: true };
		if (!screen.queryByRole('option', selectedVersion)) {
			await userEvent.click(await screen.findByTestId('reference-expander-' + parent));
		}
		await userEvent.click(await screen.findByRole('option', selectedVersion));
		await waitFor(() =>
			expect(screen.queryByTestId(child + '-column-heading')).not.toBeInTheDocument(),
		);
		await userEvent.keyboard('{Escape}');
		gate.mockReturnValue(false);
		modal.rerenderModal();
		await settle();
		gate.mockReturnValue(true);
		modal.rerenderModal();
		expect(await modal.insert()).toEqual([direct]);
	});

	it('restores the configured nested-only table after a live parent gate rollback', async () => {
		passGate('astral_assets_macro_table_ui_uplift');
		const gate = jest
			.spyOn(referenceGate, 'isAssetsReferenceAttributeFeatureEnabled')
			.mockReturnValue(true);
		const nested = 'trainer::name';
		const nestedResponse = dataResponse({
			properties: [nested],
			defaultProperties: [nested],
			items: [{ [nested]: { data: 'Ash' } }],
		});
		respondWith(nestedResponse, originalSchemaResponse, nestedResponse);
		const { rerenderModal, onInsert } = await setup([nested]);
		expect(requestedFieldsFor(0)).toEqual([nested]);
		fireEvent.click(screen.getByRole('button', { name: 'Configure table' }));
		const checkboxName = 'Enable nested reference attribute selection';
		expect(await screen.findByRole('checkbox', { name: checkboxName })).toBeInTheDocument();

		gate.mockReturnValue(false);
		rerenderModal();
		await screen.findByTestId('myColumn-column-heading');
		expect(requestedFieldsFor(1)).toEqual([]);
		expect(screen.getByText('20 objects per page')).toBeVisible();
		expect(screen.queryByRole('checkbox', { name: checkboxName })).not.toBeInTheDocument();
		expect(screen.queryByTestId(nested + '-column-heading')).not.toBeInTheDocument();

		gate.mockReturnValue(true);
		rerenderModal();
		await settle();
		expect(getDatasourceData.mock.calls.map(([, req]) => req.fields)).toEqual([
			[nested],
			[],
			[nested],
		]);
		await screen.findByTestId(nested + '-column-heading');
		expect(requestedFieldsFor(2)).toEqual([nested]);
		expect(screen.getByRole('checkbox', { name: checkboxName })).toBeInTheDocument();
		expect(onInsert).not.toHaveBeenCalled();
	});

	describe('when the edited query reports none of the requested fields', () => {
		it.each([
			{ returned: ['Rack'], saved: ['Rack'], requests: 3 },
			{ returned: ['myColumn', 'Rack'], saved: ['myColumn'], requests: 2 },
		])(
			'keeps only the columns confirmed by /data when /details arrives first ($returned)',
			async ({ returned, saved, requests }) => {
				passGate('astral_assets_macro_table_ui_uplift');
				passGate('platform_lp_sllv_assets_reference_attribute_headers');
				passGate('astral_assets_macro_attribute_tooltips');
				const rackData = dataResponse({
					properties: returned,
					defaultProperties: ['Rack'],
					items: [{ Rack: { data: '42' } }],
				});
				const pendingData = new ManualPromise(rackData);
				getDatasourceData
					.mockResolvedValueOnce(originalSchemaResponse)
					.mockReturnValueOnce(pendingData)
					.mockResolvedValueOnce(rackData);
				getDatasourceDetails.mockResolvedValue({
					meta: rackData.meta,
					data: { schema: { properties: [...savedColumnKeys, 'Rack'].map(property) } },
				});

				const { searchWithNewAql, insert } = await setup();
				await searchWithNewAql('objectType = Rack', 2);
				fireEvent.click(await screen.findByTestId('column-picker-trigger-button'));
				await waitFor(() => expect(getDatasourceDetails).toHaveBeenCalledTimes(1));
				await act(async () => {
					await pendingData.resolve();
				});
				await waitFor(() => expect(getDatasourceData).toHaveBeenCalledTimes(requests));
				if (requests === 3) {
					expect(requestedFieldsFor(2)).toEqual([]);
				}
				await expect(insert()).resolves.toEqual(saved);
			},
		);

		it('should fall back to the defaults when the edited query also returns no items', async () => {
			const noResultsResponse = dataResponse({
				properties: ['brandNewColumn', 'myId'],
				defaultProperties: ['brandNewColumn'],
				items: [],
			});
			respondWith(originalSchemaResponse, noResultsResponse, noResultsResponse);

			const { searchWithNewAql, insert } = await setup();
			await searchWithNewAql('objectType = "matches nothing"', 3);

			// The search asks for the preserved selection, and only once the hook reports nothing does
			// the modal start over with a request that lets the schema pick the columns
			expect(requestedFieldsFor(1)).toEqual(savedColumnKeys);
			expect(requestedFieldsFor(2)).toEqual([]);

			const insertedColumnKeys = await insert();
			expect(insertedColumnKeys).toEqual(['brandNewColumn']);
			expect(insertedColumnKeys).not.toEqual(savedColumnKeys);
		});
	});

	// `otherColumn` is gone but `myColumn` survives, so there is a valid selection to narrow to
	const partialOverlapResponse = dataResponse({
		properties: ['myColumn', 'brandNewColumn', 'myId'],
		defaultProperties: ['brandNewColumn'],
		items: [{ myColumn: { data: 'a' }, myId: { data: 'id-3' } }],
	});

	describe('restoring nested selection after an AQL edit', () => {
		const child = 'os:1::version:0:0';
		const keys = ['myColumn', child];
		const nestedResult = dataResponse({
			properties: [...keys, 'myId'],
			defaultProperties: ['myColumn'],
			items: [{ myColumn: { data: 'a' }, [child]: { data: '9' }, myId: { data: '1' } }],
		});

		beforeEach(() => {
			passGate('platform_lp_sllv_assets_reference_attribute_headers');
			passGate('astral_assets_macro_table_ui_uplift');
		});

		it('restores a nested-only preview after the checkbox loads direct defaults', async () => {
			failGate('astral_assets_macro_attribute_tooltips');
			const childOnly = dataResponse({
				properties: [child],
				defaultProperties: [child],
				items: [{ [child]: { data: '9' } }],
			});
			respondWith(childOnly, originalSchemaResponse, childOnly);
			const { insert } = await setup([child]);
			await toggleNesting();
			expect(await screen.findByTestId('myColumn-column-heading')).toBeVisible();
			await toggleNesting();
			expect(await screen.findByTestId(child + '-column-heading')).toBeVisible();
			expect(getDatasourceData.mock.calls[2][1]).toMatchObject({
				fields: [child],
				includeSchema: true,
			});
			expect(await insert()).toEqual([child]);
		});

		const newDirect = 'brandNewColumn';
		it.each([
			{ recheck: true, childAvailable: true, expected: [newDirect, child] },
			{ recheck: true, childAvailable: false, expected: [newDirect] },
			{ recheck: false, childAvailable: true, expected: [newDirect] },
		])(
			'adopts new direct defaults when rechecked=$recheck and child available=$childAvailable',
			async ({ recheck, childAvailable, expected }) => {
				const changed = dataResponse({
					properties: childAvailable ? [newDirect, child] : [newDirect],
					defaultProperties: [newDirect],
					items: [
						{ [newDirect]: { data: 'Laptop' }, ...(childAvailable && { [child]: { data: '9' } }) },
					],
				});
				respondWith(nestedResult, changed, changed, ...(recheck ? [changed] : []));
				const { searchWithNewAql, insert } = await setup(keys);
				await toggleNesting();
				await searchWithNewAql('objectType = Laptop', 3);
				expect(requestedFieldsFor(1)).toEqual(['myColumn']);
				expect(requestedFieldsFor(2)).toEqual([]);
				expect(screen.getByTestId(newDirect + '-column-heading')).toBeVisible();
				expect(screen.queryByTestId(child + '-column-heading')).not.toBeInTheDocument();

				if (recheck) {
					await toggleNesting();
					await waitFor(() => expect(getDatasourceData).toHaveBeenCalledTimes(4));
					expect(requestedFieldsFor(3)).toEqual([newDirect, child]);
				}
				expect(await insert()).toEqual(expected);
			},
		);

		it('requests the hidden child again after a direct-only search', async () => {
			respondWith(nestedResult, partialOverlapResponse, nestedResult);
			const { searchWithNewAql, insert } = await setup(keys);
			await toggleNesting();
			await searchWithNewAql('objectType = Laptop', 2);
			expect(requestedFieldsFor(1)).toEqual(['myColumn']);

			await toggleNesting();
			await waitFor(() => expect(getDatasourceData).toHaveBeenCalledTimes(3));
			expect(requestedFieldsFor(2)).toEqual(keys);
			expect(await insert()).toEqual(keys);
		});

		it('reuses the search result when it already contains the selected child', async () => {
			respondWith(nestedResult, nestedResult);
			const { searchWithNewAql, insert } = await setup(keys);
			await searchWithNewAql('objectType = Laptop', 2);
			expect(requestedFieldsFor(1)).toEqual(keys);

			await toggleNesting();
			await toggleNesting();
			expect(await screen.findByTestId(child + '-column-heading')).toBeInTheDocument();
			expect(await insert()).toEqual(keys);
			expect(getDatasourceData).toHaveBeenCalledTimes(2);
		});
	});

	it('saves the remaining direct columns and hidden children after an AQL change during rollback', async () => {
		failGate('platform_lp_sllv_assets_reference_attribute_headers');
		const child = 'trainer::name';
		respondWith(originalSchemaResponse, partialOverlapResponse);
		const { searchWithNewAql, insert } = await setup(['myColumn', child, 'otherColumn']);
		await searchWithNewAql('objectType = "partly the same"', 2);
		expect(requestedFieldsFor(1)).toEqual(['myColumn', 'otherColumn']);
		expect(screen.queryByTestId('otherColumn-column-heading')).not.toBeInTheDocument();
		expect(await insert()).toEqual(['myColumn', child]);
	});

	it('should capture and report a11y violations', async () => {
		respondWith(originalSchemaResponse);

		const { container } = await setup();

		await expect(container).toBeAccessible();
	});

	it('should keep reported columns without refetching dropped columns', async () => {
		respondWith(originalSchemaResponse, partialOverlapResponse);

		const { searchWithNewAql, insert } = await setup();
		// Two requests and no more. `otherColumn` is missing from the response items, which the hook
		// used to read as a newly selected column and chase with a third request - clearing the
		// results that had just arrived, and erroring out if that request failed.
		await searchWithNewAql('objectType = "partly the same"', 2);

		expect(requestedFieldsFor(1)).toEqual(savedColumnKeys);
		// The results survived and the table is still usable
		expect(await screen.findByTestId('asset-datasource-table--head')).toBeInTheDocument();
		await expect(insert()).resolves.toEqual(['myColumn']);
	});
});
