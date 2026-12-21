/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import type { BaseLinkElementProps } from './index';

export const toLinkProps = (
	text?: string,
	url?: string,
): Partial<BaseLinkElementProps> | undefined => {
	return text ? { text, url } : undefined;
};
