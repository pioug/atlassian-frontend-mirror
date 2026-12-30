import { useEffect, useState } from 'react';

import { fg } from '@atlaskit/platform-feature-flags/fg';

import { useDatasourceAnalyticsEvents } from '../analytics';
import { fetchIsUnitsEnabledForAssets } from '../services/fetchIsUnitsEnabledForAssets';
import { fetchObjectSchema } from '../services/fetchObjectSchema';
import { fetchObjectSchemas } from '../services/fetchObjectSchemas';
import { getMeta } from '../services/getMeta';
import { getWorkspaceId } from '../services/getWorkspaceId';
import { resolvePrimaryWorkspace } from '../services/resolvePrimaryWorkspace';
import { type ObjectSchema } from '../types/assets/types';
import { type AssetsDatasourceParameters } from '../ui/assets-modal/types';

export type UseAssetsClientState = {
	assetsClientLoading: boolean;
	existingObjectSchema: ObjectSchema | undefined;
	existingObjectSchemaError: Error | undefined;
	objectSchemas: ObjectSchema[] | undefined;
	objectSchemasError: Error | undefined;
	totalObjectSchemas: number | undefined;
	workspaceError: Error | undefined;
	workspaceId: string | undefined;
};

const handleAssetsClientErrors = (
	errorSetter: React.Dispatch<React.SetStateAction<Error | undefined>>,
	error: unknown,
) => {
	if (error instanceof Error) {
		errorSetter(error);
	} else {
		errorSetter(new Error('Unexpected error occured'));
	}
};

export const useAssetsClient = (
	initialParameters?: AssetsDatasourceParameters,
): UseAssetsClientState => {
	const [loading, setLoading] = useState<boolean>(false);
	const [workspaceId, setWorkspaceId] = useState<string | undefined>();
	const [workspaceError, setWorkspaceError] = useState<Error | undefined>();
	const [existingObjectSchema, setExistingObjectSchema] = useState<ObjectSchema | undefined>();
	const [existingObjectSchemaError, setExistingObjectSchemaError] = useState<Error | undefined>();
	const [objectSchemas, setObjectSchemas] = useState<ObjectSchema[] | undefined>();
	const [totalObjectSchemas, setTotalObjectSchemas] = useState<number | undefined>();
	const [objectSchemasError, setObjectSchemasError] = useState<Error | undefined>();
	const { fireEvent } = useDatasourceAnalyticsEvents();

	// cloudId resolved from <meta name="ajs-cloud-id"> rendered by the host page.
	const cloudId = getMeta('ajs-cloud-id') ?? '';

	/*
	 * We wrap this in nested try/catch blocks because we want to handle
	 * workspaceError/existingObjectSchemaError/objectSchemasError differently
	 * if we need to implement more initial data fetching/errors we should look at a store
	 */
	useEffect(() => {
		(async () => {
			setLoading(true);
			setWorkspaceError(undefined);
			try {
				// When the gate is on, a cloudId is present and Units is enabled for Assets, resolve
				// the primary Unit workspace; on any failure fall back to the legacy current-site lookup.
				let workspaceId: string;
				const isUnitsEnabledForAssets =
					// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
					fg('astral_units_workspace_host_resolver') &&
					!!cloudId &&
					(await fetchIsUnitsEnabledForAssets(cloudId));
				if (isUnitsEnabledForAssets) {
					try {
						({ workspaceId } = await resolvePrimaryWorkspace(cloudId));
					} catch (resolvePrimaryWorkspaceError) {
						workspaceId = await getWorkspaceId(fireEvent);
					}
				} else {
					workspaceId = await getWorkspaceId(fireEvent);
				}
				setWorkspaceId(workspaceId);
				// Check schema from initial parameters still exists and fetch name/permissions for schema select
				if (initialParameters?.schemaId) {
					try {
						const fetchedObjectSchema = await fetchObjectSchema(
							workspaceId,
							initialParameters?.schemaId,
							fireEvent,
						);
						setExistingObjectSchema(fetchedObjectSchema);
					} catch (fetchObjectSchemaError) {
						handleAssetsClientErrors(setExistingObjectSchemaError, fetchObjectSchemaError);
					}
				}
				try {
					const fetchedObjectSchemasResponse = await fetchObjectSchemas(
						workspaceId,
						undefined,
						fireEvent,
					);
					setObjectSchemas(fetchedObjectSchemasResponse.values);
					setTotalObjectSchemas(fetchedObjectSchemasResponse.total);
				} catch (fetchObjectSchemasError) {
					handleAssetsClientErrors(setObjectSchemasError, fetchObjectSchemasError);
				}
			} catch (getWorkspaceIdError) {
				handleAssetsClientErrors(setWorkspaceError, getWorkspaceIdError);
			} finally {
				setLoading(false);
			}
		})();
	}, [initialParameters, fireEvent, cloudId]);

	return {
		workspaceId,
		workspaceError,
		existingObjectSchema,
		existingObjectSchemaError,
		objectSchemas,
		totalObjectSchemas,
		objectSchemasError,
		assetsClientLoading: loading,
	};
};
