import { act, renderHook } from '@testing-library/react';
import { createIntl } from 'react-intl';

import { useDatasourceClientExtension } from '@atlaskit/link-client-extension/use-data-source-client-extension';
import { asMock } from '@atlaskit/link-test-helpers/jest/as-mock';
import type { DatasourceResponseSchemaProperty } from '@atlaskit/linking-types/datasource';
import { passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { getPickerDetails } from '../attribute-tooltip/get-picker-details';
import { mergeAssetsPickerDetails } from '../merge-assets-picker-details';
import { useAssetsNestedDatasourceDetails } from '../use-assets-nested-datasource-details';

jest.mock('@atlaskit/link-client-extension/use-data-source-client-extension', () => ({
	...jest.requireActual('@atlaskit/link-client-extension/use-data-source-client-extension'),
	useDatasourceClientExtension: jest.fn(),
}));

jest.mock('../../../hooks/useErrorLogger', () => ({
	__esModule: true,
	default: () => ({ captureError: jest.fn() }),
}));

const datasourceId = 'assets-datasource';
const parameters = {
	aql: 'objectType = Pokemon',
	cloudId: 'cloud-id',
};
const parentColumn = {
	key: 'trainer',
	title: 'Trainer',
	type: 'string',
	nestedPropertiesAvailable: true,
} as DatasourceResponseSchemaProperty;
const nestedColumn = {
	key: 'trainer::name',
	title: 'trainer.Name',
	childTitle: 'Name',
	parentKey: 'trainer',
	type: 'string',
} as DatasourceResponseSchemaProperty;

describe('useAssetsNestedDatasourceDetails', () => {
	const getDatasourceDetails = jest.fn();

	beforeEach(() => {
		jest.clearAllMocks();
		asMock(useDatasourceClientExtension).mockReturnValue({
			getDatasourceDetails,
		});
		getDatasourceDetails.mockResolvedValue({
			meta: { access: 'granted' },
			data: { schema: { properties: [nestedColumn] } },
		});
	});

	it('does not expose a nested loader or issue nested requests when disabled', () => {
		const { result } = renderHook(() =>
			useAssetsNestedDatasourceDetails({
				columns: [parentColumn],
				datasourceId,
				enabled: false,
				parameters,
			}),
		);

		expect(result.current.loadNestedDatasourceDetails).toBeUndefined();
		expect(result.current.columns).toEqual([parentColumn]);
		expect(getDatasourceDetails).not.toHaveBeenCalled();
	});

	it('loads and adds only the requested parent field children when enabled', async () => {
		const { result } = renderHook(() =>
			useAssetsNestedDatasourceDetails({
				columns: [parentColumn],
				datasourceId,
				enabled: true,
				parameters,
			}),
		);

		await act(async () => {
			await result.current.loadNestedDatasourceDetails?.('trainer');
		});

		expect(getDatasourceDetails).toHaveBeenCalledWith(datasourceId, {
			parameters: { ...parameters, parentFieldKey: 'trainer' },
		});
		expect(result.current.columns).toEqual([parentColumn, nestedColumn]);
	});

	const objectType = { id: '1', name: 'Compute' };
	it('reuses columns when repeated details have equivalent metadata', () => {
		const details = () => [
			{ ...nestedColumn, sourceObjectTypes: [{ ...objectType }], assetsAttributeType: 'text' },
		];
		const initial = mergeAssetsPickerDetails([], details());
		expect(mergeAssetsPickerDetails(initial, details())).toBe(initial);
	});

	it.each([
		['text', 'Text'],
		['boolean', 'Boolean'],
		['dateTime', 'Date and time'],
		['objectReference', 'Linked object'],
		['double', 'Double'],
		['futureType', 'Unavailable'],
		[undefined, 'Unavailable'],
	])('uses configured type %s for direct and nested fields', (assetsAttributeType, expected) => {
		const intl = createIntl({ locale: 'en' });
		for (const field of [parentColumn, nestedColumn]) {
			const column = { ...field, sourceObjectTypes: [objectType], assetsAttributeType };
			expect(getPickerDetails(column, intl)?.type).toBe(expected);
		}
	});

	it.each([
		{
			scenario: 'adds',
			savedMetadata: {},
			detailsMetadata: { sourceObjectTypes: [objectType], assetsAttributeType: 'integer' },
		},
		{
			scenario: 'clears',
			savedMetadata: { sourceObjectTypes: [objectType], assetsAttributeType: 'text' },
			detailsMetadata: {},
		},
	])(
		'$scenario saved child picker metadata while preserving header paths',
		async ({ savedMetadata, detailsMetadata }) => {
			passGate('astral_assets_macro_attribute_tooltips');
			const savedChild = {
				...nestedColumn,
				...savedMetadata,
				referencePaths: [{ objectType, linkedObjectType: { id: '2', name: 'People' } }],
			};
			getDatasourceDetails.mockResolvedValueOnce({
				meta: { access: 'granted' },
				data: { schema: { properties: [{ ...nestedColumn, ...detailsMetadata }] } },
			});
			const { result } = renderHook(() =>
				useAssetsNestedDatasourceDetails({
					columns: [parentColumn, savedChild],
					datasourceId,
					enabled: true,
					parameters,
				}),
			);
			await act(async () => result.current.loadNestedDatasourceDetails?.('trainer'));
			expect(result.current.columns).toEqual([
				parentColumn,
				{ ...nestedColumn, ...detailsMetadata, referencePaths: savedChild.referencePaths },
			]);
		},
	);

	it.each([{ sourceObjectTypes: undefined }, { sourceObjectTypes: [] }])(
		'requires explicit sources for an expanded child',
		async ({ sourceObjectTypes }) => {
			passGate('astral_assets_macro_attribute_tooltips');
			const child = {
				...nestedColumn,
				assetsAttributeType: 'text',
				sourceObjectTypes,
				referencePaths: [{ objectType, linkedObjectType: { id: '2', name: 'People' } }],
			};
			getDatasourceDetails.mockResolvedValueOnce({
				meta: { access: 'granted' },
				data: { schema: { properties: [child] } },
			});
			const { result } = renderHook(() =>
				useAssetsNestedDatasourceDetails({
					columns: [],
					datasourceId,
					enabled: true,
					parameters,
				}),
			);
			await act(async () => result.current.loadNestedDatasourceDetails?.('trainer'));
			expect(result.current.columns).toEqual([child]);
			expect(
				// @ts-expect-error - TS2345 - Value may be undefined.
				getPickerDetails(result.current.columns[0], createIntl({ locale: 'en' })),
			).toBeUndefined();
		},
	);

	it('shares in-flight requests, retries denied access and reuses successful responses', async () => {
		getDatasourceDetails.mockResolvedValueOnce({
			meta: { access: 'forbidden' },
			data: { schema: { properties: [] } },
		});
		const { result } = renderHook(() =>
			useAssetsNestedDatasourceDetails({
				columns: [parentColumn],
				datasourceId,
				enabled: true,
				parameters,
			}),
		);
		await act(async () => {
			const load = result.current.loadNestedDatasourceDetails!;
			await Promise.all([load('trainer'), load('trainer')]);
		});
		expect(getDatasourceDetails).toHaveBeenCalledTimes(1);
		await act(async () => {
			await result.current.loadNestedDatasourceDetails?.('trainer');
		});
		await act(async () => {
			await result.current.loadNestedDatasourceDetails?.('trainer');
		});
		expect(getDatasourceDetails).toHaveBeenCalledTimes(2);
		expect(result.current.columns).toEqual([parentColumn, nestedColumn]);
	});

	it('discards an old query response and loads the same reference for the new query', async () => {
		let finishOldRequest: () => void = () => {};
		getDatasourceDetails.mockImplementationOnce(
			() =>
				new Promise((resolve) => {
					finishOldRequest = () =>
						resolve({
							meta: { access: 'granted' },
							data: { schema: { properties: [{ ...nestedColumn, key: 'stale' }] } },
						});
				}),
		);
		const { result, rerender } = renderHook(
			({ aql }) =>
				useAssetsNestedDatasourceDetails({
					columns: [parentColumn],
					datasourceId,
					enabled: true,
					parameters: { ...parameters, aql },
				}),
			{ initialProps: { aql: 'first' } },
		);
		const pending = result.current.loadNestedDatasourceDetails?.('trainer');
		rerender({ aql: 'second' });
		await act(async () => {
			await result.current.loadNestedDatasourceDetails?.('trainer');
			finishOldRequest();
			await pending;
		});
		expect(result.current.columns).toEqual([parentColumn, nestedColumn]);
		expect(getDatasourceDetails).toHaveBeenCalledTimes(2);
	});

	it('retains loaded nested columns when parameters are recreated with equal values', async () => {
		const { result, rerender } = renderHook(
			({ currentParameters }) =>
				useAssetsNestedDatasourceDetails({
					columns: [parentColumn],
					datasourceId,
					enabled: true,
					parameters: currentParameters,
				}),
			{ initialProps: { currentParameters: parameters } },
		);

		await act(async () => {
			await result.current.loadNestedDatasourceDetails?.('trainer');
		});

		rerender({ currentParameters: { ...parameters } });

		expect(result.current.columns).toEqual([parentColumn, nestedColumn]);
	});
});
