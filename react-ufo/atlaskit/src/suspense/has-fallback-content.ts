import { Fragment, isValidElement, type ReactNode } from 'react';

export default function hasFallbackContent(fallback: ReactNode): boolean {
	if (Array.isArray(fallback)) {
		return fallback.some(hasFallbackContent);
	}
	if (isValidElement<{ children?: ReactNode }>(fallback) && fallback.type === Fragment) {
		return hasFallbackContent(fallback.props.children);
	}
	return fallback != null && typeof fallback !== 'boolean' && fallback !== '';
}
