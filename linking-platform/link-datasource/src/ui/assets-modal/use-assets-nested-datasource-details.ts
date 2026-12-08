import { useCallback, useMemo, useRef, useState } from 'react';

import { useDatasourceClientExtension } from '@atlaskit/link-client-extension/use-data-source-client-extension';
import type {
	DatasourceParameters,
	DatasourceResponseSchemaProperty,
} from '@atlaskit/linking-types/datasource';

import { useDeepEffect } from '../../hooks/useDeepEffect';
import useErrorLogger from '../../hooks/useErrorLogger';
import { isAssetsAttributeTooltipEnabled } from './is-assets-attribute-tooltip-enabled';
import { mergeAssetsPickerDetails } from './merge-assets-picker-details';

export type UseAssetsNestedDatasourceDetailsProps = {
	columns: DatasourceResponseSchemaProperty[];
	datasourceId: string;
	enabled: boolean;
	parameters?: DatasourceParameters;
};
export type AssetsNestedDatasourceDetails = {
	columns: DatasourceResponseSchemaProperty[];
	loadNestedDatasourceDetails?: (parentFieldKey: string) => Promise<void>;
};

/**
 * Adds the Assets-only, one-level nested schema capability to a table schema.
 *
 * The caller owns the feature-gate decision. When disabled, this hook does not
 * expose a loader or issue a request containing `parentFieldKey`.
 */
export const useAssetsNestedDatasourceDetails = ({
	columns,
	datasourceId,
	enabled,
	parameters,
}: UseAssetsNestedDatasourceDetailsProps): AssetsNestedDatasourceDetails => {
	const { captureError } = useErrorLogger({ datasourceId });
	const { getDatasourceDetails } = useDatasourceClientExtension();
	const [nestedColumns, setNestedColumns] = useState<DatasourceResponseSchemaProperty[]>([]);

	const requests = useRef(new Map<string, Promise<void>>());

	useDeepEffect(() => {
		requests.current = new Map();
		setNestedColumns([]);
	}, [datasourceId, enabled, parameters]);

	const loadNestedDatasourceDetails = useCallback(
		(parentFieldKey: string) => {
			if (!enabled || !parameters) {
				return Promise.resolve();
			}

			const cache = requests.current;
			const existing = cache.get(parentFieldKey);
			if (existing) {
				return existing;
			}

			const request = getDatasourceDetails(datasourceId, {
				parameters: { ...parameters, parentFieldKey },
			})
				.then(({ meta: { access }, data: { schema } }) => {
					if (cache !== requests.current) {
						return;
					}
					if (access === 'unauthorized' || access === 'forbidden') {
						cache.delete(parentFieldKey);
						return;
					}

					setNestedColumns((currentColumns) => {
						const currentColumnKeys = new Set(currentColumns.map(({ key }) => key));
						const newColumns = schema.properties.filter(
							(column) => !currentColumnKeys.has(column.key),
						);

						return newColumns.length ? [...currentColumns, ...newColumns] : currentColumns;
					});
				})
				.catch((error) => {
					cache.delete(parentFieldKey);
					captureError('loadNestedDatasourceDetails', error);
					throw error;
				});
			cache.set(parentFieldKey, request);
			return request;
		},
		[captureError, datasourceId, enabled, getDatasourceDetails, parameters],
	);

	const showPickerDetails = enabled && isAssetsAttributeTooltipEnabled();
	const columnsWithNestedDetails = useMemo(() => {
		if (!enabled) {
			return columns;
		}

		if (showPickerDetails) {
			return mergeAssetsPickerDetails(columns, nestedColumns);
		}

		const columnKeys = new Set(columns.map(({ key }) => key));
		return [...columns, ...nestedColumns.filter(({ key }) => !columnKeys.has(key))];
	}, [columns, enabled, nestedColumns, showPickerDetails]);

	return {
		columns: columnsWithNestedDetails,
		loadNestedDatasourceDetails: enabled && parameters ? loadNestedDatasourceDetails : undefined,
	};
};
