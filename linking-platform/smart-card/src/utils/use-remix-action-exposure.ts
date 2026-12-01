import { useEffect } from 'react';

import { expVal } from '@atlaskit/platform-feature-experiments/exp-val';

/** Record exposure once the placement that would offer Remix in treatment is committed. */
export const useRemixActionExposure = (wouldOfferRemix: boolean): void => {
	useEffect(() => {
		if (wouldOfferRemix) {
			expVal('platform_sl_3p_auth_visualize_exp', 'isEnabled', false);
		}
	}, [wouldOfferRemix]);
};
