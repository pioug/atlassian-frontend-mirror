import { useEffect, useState } from 'react';

import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { ThemeMutationObserver } from '@atlaskit/tokens/theme-mutation-observer';

import { getNonActiveThemeProbeKey, loadNonActiveThemeProbe } from './nonActiveThemeProbe';

type NonActiveThemeProbeState = {
	/**
	 * True while the probe is loading, when token values for the non-active theme are not yet
	 * available. It turns false when loading fails, and the active theme then stands in.
	 */
	isPending: boolean;
	/**
	 * Changes when token values for the non-active theme become available or change, so callers
	 * can recompute anything derived from them.
	 */
	probeKey: string | undefined;
};

const getInitialState = (): NonActiveThemeProbeState => {
	if (!isExperimentEnabled('platform_editor_contrast_check_theme_probe')) {
		return { isPending: false, probeKey: undefined };
	}

	const probeKey = getNonActiveThemeProbeKey();

	return { isPending: probeKey === undefined, probeKey };
};

/**
 * Loads the non-active theme probe and keeps it in step with the page's theme. It does nothing
 * while the `platform_editor_contrast_check_theme_probe` experiment is off.
 */
export const useNonActiveThemeProbe = (): NonActiveThemeProbeState => {
	const [state, setState] = useState(getInitialState);

	useEffect(() => {
		if (!isExperimentEnabled('platform_editor_contrast_check_theme_probe')) {
			return;
		}

		let latestLoad = 0;
		const loadProbe = () => {
			const load = ++latestLoad;
			// A load that an unmount or a newer theme change has superseded must not settle the state.
			const settle = () => {
				if (load === latestLoad) {
					setState({ isPending: false, probeKey: getNonActiveThemeProbeKey() });
				}
			};

			if (getNonActiveThemeProbeKey() === undefined) {
				setState({ isPending: true, probeKey: undefined });
			}
			loadNonActiveThemeProbe().then(settle, settle);
		};

		const observer = new ThemeMutationObserver(loadProbe);
		observer.observe();
		loadProbe();

		return () => {
			latestLoad += 1;
			observer.disconnect();
		};
	}, []);

	return state;
};
