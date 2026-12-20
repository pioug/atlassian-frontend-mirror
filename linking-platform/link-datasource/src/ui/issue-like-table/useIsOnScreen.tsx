import { useEffect, useMemo, useState } from 'react';

// Hook which tracks if a ref is visible or not. Taken from: https://stackoverflow.com/a/65008608
export const useIsOnScreen = (el: HTMLElement | null): boolean => {
	const [isIntersecting, setIntersecting] = useState<boolean>(false);

	const observer = useMemo(
		() =>
			new IntersectionObserver(([entry]) => {
				// @ts-expect-error - TS18048 - Value may be undefined.
				return setIntersecting(entry.isIntersecting);
			}),
		[],
	);

	useEffect(() => {
		el && observer.observe(el);
		return () => {
			setIntersecting(false);
			return observer.disconnect();
		};
	}, [observer, el]);

	return isIntersecting;
};
