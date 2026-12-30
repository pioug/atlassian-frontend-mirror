import { fg } from '@atlaskit/platform-feature-flags/fg';

const ASSETS_REFERENCE_ATTRIBUTE_HEADERS_FEATURE_GATE =
	'platform_lp_sllv_assets_reference_attribute_headers';

// eslint-disable-next-line @atlaskit/platform/inline-usage -- Existing violation exposed by feature-gate subpath linting.
export const isAssetsReferenceAttributeFeatureEnabled = (): boolean =>
	// eslint-disable-next-line @atlaskit/platform/static-feature-flags, @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
	fg(ASSETS_REFERENCE_ATTRIBUTE_HEADERS_FEATURE_GATE) && fg('astral_assets_macro_table_ui_uplift');
