import { act, renderHook } from '@testing-library/react';

import { useDatasourceClientExtension } from '@atlaskit/link-client-extension/use-data-source-client-extension';
import { asMock } from '@atlaskit/link-test-helpers/jest/as-mock';
import type { DatasourceResponseSchemaProperty } from '@atlaskit/linking-types/datasource';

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
