import type { ComponentType, MouseEventHandler, ReactNode } from 'react';

import { type Store } from 'redux';

import type { JsonLd } from '@atlaskit/json-ld-types/jsonld';
import type { LinkPreview, CardPlatform } from '@atlaskit/link-extractors/types';
import type { CardStore } from '@atlaskit/linking-common/store';
import type { CardAppearance, CardType, ProductType } from '@atlaskit/linking-common/types';

import type CardClient from '../../client';
import { type CardConnections } from '../store/types';

// TODO: Remove once mobile team move to using authentication
// flow https://product-fabric.atlassian.net/browse/SL-347.
export interface CardAuthFlowOpts {
	/**
	 * Enable and disable authentication flow.
	 * If disabled, Smart Links will not offer Connect option when the link returns forbidden nor unauthorized status.
	 */
	authFlow?: 'oauth2' | 'disabled';
}

/** An auth rejection; the host decides how to respond. */
export type SmartLinkAuthFailure = {
	/** Smart Link extension key, when available. */
	extensionKey?: string;
	/** The app's name from the Smart Link, when available. */
	providerName?: string;
	/** Error category reported by the auth client, when available. */
	reason?: string;
	/** OAuth service key from the auth URL, when it has exactly one. */
	serviceKey?: string;
	/** Smart Link status captured before the auth attempt. */
	statusBeforeAuth: CardType;
};

export type CardContext = {
	config: CardAuthFlowOpts;
	connections: CardConnections;
	extractors: {
		getPreview: (url: string, platform?: CardPlatform) => LinkPreview | undefined;
	};
	/** @internal Mount a flag beside the provider's cards, within the product's native UI context. */
	mountConnectAuthFlag?: (flag: React.ReactElement) => () => void;
	onSmartLinkAuthFailed?: (request: SmartLinkAuthFailure) => void | Promise<void>;
	openPreviewPanel?: (props: {
		ari: string;
		iconUrl: string | undefined;
		name: string;
		// In this version of openPreviewPanel panelData is required where is in CardProviderProps it is ommited completely
		// hence the reason for it defined here explicitly
		panelData: {
			embedUrl?: string;
			/** Keep the origin selected by the host app when expanding a Confluence tiny link. */
			preservePanelUrlOrigin?: boolean;
		};
		url: string;
	}) => void;
	/**
	 * Plugins available for this provider, resolved from the `plugins` prop. Read them with
	 * `usePlugins`.
	 */
	plugins?: LinkProviderPlugins;
	/** Shared lifetime for post-auth chat, independent of transient cards and modals. */
	postAuthChat?: {
		/** Read current provider availability, including after the initiating UI unmounts. */
		isRovoChatEnabled: () => boolean;
		/** Start an attempt; the returned predicate is false after a newer attempt or provider disposal. */
		startAttempt: () => () => boolean;
	};
	prefetchStore: Record<string, boolean>;
	store: Store<CardStore>;
} & Pick<
	// Most of the values are coming directly from Props given to CardProvider
	CardProviderProps,
	| 'getNavigationIdParam'
	| 'linkNavigation'
	| 'bridgeProduct'
	| 'rovoOptions'
	| 'choreographer'
	| 'isAdminHubAIEnabled'
	| 'isPreviewPanelAvailable'
	| 'isPreviewRestricted'
	| 'product'
	| 'renderers'
	| 'shouldControlDataExport'
	| 'xpcProduct'
	| 'xpcSubProduct'
>;

export interface CardProviderStoreOpts {
	initialState: CardStore;
}

export interface RovoOptions {
	isRovoEnabled: boolean;
	isRovoLLMEnabled: boolean;
}

/** The content renderer and dismissal callback are stable for the lifetime of this flag ID. */
export type ConnectAuthFlagRegistrationProps = {
	/** Identity of the active Smart Links connection flag. */
	smartLinkFlagId: string;
	/** Release this prompt when the native stack dismisses or suppresses it. */
	releasePrompt: () => void;
	/** Render with the native flag instance ID so its own stack handles dismissal and focused Escape. */
	renderFlagContent: (hostFlagId: string | number) => React.ReactElement;
};

/** A host controls where the dialog is presented. Smart Links owns its content and actions. */
export type SmartLinkPreConnectModalProps = {
	/**
	 * Render in an independent product modal stack with its own close callbacks.
	 * Call without arguments to let Smart Links manage visibility and the exit transition.
	 */
	renderDialog: (lifecycle?: {
		onClose: () => void;
		onCloseComplete?: () => void;
	}) => React.ReactElement;
};

export interface CardProviderRenderers {
	adf?: (adf: string) => React.ReactNode;
	/** Create an element that registers one Connect flag with the host when mounted. */
	createConnectAuthFlagRegistration?: (props: ConnectAuthFlagRegistrationProps) => React.ReactNode;
	/** Host product for Connect prompts when the Smart Card product is unavailable. */
	connectAuthFallbackProduct?: 'confluence' | 'jira';
	emoji?: (emoji?: string, parentComponent?: CardAppearance) => React.ReactNode;
	/** Opts the host into presenting pre-connection requests from eligible Smart Link clicks. */
	preConnectModal?: React.ComponentType<SmartLinkPreConnectModalProps>;
	snippet?: (props: SnippetRendererProps) => React.ReactNode;
}

/**
 * `SmartCardProvider` calls `resolve` with its own values, so each plugin decides whether it's
 * available for the current product and user.
 */
export interface LinkProviderPluginResolver {
	render?: () => ReactNode;
	resolve: (context: LinkProviderPluginContext) => LinkProviderPlugins;
}

/** `SmartCardProvider` values that plugins use to decide whether they're available. */
export type LinkProviderPluginContext = Pick<CardProviderProps, 'product' | 'rovoOptions'>;

/**
 * Plugins available for a `SmartCardProvider`. Each one is optional: linking components use the
 * plugins they support and ignore the rest. Plugins are added here as features move into the
 * plugins package.
 */
export interface LinkProviderPlugins {
	/** Optional custom hover content for resolved resources, selected by the registered plugin. */
	customHover?: LinkProviderCustomHoverPlugin;
	remix?: LinkProviderRemixPlugin;
}

/** Resolved resource information, without exposing Smart Card's internal store. */
export type LinkProviderHoverResource = {
	response: JsonLd.Response;
	url: string;
};

export type LinkProviderCustomHoverProps = {
	/** Forward clicks, middle clicks and context menus on the original resource title only. */
	onTitleInteraction?: MouseEventHandler<HTMLAnchorElement>;
	/** Standard resolved content to use when custom content is unavailable. */
	fallback: ReactNode;
	/** Standard loading view for asynchronous code or data. */
	loading?: ReactNode;
	/** Signal that custom content has finished loading and successfully committed. */
	onReady?: () => void;
	onDismiss: () => void;
	/** Reposition the popup after asynchronous content or an expanded section changes its size. */
	onLayoutChange: () => void;
	/** Use the standard preview for the rest of this opening. Reopening permits another attempt. */
	onUnavailable: () => void;
	resource: LinkProviderHoverResource;
};

/** Domain-neutral hover extension; entity-specific resource selection belongs to implementations. */
export interface LinkProviderCustomHoverPlugin {
	/** Pure, synchronous selection. Return a stable component, or decline this resource. */
	getRenderer: (
		resource: LinkProviderHoverResource,
	) => ComponentType<LinkProviderCustomHoverProps> | undefined;
}

export interface LinkProviderRemixPlugin {
	/** Whether the product supplies a Remix flow for this card presentation. */
	supportsAppearance?: (appearance: string | undefined) => boolean;
	/**
	 * Whether Remix is available for the current user.
	 */
	isAvailable: () => boolean;
	/**
	 * Opens Remix for a link. Remix positions its options next to `anchorElement`, which depends
	 * on the card appearance:
	 * - inline: the Remix button inside the inline link.
	 * - block: the card container, even when Remix was chosen from an overflow menu, because that
	 *   menu can be portalled outside the card. Only passed when the host handles block cards.
	 * - embed: the Remix button in the card footer.
	 */
	open: (options: { anchorElement?: HTMLElement; url: string }) => void;
}

/** Product-owned component that connects Smart Card experiments to its existing choreographer. */
export type SmartLinkChoreographer = React.ComponentType<SmartLinkChoreographerProps>;

export type SmartLinkChoreographerProps = {
	children: (props: { hasPermission: boolean }) => React.ReactNode;
	isActive: boolean;
	messageId: string;
	onUnavailable: () => void;
	/** Recheck eligibility and assignment at slot offer; false or a throw declines. */
	shouldClaim?: () => boolean;
};

export type CardProviderProps = {
	/**
	 * Optional override for the bridge value used when wrapping smart link URLs for
	 * cross-product analytics. When omitted, defaults to `'smartLinks'`.
	 */
	bridgeProduct?: string;
	/**
	 * Any React components contains linking components.
	 */
	children: React.ReactNode;
	/** Stable product-owned component shared by Smart Card experiments. */
	choreographer?: SmartLinkChoreographer;
	/**
	 * A client that make request to Object Resolver Service to resolve url for linking components.
	 * See `CardClient` for more details.
	 */
	client?: CardClient;
	/**
	 * Return the destination query parameter for a per-click navigation ID, or undefined to skip a link.
	 * Nested providers inherit this callback when omitted. Pass undefined explicitly to clear it.
	 */
	getNavigationIdParam?: (resourceType: string | undefined) => string | undefined;
	/**
	 * Flag indicated whether AI feature is enabled in AdminHub.
	 * This is required for AI summary in Smart Links.
	 */
	isAdminHubAIEnabled?: boolean;
	/**
	 * Optional callback establishing whether the preview panel is available in the host application for the given linked resource.
	 * Required to be defined to add support for preview panel handling.
	 */
	isPreviewPanelAvailable?: (props: { ari: string }) => boolean;
	/**
	 * Optional callback establishing whether previewing the given linked resource is restricted
	 * (e.g. cross-unit). When it returns `true`, the entire preview affordance is suppressed
	 * (neither a preview panel nor a fallback preview modal is shown).
	 */
	isPreviewRestricted?: (props: { ari: string }) => boolean;
	/** Resolve a Flexible Card destination without changing its metadata address. */
	linkNavigation?: (url: string) => {
		target?: '_blank' | '_self' | '_top' | '_parent';
		url: string;
	};
	onSmartLinkAuthFailed?: (request: SmartLinkAuthFailure) => void | Promise<void>;
	/**
	 * Optional callback enabling the host application to open a preview panel for compatible links.
	 * Required to be defined to add support for preview panel handling.
	 */
	openPreviewPanel?: (props: {
		ari: string;
		iconUrl: string | undefined;
		name: string;
		url: string;
	}) => void;
	/**
	 * Restricted features for linking components, created once with `createLinkProviderPlugins`
	 * from `@atlassian/link-provider-plugins`. Keep the value stable (for example with `useMemo`),
	 * otherwise every linking component under the provider re-renders.
	 */
	plugins?: LinkProviderPluginResolver;
	/**
	 * The product that linking components are rendered in.
	 * Required for features such as AI summary in Smart Links, Loom embed Smart Links, etc.
	 */
	product?: ProductType;
	/**
	 * A render function returning React component.
	 * `emoji` is used to render Smart Link icon for Confluence emoji.
	 */
	renderers?: CardProviderRenderers;
	rovoOptions?: RovoOptions;
	/**
	 * Flag indicated by compliance to determine whether the content of this link should be controlled for data export.
	 * This controls whether or not the link data should be blocked for data export during certain features, such as PDF export in Confluence.
	 */
	shouldControlDataExport?: boolean;
	/**
	 * The options for redux store that contains linking data.
	 * `initialState` can be used to set linking data and prevent card client to make a request to resolve the url.
	 */
	storeOptions?: CardProviderStoreOpts;
	/**
	 * The product identifier used exclusively for cross-product (XPC) URL wrapping analytics
	 * (e.g. 'confluence', 'jira'). Does not affect link resolution.
	 * Takes precedence over `product` when determining the source product for XPC URL wrapping.
	 */
	xpcProduct?: string;
	/**
	 * The sub-product identifier used exclusively for cross-product (XPC) URL wrapping analytics
	 * (e.g. 'jsw', 'jsm'). Does not affect link resolution.
	 */
	xpcSubProduct?: string;
} & CardAuthFlowOpts;

export type SnippetRendererProps = AISnippetRendererProps | Record<string, never>;

export type BaseSnippetRendererProps = {
	fallbackComponent: React.ReactNode;
	fallbackText: string;
	isHidden?: boolean;
	maxLines: number;
};
export type AISnippetRendererProps = BaseSnippetRendererProps & {
	cloudId: string;
	contentId: string;
	contentType: string;
	showFooter?: boolean;
};
