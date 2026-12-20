import { useEffect, useRef, type MutableRefObject } from 'react';

import { useStaticCallback } from '@atlaskit/media-common/useStaticCallback';

export const useIntersectionObserver = (
	options: IntersectionObserverInit,
	onVisible: () => void,
): {
	observedRef: (node: HTMLElement | null) => void;
	isVisibleRef: MutableRefObject<boolean>;
} => {
	const staticOnVisible = useStaticCallback(onVisible);

	const observerRef = useRef<IntersectionObserver | null>(null);
	const timeoutRef = useRef<NodeJS.Timeout | null>(null);
	const isVisibleRef = useRef(false);
	const currentNodeRef = useRef<HTMLElement | null>(null);

	const observedRef = useStaticCallback((node: HTMLElement | null) => {
		currentNodeRef.current = node;
		if (observerRef.current) {
			observerRef.current.disconnect();
		}

		if (timeoutRef.current) {
			clearTimeout(timeoutRef.current);
			timeoutRef.current = null;
		}

		if (node) {
			observerRef.current = new IntersectionObserver(([entry]) => {
				// @ts-expect-error - TS18048 - FUN-1770: indexed values may be undefined under noUncheckedIndexedAccess.
				if (entry.isIntersecting && !isVisibleRef.current) {
					isVisibleRef.current = true;
					timeoutRef.current = setTimeout(() => {
						if (isVisibleRef.current) {
							staticOnVisible();
							timeoutRef.current = null;
						}
					}, 100);
				}

				// @ts-expect-error - TS18048 - FUN-1770: indexed values may be undefined under noUncheckedIndexedAccess.
				if (!entry.isIntersecting && isVisibleRef.current) {
					isVisibleRef.current = false;
				}

				// @ts-expect-error - TS18048 - FUN-1770: indexed values may be undefined under noUncheckedIndexedAccess.
				if (!entry.isIntersecting && isVisibleRef.current && timeoutRef.current) {
					isVisibleRef.current = false;
					clearTimeout(timeoutRef.current);
					timeoutRef.current = null;
				}
			}, options);

			observerRef.current.observe(node);
		}
	});

	useEffect(() => {
		return () => {
			if (observerRef.current) {
				observerRef.current.disconnect();
			}
			if (timeoutRef.current) {
				clearTimeout(timeoutRef.current);
			}
		};
	}, []);

	return { observedRef, isVisibleRef };
};
