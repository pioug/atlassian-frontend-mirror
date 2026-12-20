import { normalizeHexColor } from '@atlaskit/adf-schema/normalize-hex-color';

export function getEditorColor(attrs: { [key: string]: string }): string | null {
	const keys = Object.keys(attrs);
	// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
	return normalizeHexColor(keys[0]);
}
