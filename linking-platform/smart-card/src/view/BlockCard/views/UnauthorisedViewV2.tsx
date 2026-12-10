/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import React, { useCallback, useMemo } from 'react';

import { css } from '@compiled/react';
import { FormattedMessage } from 'react-intl';

import { cssMap, jsx } from '@atlaskit/css';
import Heading from '@atlaskit/heading/heading';
import type { JsonLd } from '@atlaskit/json-ld-types/jsonld';
import { extractSmartLinkProvider } from '@atlaskit/link-extractors/extract-smart-link-provider';
import Link from '@atlaskit/link/link';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { Text } from '@atlaskit/primitives/compiled/text';
import { token } from '@atlaskit/tokens';

import { useAnalyticsEvents } from '../../../common/analytics/generated/use-analytics-events';
import { ActionName, SmartLinkSize } from '../../../constants';
import { messages } from '../../../messages';
import { useConnectHandler } from '../../../state/actions/use-connect-handler';
import { getExtensionKey } from '../../../state/getExtensionKey';
import { hasAuthScopeOverrides } from '../../../state/hasAuthScopeOverrides';
import { type SocialProofTier } from '../../../state/hooks/use-social-proof-experiment';
import UnauthorisedViewContent from '../../common/UnauthorisedViewContent';
import FlexibleCard from '../../FlexibleCard';
import ActionGroup from '../../FlexibleCard/components/blocks/action-group';
import Block from '../../FlexibleCard/components/blocks/block';
import { type CustomActionItem, type ActionItem } from '../../FlexibleCard/components/blocks/types';
import { default as LinkIcon } from '../../FlexibleCard/components/elements/link-icon-element';
import { default as Title } from '../../FlexibleCard/components/elements/title-element';
import figmaIllustration from './assets/figma-v2@2x.png';
import generalIllustration from './assets/general-v2@2x.png';
import googleDriveIllustration from './assets/google-drive-v2@2x.png';
import onedriveIllustration from './assets/onedrive-v2@2x.png';
import slackIllustration from './assets/slack-v2@2x.png';
import { type FlexibleBlockCardProps } from './types';
import { FlexibleCardUiOptions, titleBlockOptions } from './utils';
import { getBetterTitle } from './utils/getBetterTitle';

/**
 * Social proof data for the V2 card. Eligibility is decided by the caller;
 * when provided, social proof replaces the "Learn more" link.
 */
export interface UnauthorisedViewV2SocialProof {
	connectedPct?: number;
	tier: SocialProofTier;
}

export interface UnauthorisedViewV2Props extends FlexibleBlockCardProps {
	/**
	 * Eligible social proof. Omit to render the "Learn more" path.
	 * The view is presentational and never evaluates eligibility or experiment exposure.
	 */
	socialProof?: UnauthorisedViewV2SocialProof;
}

// Kept here, not in `constants.ts`, so this experiment's code is not part of the package's public
// exports (`@atlaskit/smart-card/enums`). Move it with the V2 code if the experiment is kept.
export const CONTENT_URL_PRE_AUTH_DATA_SENT_AND_RECEIVED =
	'https://support.atlassian.com/platform-experiences/docs/what-data-is-sent-and-received-when-pasting-a-smart-link/';

type IllustrationName = 'figma' | 'general' | 'google-drive' | 'onedrive' | 'slack';

// TODO(SMARTLINKS-198 cleanup): If platform_sl_3p_unauth_block_v2_exp is successful, serve these
// illustrations from the backend instead of bundling them here (as the current card does with
// `data.preview.url`), then remove these imports and the PNG assets. They are imported
// statically, like the current card's default image, so every consumer of the card bundles all
// five while the experiment runs.
const illustrations: Record<IllustrationName, string> = {
	figma: figmaIllustration,
	general: generalIllustration,
	'google-drive': googleDriveIllustration,
	onedrive: onedriveIllustration,
	slack: slackIllustration,
};

// Extension keys with a dedicated illustration. Everything else falls back to the default.
const illustrationNameByExtensionKey: Record<string, IllustrationName> = {
	'figma-object-provider': 'figma',
	'google-object-provider': 'google-drive',
	'onedrive-object-provider': 'onedrive',
	'slack-object-provider': 'slack',
};

/**
 * Whether V2 shows its own benefit copy (heading, benefit text, social proof or Learn more):
 * only when there is an auth flow and the provider has no auth scope overrides (appify).
 * Other cards keep the current card's explanation. `UnauthorisedView` uses the same rule to
 * decide the social proof cohort it reports, so both always agree on what is rendered.
 */
export const rendersV2BenefitCopy = (
	details: JsonLd.Response | undefined,
	onAuthorize: (() => void) | undefined,
): boolean => Boolean(onAuthorize) && !hasAuthScopeOverrides(details);

export const getV2IllustrationName = (extensionKey?: string): IllustrationName =>
	(extensionKey && illustrationNameByExtensionKey[extensionKey]) || 'general';

const styles = cssMap({
	content: {
		flexGrow: 1,
		minWidth: 0,
	},
	body: {
		overflowWrap: 'anywhere',
	},
	titleRow: {
		display: 'flex',
		flexDirection: 'row',
		alignItems: 'center',
		width: '100%',
	},
});

// Responsive without a container query: the illustration's width is derived from the card
// width. It is 0 (hidden) at or below 400px and reaches its full 280px at 540px, so the
// benefit copy and Connect CTA stay usable without it. The slot reserves the same space in
// the layout. Its basis is the card's content box (a few px narrower than the card), so it
// is offset to never reserve less than the image covers.
// `@compiled/react` is used because `@atlaskit/css` types `width` too narrowly to allow `clamp()`.
const responsiveWidthStyles = css({
	width: 'clamp(0px, calc((100% - 360px) * 2), 280px)',
});
const responsiveImageWidthStyles = css({
	width: 'clamp(0px, calc((100% - 400px) * 2), 280px)',
});

// Native elements: the title link styling and the image (`img` has no ADS primitive).
const nativeStyles = cssMap({
	// Stand-in for a future block card preset: `BaseLinkElement` fixes the medium size at
	// regular weight, but the V2 design is Body/M Medium (500). Colour is already
	// `color.link` from the default link theme.
	title: {
		fontWeight: token('font.weight.medium'),
	},
	illustrationSlot: {
		flexShrink: 0,
		alignSelf: 'stretch',
	},
	// Anchored to the card edges (like the current card's preview image), so the blue panel
	// in the artwork runs flush to the top, right and bottom.
	illustration: {
		position: 'absolute',
		top: 0,
		right: 0,
		bottom: 0,
		height: '100%',
		objectFit: 'cover',
		objectPosition: 'left top',
	},
});

const SocialProofSentence = ({
	socialProof,
	providerName,
}: {
	providerName: string;
	socialProof: UnauthorisedViewV2SocialProof;
}) => (
	<Text as="span" testId="smart-block-social-proof-message">
		{socialProof.tier === 'not-low' && socialProof.connectedPct !== undefined ? (
			<FormattedMessage
				{...messages.pre_auth_block_v2_social_proof_not_low}
				values={{ percentage: socialProof.connectedPct, provider: providerName }}
			/>
		) : (
			<FormattedMessage
				{...messages.pre_auth_block_social_proof_low}
				values={{ provider: providerName, b: (chunks: React.ReactNode) => chunks }}
			/>
		)}
	</Text>
);

const connectAction = (onAuthorize: () => void, providerName?: string): CustomActionItem =>
	({
		appearance: 'primary',
		name: ActionName.CustomAction,
		content: providerName ? (
			<FormattedMessage
				{...messages.pre_auth_block_v2_connect_action}
				values={{ provider: providerName }}
			/>
		) : (
			<FormattedMessage {...messages.connect_link_account_card} />
		),
		onClick: onAuthorize,
		testId: 'smart-action-connect-account',
	}) as CustomActionItem;

/**
 * V2 of the unauthorized third-party block card. `UnauthorisedView` renders it behind
 * the `platform_sl_3p_unauth_block_v2_exp` experiment. With an auth flow it shows the
 * benefit-led copy and Connect action. Without an auth flow it keeps the current card's
 * explanation and has no Connect action. For providers with auth scope overrides (appify) it keeps
 * the current card's explanation and product-integration link, with the Connect action. This view is presentational: it never evaluates exposure. The
 * Connect handler matches the current card and the title remains an ordinary link to the
 * original URL.
 */
const UnauthorisedViewV2 = ({
	testId = 'smart-block-unauthorized-view-v2',
	socialProof,
	launchConnectAuth,
	...props
}: UnauthorisedViewV2Props): JSX.Element => {
	const { cardState, onAuthorize, url, CompetitorPrompt } = props;
	const { fireEvent } = useAnalyticsEvents();
	const providerName = extractSmartLinkProvider(cardState.details)?.text;
	// Providers with auth scope overrides (appify) connect the account for all Atlassian products,
	// not only smart links, so the benefit copy and support link would be wrong for them. Like
	// cards with no auth flow, they keep the current card's explanation and its link.
	const isProductIntegrationSupported = hasAuthScopeOverrides(cardState.details);
	const hasV2Copy = rendersV2BenefitCopy(cardState.details, onAuthorize);
	const illustration = illustrations[getV2IllustrationName(getExtensionKey(cardState.details))];

	// Same Connect handler as the current card, so a host's `launchConnectAuth` (for example the
	// connect-auth prompt) applies to both arms of the experiment.
	const handleAuthorize = useConnectHandler(onAuthorize, launchConnectAuth);

	const handleLearnMoreClick = useCallback(() => {
		fireEvent('ui.button.clicked.learnMore', {});
	}, [fireEvent]);

	const actions = useMemo<ActionItem[]>(
		() => (onAuthorize ? [connectAction(handleAuthorize, providerName)] : []),
		[handleAuthorize, onAuthorize, providerName],
	);

	const { position } = titleBlockOptions;

	const title = (
		<Title hideTooltip={false} maxLines={1} text={getBetterTitle(url)} css={nativeStyles.title} />
	);

	return (
		<FlexibleCard
			appearance="block"
			onAuthorize={onAuthorize}
			origin="smartLinkCard"
			testId={testId}
			ui={FlexibleCardUiOptions}
			{...props}
		>
			<Block {...titleBlockOptions} testId={`${testId}-container`}>
				<Stack space="space.150" xcss={styles.content}>
					<Block>
						<LinkIcon position={position} size={SmartLinkSize.Medium} isTiledIcon={true} />
						{CompetitorPrompt && url ? (
							<Box xcss={styles.titleRow}>
								{title}
								<CompetitorPrompt sourceUrl={url} linkType="card" />
							</Box>
						) : (
							title
						)}
					</Block>
					{/* A span, not a heading: this is card copy, not a section of the host document, so it
						    must not add an entry to the heading outline of a page with several 3P links. */}
					{hasV2Copy ? (
						<Heading as="span" size="medium" testId={`${testId}-heading`}>
							<FormattedMessage {...messages.pre_auth_block_v2_heading} />
						</Heading>
					) : null}
					<Box xcss={styles.body} testId={`${testId}-benefit`}>
						<Text color="color.text.subtle">
							{hasV2Copy ? (
								<React.Fragment>
									{providerName ? (
										<FormattedMessage
											{...messages.pre_auth_block_v2_benefit}
											values={{ provider: providerName }}
										/>
									) : (
										<FormattedMessage {...messages.pre_auth_block_v2_benefit_no_provider} />
									)}{' '}
									{socialProof && providerName ? (
										<SocialProofSentence socialProof={socialProof} providerName={providerName} />
									) : (
										<Link
											href={CONTENT_URL_PRE_AUTH_DATA_SENT_AND_RECEIVED}
											target="_blank"
											testId={`${testId}-learn-more`}
											onClick={handleLearnMoreClick}
										>
											<FormattedMessage {...messages.pre_auth_block_v2_learn_more} />
										</Link>
									)}
								</React.Fragment>
							) : onAuthorize && isProductIntegrationSupported ? (
								<UnauthorisedViewContent
									providerName={providerName}
									isProductIntegrationSupported
									testId={testId}
								/>
							) : (
								// No auth flow: nothing to connect, so keep the current card's explanation.
								<FormattedMessage
									{...messages[
										providerName
											? 'unauthorised_account_description'
											: 'unauthorised_account_description_no_provider'
									]}
									values={{ context: providerName }}
								/>
							)}
						</Text>
					</Box>
					{actions.length > 0 ? <ActionGroup size={SmartLinkSize.Large} items={actions} /> : null}
				</Stack>
				<div css={[nativeStyles.illustrationSlot, responsiveWidthStyles]}>
					<img
						src={illustration}
						alt=""
						css={[nativeStyles.illustration, responsiveImageWidthStyles]}
						data-testid={`${testId}-illustration`}
					/>
				</div>
			</Block>
		</FlexibleCard>
	);
};

export default UnauthorisedViewV2;
