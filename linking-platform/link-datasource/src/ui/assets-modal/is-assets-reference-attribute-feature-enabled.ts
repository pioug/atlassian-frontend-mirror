import { fg } from '@atlaskit/platform-feature-flags/fg';

const ASSETS_REFERENCE_ATTRIBUTE_HEADERS_FEATURE_GATE =
	'platform_lp_sllv_assets_reference_attribute_headers';

export const isAssetsReferenceAttributeFeatureEnabled = (): boolean =>
	fg(ASSETS_REFERENCE_ATTRIBUTE_HEADERS_FEATURE_GATE) && fg('astral_assets_macro_table_ui_uplift');
