import type { StatsigOptions as NewStatsigOptions } from '@statsig/js-client';

import type { BulkEvaluationPayloadV1 } from '@atlaskit/flag-client/types';

import type { StatsigOptions } from './compat/types';

/**
 * The identifiers for the user. Options are restricted to the set that is currently supported.
 */
export type Identifiers = {
	activationId?: string;
	analyticsAnonymousId?: string;
	atlassianAccountId?: string;
	atlassianOrgId?: string;
	bitbucketConnectAppId?: string;
	bitbucketRepositoryId?: string;
	bitbucketWorkspaceId?: string;
	csmAccountId?: string;
	customerAccountId?: string;
	emailUuid?: string;
	gsacIssueId?: string;
	intercomConversationId?: string;
	loomAnonymousId?: string;
	loomUserId?: string;
	loomWorkspaceId?: string;
	marketplaceAnonymousId?: string;
	marketplacePartnerId?: string;
	miscellaneousId?: string;
	msTeamsTenantId?: string;
	productIntegrationsVendorId?: string;
	randomizationId?: string;
	stableId?: string;
	studioWorkspaceId?: string;
	tenantId?: string;
	transactionAccountId?: string;
	trelloUserId?: string;
	trelloWorkspaceId?: string;
};

export type UpdateUserCompletionCallback = (success: boolean, message: string | null) => void;

export type FeatureGateOptions = Omit<
	StatsigOptions,
	'environment' | 'initializeValues' | 'sdkKey' | 'updateUserCompletionCallback'
>;

export type NewFeatureGateOptions = Omit<
	NewStatsigOptions,
	'environment' | 'initializeValues' | 'sdkKey' | 'updateUserCompletionCallback'
>;

type OperationalEventPayload = {
	action: string;
	actionSubject: string;
	actionSubjectId?: string;
	attributes?: Record<string, unknown>;
	tags?: string[];
	source: string;
};

export interface AnalyticsWebClient {
	sendOperationalEvent(event: OperationalEventPayload, callback?: any): void;
}

/**
 * Base client options. Does not include any options specific to providers
 * @interface BaseClientOptions
 * @property {FeatureGateEnvironment} environment - The environment for the client.
 * @property {string} targetApp - The target app for the client.
 * @property {AnalyticsWebClient} analyticsWebClient - The analytics web client.
 * @property {PerimeterType} perimeter - The perimeter for the client.
 */
export interface BaseClientOptions extends FeatureGateOptions {
	environment: FeatureGateEnvironment;
	targetApp: string;
	updateUserCompletionCallback?: UpdateUserCompletionCallback;
	analyticsWebClient?: Promise<AnalyticsWebClient>;
	perimeter?: PerimeterType;
}

/**
 * The options for the client.
 * @interface ClientOptions
 * @extends {BaseClientOptions}
 * @property {string} apiKey - The API key for the client.
 * @property {fetchTimeoutMs} fetchTimeoutMs - The timeout for the fetch request in milliseconds. Defaults to 5000.
 * @property {boolean} useGatewayURL - Whether to use the gateway URL. Defaults to false.
 * @property {boolean} includeFfpFlags - Whether to include flags served by the Feature Flag Platform. Defaults to false.
 */
export interface ClientOptions extends BaseClientOptions {
	apiKey: string;
	fetchTimeoutMs?: number;
	useGatewayURL?: boolean;
	isolationContextId?: string;
	/**
	 * Whether to include flags served by the Feature Flag Platform (FFP). Defaults to `false`.
	 *
	 * When `true`, values are fetched from the Feature Flag Service `/api/v1/evalFlags` endpoint,
	 * which assigns each flag to either Statsig or FFP, and each flag is served by the platform it is
	 * assigned to. When `false`, only Statsig values are fetched, from
	 * `/api/v2/frontend/experimentValues`, and FFP is treated as disabled.
	 *
	 * Pass the same value to `updateUser`, which takes its fetch options separately.
	 */
	includeFfpFlags?: boolean;
}

export interface FromValuesClientOptions extends BaseClientOptions {
	sdkKey?: string;
}

export type OptionsWithDefaults<T extends BaseClientOptions> = T & Required<Pick<T, 'perimeter'>>;

// oxlint-disable-next-line eslint/no-redeclare
export interface FrontendExperimentsResult extends InitializeValues {
	clientSdkKey?: string;
}

/**
 * The custom attributes for the user.
 */
export type CustomAttributes = {
	[key: string]: string | number | boolean | Array<string>;
};

// oxlint-disable-next-line eslint/no-redeclare
export const FeatureGateEnvironment = {
	Development: 'development',
	Staging: 'staging',
	Production: 'production',
} as const;
export type FeatureGateEnvironment =
	(typeof FeatureGateEnvironment)[keyof typeof FeatureGateEnvironment];

// If adding new values here, please check FeatureGates.getDefaultPerimeter to make sure it still returns something sensible.
// oxlint-disable-next-line eslint/no-redeclare eslint-disable-next-line @atlaskit/volt-strict-mode/no-multiple-exports
export const PerimeterType = {
	COMMERCIAL: 'commercial',
	FEDRAMP_MODERATE: 'fedramp-moderate',
} as const;
export type PerimeterType = (typeof PerimeterType)[keyof typeof PerimeterType];

export interface CheckGateOptions {
	/**
	 * Whether or not to fire the exposure event for the gate. Defaults to true.
	 * To log an exposure event manually at a later time, use {@link FeatureGates.manuallyLogGateExposure}
	 * (see [Statsig docs about manually logging exposures](https://docs.statsig.com/client/jsClientSDK#manual-exposures-)).
	 */
	fireGateExposure?: boolean;
}

export interface GetExperimentOptions {
	/**
	 * Whether or not to fire the exposure event for the experiment. Defaults to true. To log an
	 * exposure event manually at a later time, use {@link FeatureGates.manuallyLogExperimentExposure}
	 * (see [Statsig docs about manually logging exposures](https://docs.statsig.com/client/jsClientSDK#manual-exposures-)).
	 */
	fireExperimentExposure?: boolean;
}

export type GetExperimentValueOptions<T> = GetExperimentOptions & {
	/**
	 * A function that asserts that the return value has the expected type. If this function returns
	 * false, then the default value will be returned instead. This can be set to protect your code
	 * from unexpected values being set remotely. By default, this will be done by asserting that the
	 * default value and value are the same primitive type.
	 */
	typeGuard?: (value: unknown) => value is T;
};

export interface GetLayerOptions {
	/**
	 * Whether or not to fire the exposure event for the layer. Defaults to true. To log an exposure
	 * event manually at a later time, use {@link FeatureGates.manuallyLogLayerExposure}
	 * (see [Statsig docs about manually logging exposures](https://docs.statsig.com/client/jsClientSDK#manual-exposures-)).
	 */
	fireLayerExposure?: boolean;
}

export type GetLayerValueOptions<T> = GetLayerOptions & {
	/**
	 * A function that asserts that the return value has the expected type. If this function returns
	 * false, then the default value will be returned instead. This can be set to protect your code
	 * from unexpected values being set remotely. By default, this will be done by asserting that the
	 * default value and value are the same primitive type.
	 */
	typeGuard?: (value: unknown) => value is T;
};

/**
 * Feature Flag Platform bootstrap values: the `ffp` member of the Feature Flag Service
 * `/api/v1/evalFlags` response. The service partitions flags, so a key is present here only when FFP
 * (rather than Statsig) serves it. Members other than those of `BulkEvaluationPayloadV1` are
 * ignored; `vs` is forwarded so the FFP client rejects a schema version it does not support.
 * `requestContext` is required: without it the FFP client rejects the values and FFP serves nothing
 * for the user.
 */
export interface FfpInitializeValues extends BulkEvaluationPayloadV1 {
	readonly status?: string;
	readonly targetApp?: string;
}

export interface InitializeValues {
	experimentValues: Record<string, unknown>;
	customAttributesFromFetch: CustomAttributes | undefined;
	/** When absent, Statsig serves every flag for this user. */
	ffp?: FfpInitializeValues;
}

/**
 * Health of a provider as reported by the Feature Flag Service `/api/v1/evalFlags` endpoint.
 * - `OK`: evaluated; its section has every flag the provider serves (possibly none).
 * - `DISABLED`: deliberately not used; its section is empty and calling again will not change that.
 * - `UNAVAILABLE`: should have been used but could not be evaluated; its section is empty and calling
 *   again may give a better result.
 */
export type EvalFlagsProviderStatus = 'OK' | 'DISABLED' | 'UNAVAILABLE';

export interface EvalFlagsStatus {
	statsig: EvalFlagsProviderStatus;
	ffp: EvalFlagsProviderStatus;
}

export interface FrontendExperimentsResult extends InitializeValues {
	clientSdkKey?: string;
	/**
	 * Provider health reported by the fetch that produced these values, used for reporting only.
	 * The values must already account for it (e.g. sections of unhealthy providers omitted or
	 * replaced). Absent when the values were not freshly fetched, e.g. when read from a cache.
	 */
	status?: EvalFlagsStatus;
	/**
	 * Providers the Feature Flag Service reported as `DISABLED` for these values. The client neither
	 * initializes nor calls a disabled provider, and keys it would have served get the wrapper's
	 * defaults. Unlike `status`, this is kept when the values are read from a cache. Absent means no
	 * provider is disabled.
	 */
	disabledProviders?: ReadonlyArray<EvalFlagsProvider>;
	/**
	 * Providers the Feature Flag Service reported as `UNAVAILABLE` and whose values these therefore
	 * lack. A provider whose last `OK` values were put back in their place is not listed. With either
	 * provider listed, a user update fails as for a failed fetch and changes neither provider.
	 * Otherwise, the client keeps the values it already has for an unavailable Statsig (initialization
	 * fails), and applies an unavailable FFP without values. Absent means no provider is
	 * unavailable.
	 */
	unavailableProviders?: ReadonlyArray<EvalFlagsProvider>;
}

/** A flag provider behind the Feature Flag Service. */
export type EvalFlagsProvider = keyof EvalFlagsStatus;

export interface Provider {
	setClientVersion: (clientVersion: string) => void;
	setProfile: (
		clientOptions: OptionsWithDefaults<BaseClientOptions>,
		identifiers: Identifiers,
		customAttributes?: CustomAttributes,
	) => Promise<void>;
	setApplyUpdateCallback?: (
		applyUpdate: (experimentsResult: FrontendExperimentsResult) => void,
	) => void;
	getExperimentValues: () => Promise<FrontendExperimentsResult>;
	getClientSdkKey: () => Promise<string>;
	getApiKey?: () => string;
}

// eslint-disable-next-line @atlaskit/volt-strict-mode/no-multiple-exports
export const NON_BOOLEAN_VALUE = 'non_boolean';

export type FeatureFlagValue =
	| boolean
	| string
	| number
	| Record<any, any>
	| typeof NON_BOOLEAN_VALUE;

// Type magic to get the JSDoc comments from the Client class methods to appear on the static
// methods in FeatureGates where the property name and function type are identical
export type WithDocComments<Target, TypeWithDocComments> = PickFrom<
	Target,
	TypeWithDocComments,
	OverlappingProperties<TypeWithDocComments, Target>
>;
type PickFrom<A, B, K extends keyof A & keyof B> = Omit<A, K> & Pick<B, K>;
type OverlappingProperties<A, B> = {
	[K in keyof A]: K extends keyof B ? (IsSame<A[K], B[K]> extends true ? K : never) : never;
}[keyof A];
type IsSame<A, B> = A extends B ? (B extends A ? true : false) : false;
