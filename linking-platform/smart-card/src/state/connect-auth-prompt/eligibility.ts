import type { CardContext } from '@atlaskit/link-provider/types';
import { expVal } from '@atlaskit/platform-feature-experiments/exp-val';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import { JIRA_PRODUCTS } from '../hooks/use-rovo-chat/constants';

export const isConnectAuthFlagHost = ({
	product,
	renderers,
}: Pick<CardContext, 'product' | 'renderers'>): boolean => {
	if (product === undefined) {
		const host = renderers?.connectAuthFallbackProduct;
		return host === 'jira' || host === 'confluence';
	}
	return product === 'CONFLUENCE' || JIRA_PRODUCTS.includes(product);
};

// eslint-disable-next-line @atlaskit/platform/inline-usage -- Existing violation exposed by feature-gate subpath linting.
export const isConnectAuthFlagEnabled = (): boolean =>
	fg('platform_sl_connect_auth_winback_enabled_fg');

export const getConnectAuthFlagAssignment = (): 'off' | 'flag' | undefined => {
	if (!isConnectAuthFlagEnabled()) {
		return;
	}
	const presentation = expVal<string>(
		'platform_sl_connect_auth_winback_exp',
		'presentation',
		'off',
	);
	return presentation === 'off' || presentation === 'flag' ? presentation : undefined;
};
