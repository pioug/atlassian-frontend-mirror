import { snapshot } from '@af/visual-regression';

import {
	SocialProofBlockCardLoading,
	SocialProofBlockCardLowTier,
	SocialProofBlockCardNotLowTier,
} from '../../../examples/vr-block-card-social-proof.vr.ap';
import { BlockCardErrorView } from '../../../examples/vr-block-card/vr-block-card-error.vr.ap';
import { BlockCardForbiddenView } from '../../../examples/vr-block-card/vr-block-card-forbidden.vr.ap';
import {
	BlockCardLazyIcon1,
	BlockCardLazyIcon2,
	BlockCardLazyIcon3,
	BlockCardLazyIcon4,
	BlockCardLazyIcon5,
	BlockCardLazyIcon6,
	BlockCardLazyIconsFileType1,
	BlockCardLazyIconsFileType2,
	BlockCardLazyIconsFileType3,
	BlockCardLazyIconsFileType4,
} from '../../../examples/vr-block-card/vr-block-card-lazy-icons.vr.ap';
import { BlockCardNotFoundSiteAccessExists } from '../../../examples/vr-block-card/vr-block-card-not-found-site-access-exists.vr.ap';
import { BlockCardNotFoundView } from '../../../examples/vr-block-card/vr-block-card-not-found.vr.ap';
import { BlockCardAtlas } from '../../../examples/vr-block-card/vr-block-card-resolved-atlas.vr.ap';
import { BlockCardBitbucket } from '../../../examples/vr-block-card/vr-block-card-resolved-bitbucket.vr.ap';
import { BlockCardConfluence } from '../../../examples/vr-block-card/vr-block-card-resolved-confluence.vr.ap';
import { BlockCardEntities } from '../../../examples/vr-block-card/vr-block-card-resolved-entities.vr.ap';
import BlockCardResolvedIconVariations from '../../../examples/vr-block-card/vr-block-card-resolved-icon-variations.vr.ap';
import { BlockCardJira } from '../../../examples/vr-block-card/vr-block-card-resolved-jira.vr.ap';
import VRBlockCardResolvedRovoActionsGoogleDoc from '../../../examples/vr-block-card/vr-block-card-resolved-rovo-actions-google-doc.vr.ap';
import VRBlockCardResolvedRovoActions from '../../../examples/vr-block-card/vr-block-card-resolved-rovo-actions.vr.ap';
import { BlockCardTrello } from '../../../examples/vr-block-card/vr-block-card-resolved-trello-image-preview.vr.ap';
import { BlockCardUnauthorisedMultipleProviders } from '../../../examples/vr-block-card/vr-block-card-unauthorised-multiple-providers.vr.ap';
import { BlockCardUnauthorisedViewWithNoAuth } from '../../../examples/vr-block-card/vr-block-card-unauthorised-no-auth.vr.ap';
import {
	BlockCardUnauthorisedV2NoAuthFlowExperimentOff,
	BlockCardUnauthorisedV2NoAuthFlowExperimentOn,
	BlockCardUnauthorisedV2GoogleDriveWithoutSocialProof,
	BlockCardUnauthorisedV2GoogleDriveWithSocialProof,
	BlockCardUnauthorisedV2OneDriveWithoutSocialProof,
	BlockCardUnauthorisedV2OneDriveWithSocialProof,
	BlockCardUnauthorisedV2FigmaWithoutSocialProof,
	BlockCardUnauthorisedV2FigmaWithSocialProof,
	BlockCardUnauthorisedV2SlackWithoutSocialProof,
	BlockCardUnauthorisedV2SlackWithSocialProof,
	BlockCardUnauthorisedV2GeneralWithoutSocialProof,
	BlockCardUnauthorisedV2GeneralWithSocialProof,
	BlockCardUnauthorisedV2LongNameWithoutSocialProof,
	BlockCardUnauthorisedV2LongNameWithSocialProof,
	BlockCardUnauthorisedV2NarrowWithoutSocialProof,
	BlockCardUnauthorisedV2NarrowWithSocialProof,
	BlockCardUnauthorisedV2Appify,
	BlockCardUnauthorisedV2CompetitorPrompt,
	BlockCardUnauthorisedV2NarrowCompetitorPrompt,
} from '../../../examples/vr-block-card/vr-block-card-unauthorised-v2.vr.ap';
import { BlockCardUnauthorisedView } from '../../../examples/vr-block-card/vr-block-card-unauthorised.vr.ap';
import { VRBlockProfileCard } from '../../../examples/vr-block-card/vr-block-profile-card.vr.ap';
import { BlockCardForbiddenViews } from '../../../examples/vr-block-card/vr-flexible-block-card-variants-of-forbidden-views.vr.ap';
import FlexibleUiErroredTitleBlockCompetitorPrompt from '../../../examples/vr-flexible-card/vr-flexible-ui-errored-title-block-competitor-prompt.vr.ap';

// Unauthorised cards request social proof (TAP personalization) on mount. Mock it so the
// request doesn't hit the VR dummy gateway and fail the test on a 401 console error.
const personalizationMockRequests = [
	{
		urlPattern: /\/gateway\/api\/tap-delivery\/api\/v3\/personalization\/site\//u,
		body: JSON.stringify({ attributes: [] }),
		contentType: 'application/json',
	},
];

snapshot(BlockCardErrorView, {
	description: 'block card error view',
	waitForReactLazy: true,
});
snapshot(BlockCardForbiddenView, {
	waitForReactLazy: true,
});
snapshot(BlockCardNotFoundView, {
	description: 'block card not found view',
	waitForReactLazy: true,
});
snapshot(BlockCardNotFoundSiteAccessExists, {
	featureFlags: {},
	waitForReactLazy: true,
});
snapshot(BlockCardUnauthorisedView, {
	mockRequests: personalizationMockRequests,
	featureFlags: {},
	waitForReactLazy: true,
});
snapshot(BlockCardUnauthorisedMultipleProviders, {
	description: 'block card unauthorised multiple providers',
	mockRequests: personalizationMockRequests,
	featureFlags: {},
	waitForReactLazy: true,
});
snapshot(BlockCardUnauthorisedV2GoogleDriveWithoutSocialProof, {
	description: 'block card unauthorised V2 Google Drive without social proof',
	featureFlags: {},
});
snapshot(BlockCardUnauthorisedV2GoogleDriveWithSocialProof, {
	description: 'block card unauthorised V2 Google Drive with social proof',
	featureFlags: {},
});
snapshot(BlockCardUnauthorisedV2OneDriveWithoutSocialProof, {
	description: 'block card unauthorised V2 OneDrive without social proof',
	featureFlags: {},
});
snapshot(BlockCardUnauthorisedV2OneDriveWithSocialProof, {
	description: 'block card unauthorised V2 OneDrive with social proof',
	featureFlags: {},
});
snapshot(BlockCardUnauthorisedV2FigmaWithoutSocialProof, {
	description: 'block card unauthorised V2 Figma without social proof',
	featureFlags: {},
});
snapshot(BlockCardUnauthorisedV2FigmaWithSocialProof, {
	description: 'block card unauthorised V2 Figma with social proof',
	featureFlags: {},
});
snapshot(BlockCardUnauthorisedV2SlackWithoutSocialProof, {
	description: 'block card unauthorised V2 Slack without social proof',
	featureFlags: {},
});
snapshot(BlockCardUnauthorisedV2SlackWithSocialProof, {
	description: 'block card unauthorised V2 Slack with social proof',
	featureFlags: {},
});
snapshot(BlockCardUnauthorisedV2GeneralWithoutSocialProof, {
	description: 'block card unauthorised V2 general fallback (Dropbox) without social proof',
	featureFlags: {},
});
snapshot(BlockCardUnauthorisedV2GeneralWithSocialProof, {
	description: 'block card unauthorised V2 general fallback (Dropbox) with social proof',
	featureFlags: {},
});
snapshot(BlockCardUnauthorisedV2LongNameWithoutSocialProof, {
	description: 'block card unauthorised V2 long provider name without social proof',
	featureFlags: {},
});
snapshot(BlockCardUnauthorisedV2LongNameWithSocialProof, {
	description: 'block card unauthorised V2 long provider name with social proof',
	featureFlags: {},
});
snapshot(BlockCardUnauthorisedV2NarrowWithoutSocialProof, {
	description: 'block card unauthorised V2 narrow card (320px) without social proof',
	featureFlags: {},
});
snapshot(BlockCardUnauthorisedV2NarrowWithSocialProof, {
	description: 'block card unauthorised V2 narrow card (320px) with social proof',
	featureFlags: {},
});
// Appify providers show the V2 heading and benefit copy with their own account link and no social
// proof, even with social proof on.
snapshot(BlockCardUnauthorisedV2Appify, {
	description: 'block card unauthorised V2 appify provider',
	featureFlags: {},
});
snapshot(BlockCardUnauthorisedV2CompetitorPrompt, {
	description: 'block card unauthorised V2 with competitor prompt',
	featureFlags: {},
});

snapshot(BlockCardUnauthorisedV2NarrowCompetitorPrompt, {
	description: 'block card unauthorised V2 narrow card (320px) with competitor prompt',
	featureFlags: {},
});

snapshot(BlockCardUnauthorisedV2NoAuthFlowExperimentOn, {
	description: 'block card unauthorised V2 no auth flow experiment on',
	featureFlags: {},
});
snapshot(BlockCardUnauthorisedV2NoAuthFlowExperimentOff, {
	description: 'block card unauthorised V2 no auth flow experiment off',
	featureFlags: {},
});
snapshot(BlockCardUnauthorisedViewWithNoAuth, {
	mockRequests: personalizationMockRequests,
	featureFlags: {},
	waitForReactLazy: true,
});
snapshot(BlockCardJira, {
	featureFlags: {},
	waitForReactLazy: true,
});
snapshot(BlockCardConfluence, {
	featureFlags: {},
	waitForReactLazy: true,
});
snapshot(BlockCardTrello, {
	featureFlags: {},
	waitForReactLazy: true,
});
snapshot(BlockCardAtlas, {
	featureFlags: {},
	waitForReactLazy: true,
});

snapshot(BlockCardResolvedIconVariations, {
	description:
		'block card resolved icon variations (ResolvedClient iconTestUrls - flexible extractSmartLinkIcon path)',
	waitForReactLazy: true,
	ignoredErrors: [
		{
			pattern: /Failed to load resource/,
			ignoredBecause: 'Icon test fixtures use external image URLs; dev build may log load noise',
			jiraIssueId: 'TODO-1',
		},
	],
});
snapshot(BlockCardBitbucket, {
	waitForNetworkIdle: true,
	waitForReactLazy: true,
});
snapshot(BlockCardForbiddenViews, {
	waitForReactLazy: true,
});
snapshot(BlockCardLazyIcon1, {
	description: `block card with lazy load icons, slice 1`,
	waitForReactLazy: true,
});
snapshot(BlockCardLazyIcon2, {
	description: `block card with lazy load icons, slice 2`,
	waitForReactLazy: true,
});
snapshot(BlockCardLazyIcon3, {
	description: `block card with lazy load icons, slice 3`,
	waitForReactLazy: true,
});
snapshot(BlockCardLazyIcon4, {
	description: `block card with lazy load icons, slice 4`,
	waitForReactLazy: true,
});
snapshot(BlockCardLazyIcon5, {
	description: `block card with lazy load icons, slice 5`,
	waitForReactLazy: true,
});
snapshot(BlockCardLazyIcon6, {
	description: `block card with lazy load icons, slice 6`,
	mockRequests: personalizationMockRequests,
	featureFlags: {},
	waitForReactLazy: true,
});
snapshot(BlockCardLazyIconsFileType1, {
	description: `block card with lazy load icons per file format, slice 1`,
	waitForReactLazy: true,
});
snapshot(BlockCardLazyIconsFileType2, {
	description: `block card with lazy load icons per file format, slice 2`,
	waitForReactLazy: true,
});
snapshot(BlockCardLazyIconsFileType3, {
	description: `block card with lazy load icons per file format, slice 3`,
	waitForReactLazy: true,
});
snapshot(BlockCardLazyIconsFileType4, {
	description: `block card with lazy load icons per file format, slice 4`,
	waitForReactLazy: true,
});
snapshot(BlockCardEntities, {
	description: `block card with entity support`,
	waitForReactLazy: true,
});

snapshot(SocialProofBlockCardNotLowTier, {
	description: 'block card: social proof message not-low tier',
	waitForReactLazy: true,
});

snapshot(SocialProofBlockCardLowTier, {
	description: 'block card: social proof message low tier',
	waitForReactLazy: true,
});

snapshot(SocialProofBlockCardLoading, {
	description: 'block card: social proof cold cache',
	waitForReactLazy: true,
});

snapshot(VRBlockProfileCard, {
	waitForReactLazy: true,
});

snapshot(FlexibleUiErroredTitleBlockCompetitorPrompt, {
	description: 'block-card-errored-title-block-competitor-prompt',
});

snapshot(VRBlockCardResolvedRovoActions, {
	waitForReactLazy: true,
});

snapshot(VRBlockCardResolvedRovoActionsGoogleDoc, {
	description: 'block card Google Doc with Summarize Rovo action',
	waitForReactLazy: true,
});
