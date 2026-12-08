import isEqual from 'lodash/isEqual';

import type { DatasourceResponseSchemaProperty } from '@atlaskit/linking-types/datasource';

type AssetsPickerDetailsOptions = {
	includeAssetsPaths: boolean;
	groupAssetsReferences: boolean;
};

export function mergeAssetsPickerDetails(
	columns: DatasourceResponseSchemaProperty[],
	details: DatasourceResponseSchemaProperty[],
	{ includeAssetsPaths, groupAssetsReferences }: AssetsPickerDetailsOptions = {
		includeAssetsPaths: true,
		groupAssetsReferences: false,
	},
): DatasourceResponseSchemaProperty[] {
	const byKey = new Map(columns.map((column) => [column.key, column]));
	let changed = false;
	for (const field of details) {
		const current = byKey.get(field.key);
		const { sourceObjectTypes, assetsAttributeType } = field;
		if (!current) {
			byKey.set(field.key, field);
			changed = true;
		} else {
			const tooltipChanged =
				includeAssetsPaths &&
				(assetsAttributeType !== current.assetsAttributeType ||
					!isEqual(sourceObjectTypes, current.sourceObjectTypes));
			const { nestedPropertiesAvailable, referencedObjectTypes } = field;
			const groupingChanged =
				groupAssetsReferences &&
				(nestedPropertiesAvailable !== current.nestedPropertiesAvailable ||
					!isEqual(referencedObjectTypes, current.referencedObjectTypes));
			if (tooltipChanged || groupingChanged) {
				byKey.set(field.key, {
					...current,
					...(tooltipChanged && { sourceObjectTypes, assetsAttributeType }),
					...(groupingChanged && { nestedPropertiesAvailable, referencedObjectTypes }),
				});
				changed = true;
			}
		}
	}
	return changed ? [...byKey.values()] : columns;
}
