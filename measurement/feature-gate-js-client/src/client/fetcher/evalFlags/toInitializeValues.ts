import type {
	CustomAttributes,
	EvalFlagsProvider,
	EvalFlagsProviderStatus,
	EvalFlagsStatus,
	FrontendExperimentsResult,
} from '../../types';
import type { EvalFlagsResponse } from '../types';
import { decodeEvalFlagsResponse } from './decodeEvalFlagsResponse';

const providersWith = (
	status: EvalFlagsStatus,
	providerStatus: EvalFlagsProviderStatus,
): EvalFlagsProvider[] =>
	(Object.keys(status) as EvalFlagsProvider[]).filter(
		(provider) => status[provider] === providerStatus,
	);

/**
 * Normalises an `/api/v1/evalFlags` response. A section is used only when its provider is `OK`.
 * A `DISABLED` provider is listed in `disabledProviders`, so the client neither initializes nor
 * calls it. An `UNAVAILABLE` provider is listed in `unavailableProviders`. For Statsig, the client
 * then keeps the values it already has and fails as for a failed fetch, because
 * `/api/v2/frontend/experimentValues` returned a 5xx when it had no values; an empty
 * `experimentValues` here must not replace them. Without a Statsig section, the request attributes
 * are used for the user.
 */
export const toInitializeValues = (
	response: EvalFlagsResponse,
	requestCustomAttributes: CustomAttributes | undefined,
): FrontendExperimentsResult => {
	const { status, statsig, ffp } = decodeEvalFlagsResponse(response);
	const disabledProviders = providersWith(status, 'DISABLED');
	const unavailableProviders = providersWith(status, 'UNAVAILABLE');
	return {
		clientSdkKey: statsig?.clientSdkKey,
		experimentValues: statsig?.experimentValues ?? {},
		customAttributesFromFetch: statsig?.customAttributes ?? requestCustomAttributes,
		ffp,
		status,
		...(disabledProviders.length > 0 && { disabledProviders }),
		...(unavailableProviders.length > 0 && { unavailableProviders }),
	};
};
