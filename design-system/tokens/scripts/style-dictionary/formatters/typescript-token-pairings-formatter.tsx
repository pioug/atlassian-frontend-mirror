import type { Format, TransformedToken } from 'style-dictionary';

import format from '@af/formatting/sync';

import { getAlpha } from '../../../src/utils/get-alpha';
import { getTokenId } from '../../../src/utils/get-token-id';
import sortTokens from '../sort-tokens';

type ContrastTokenMetadata = {
	name: string;
	value: any;
	type: string;
	role: string;
	emphasis: string;
};

const isInteractiveOverlay = (token: ContrastTokenMetadata) =>
	['elevation.surface.overlay.pressed', 'elevation.surface.overlay.hovered'].includes(token.name);

// Manual overrides of auto-detection
const includePairings: [string, string][] = [
	['color.border.dropindicator', 'color.background.droptarget'],
	['color.border.dropindicator', 'color.background.droptarget.hovered'],
];

const excludePairings: [string, string][] = [];

/**
 * Classify whether a pair of tokens are a valid pairing that needs to meet some WCAG contrast requirement
 * Does not discriminate between 3:1 or 4.5:1 pairings currently
 *
 * @param foreground Foreground token for comparison
 * @param background Background token for comparison
 * @returns boolean representing whether the token is a valid pairing or not
 */
function classifyTokenPair(
	foregroundToken: ContrastTokenMetadata,
	backgroundToken: ContrastTokenMetadata,
) {
	const isIncludedPairing = !!includePairings.find((value) => {
		return value[0] === foregroundToken.name && value[1] === backgroundToken.name;
	});

	if (isIncludedPairing) {
		return true;
	}

	// Filled drag handles pair with inverse icons, not regular text or links.
	if (
		backgroundToken.name === 'color.background.draghandle' ||
		backgroundToken.name.startsWith('color.background.draghandle.')
	) {
		return foregroundToken.name === 'color.icon.inverse';
	}

	// Code backgrounds have a dedicated composition model. They must not be inferred as
	// generic UI backgrounds and paired with every text, link, icon, and border token.
	// Add intentional code pairings through includePairings when that model is defined.
	if (backgroundToken.name.startsWith('color.background.code.')) {
		return false;
	}

	// Special case: background.brand.subtlest should be paired with text.brand
	if (
		foregroundToken.name === 'color.text.brand' &&
		backgroundToken.name === 'color.background.brand.subtlest'
	) {
		return true;
	}

	// Other backgrounds (brand, accent.blue, etc...) are matched with foregrounds that have the same modifier
	const hasMatchingRole = !!(
		foregroundToken.role === backgroundToken.role ||
		// include 'items with no modifiers'
		foregroundToken.role === 'default' ||
		!foregroundToken.role
	);

	// Other backgrounds (brand, accent.blue, etc...) are matched with foregrounds that have the same modifier
	const hasStandardBackground =
		backgroundToken.type === 'background' &&
		(!['bold', 'bolder', 'boldest', 'subtle', 'inverse'].includes(backgroundToken.emphasis) ||
			(['subtle', 'inverse'].includes(backgroundToken.emphasis) &&
				['neutral', 'default'].includes(backgroundToken.role)));

	const hasStandardForeground =
		['text', 'icon', 'border', 'link', 'chart'].includes(foregroundToken.type) &&
		foregroundToken.emphasis !== 'inverse';

	const isStandardHasMatchingModifier = !!(
		hasStandardBackground &&
		hasStandardForeground &&
		hasMatchingRole &&
		// Special case for subtlest text
		!(
			(foregroundToken.name === 'color.text.subtlest' ||
				foregroundToken.name === 'color.icon.subtlest') &&
			['subtler'].includes(backgroundToken.emphasis)
		)
	);

	// Bold backgrounds are matched with inverse foregrounds, ignoring warnings
	const isBoldPair = !!(
		backgroundToken.type === 'background' &&
		['bold', 'bolder', 'boldest'].includes(backgroundToken.emphasis) &&
		['text', 'icon', 'border'].includes(foregroundToken.type) &&
		foregroundToken.emphasis === 'inverse' &&
		hasMatchingRole &&
		// Exclude warning
		backgroundToken.role !== 'warning' &&
		foregroundToken.role !== 'warning'
	);

	// Warnings need to be matched with inverse warnings
	const isBoldWarningPair = !!(
		backgroundToken.type === 'background' &&
		backgroundToken.role === 'warning' &&
		backgroundToken.emphasis === 'bold' &&
		['text', 'icon', 'border'].includes(foregroundToken.type) &&
		foregroundToken.role === 'warning' &&
		foregroundToken.emphasis === 'inverse'
	);

	// Subtle backgrounds are matched with bold foregrounds
	const isSubtlePair = !!(
		backgroundToken.type === 'background' &&
		backgroundToken.emphasis === 'subtle' &&
		hasMatchingRole &&
		backgroundToken.role !== 'neutral' &&
		['text', 'icon'].includes(foregroundToken.type) &&
		foregroundToken.emphasis === 'bolder'
	);

	// All non-background elements, icons, text, except inverse, should work on surfaces
	const isSurfacePair = !!(
		backgroundToken.type === 'surface' &&
		!isInteractiveOverlay(backgroundToken) &&
		hasStandardForeground
	);

	// Only basic text/icons go on hovered/pressed overlay surfaces (as they're just for buttons)
	const isInteractiveOverlaySurfacePair = !!(
		isInteractiveOverlay(backgroundToken) &&
		['icon', 'text'].includes(foregroundToken.type) &&
		foregroundToken.emphasis === 'default' &&
		foregroundToken.role === 'default'
	);

	// Subtle and bold backgrounds should work on surfaces
	const surfaceBackgroundPair = !!(
		backgroundToken.type === 'surface' &&
		!isInteractiveOverlay(backgroundToken) &&
		foregroundToken.type === 'background' &&
		['bold', 'bolder', 'boldest'].includes(foregroundToken.emphasis)
	);

	// Chart pairs should only include raised and default background token surfaces
	const isInvalidChartPair = !!(
		foregroundToken.type === 'chart' &&
		backgroundToken.type === 'surface' &&
		backgroundToken.role !== 'raised' &&
		backgroundToken.role !== 'default'
	);

	// Bold backgrounds need contrast against subtle backgrounds
	const backgroundBackgroundPair = !!(
		backgroundToken.type === 'background' &&
		foregroundToken.type === 'background' &&
		foregroundToken.role === backgroundToken.role &&
		['bold', 'bolder', 'boldest'].includes(foregroundToken.emphasis) &&
		!['bold', 'bolder', 'boldest', 'subtle'].includes(backgroundToken.emphasis)
	);

	// Focus rings on coloured fills (LDR-004). The ring sits on the fill, so it is matched across
	// roles: .inverse on darker fills (bold and bolder), .bold on lighter fills (subtle and subtler).
	// Warning bold is left out: neither token meets 3:1 on it in both light and dark. The lighter
	// warning fills (subtle and subtler) stay in, because .bold passes on them.
	const isFocusRingOnFillPair = !!(
		backgroundToken.type === 'background' &&
		!(backgroundToken.role === 'warning' && backgroundToken.emphasis === 'bold') &&
		((foregroundToken.name === 'color.border.focused.inverse' &&
			['bold', 'bolder', 'boldest'].includes(backgroundToken.emphasis)) ||
			(foregroundToken.name === 'color.border.focused.bold' &&
				['subtle', 'subtler'].includes(backgroundToken.emphasis) &&
				backgroundToken.role !== 'neutral'))
	);

	if (
		backgroundToken.type === 'background' &&
		foregroundToken.type === 'background' &&
		!backgroundBackgroundPair
	) {
		return;
	}

	// skip default border
	const isDefaultBorder = foregroundToken.name === 'color.border';

	// skip disabled tokens
	const isDisabledPair =
		backgroundToken.name.includes('disabled') || foregroundToken.name.includes('disabled');

	const isTransparent =
		typeof backgroundToken.value === 'string' &&
		typeof foregroundToken.value === 'string' &&
		(getAlpha(backgroundToken?.value) < 1 || getAlpha(foregroundToken?.value) < 1);

	const isExcludedPairing = !!excludePairings.find((value) => {
		return value[0] === foregroundToken.name && value[1] === backgroundToken.name;
	});

	return (
		isIncludedPairing ||
		(!isExcludedPairing &&
			!isDisabledPair &&
			!isDefaultBorder &&
			!isTransparent &&
			!isInvalidChartPair &&
			(isBoldPair ||
				isBoldWarningPair ||
				isSubtlePair ||
				isStandardHasMatchingModifier ||
				surfaceBackgroundPair ||
				backgroundBackgroundPair ||
				isSurfacePair ||
				isInteractiveOverlaySurfacePair ||
				isFocusRingOnFillPair))
	);
}

export const typescriptTokenPairingsFormatter: Format['formatter'] = ({ dictionary }) => {
	const groupedTokens: { [key: string]: typeof dictionary.allTokens } = {};

	const sortedAllTokens = sortTokens(dictionary.allTokens);

	// Filter out inactive non-color tokens
	['text', 'link', 'icon', 'border', 'chart', 'background', 'surface'].forEach((type) => {
		groupedTokens[type] = sortedAllTokens.filter(
			(token) =>
				token &&
				token.attributes?.group !== 'palette' &&
				token.attributes?.state === 'active' &&
				token.path[1] === type,
		);
	});

	const groupPairings = [
		['text', 'background'],
		['link', 'background'],
		['icon', 'background'],
		['border', 'background'],
		['background', 'background'],
		['background', 'surface'],
		['text', 'surface'],
		['link', 'surface'],
		['icon', 'surface'],
		['border', 'surface'],
		['chart', 'surface'],
	];

	// Create all pairings of the above types of tokens
	const pairingsToCheck: { [index: string]: TransformedToken[] } = {};
	// Iterate over each pairing of token types
	groupPairings.forEach((pairing) => {
		// Iterate over the first type of token
		// @ts-expect-error - FUN-1770 TS2538/TS7006: noUncheckedIndexedAccess diagnostics
		groupedTokens[pairing[0]].forEach((foreground) => {
			// @ts-expect-error - FUN-1770 TS2538/TS7006: noUncheckedIndexedAccess diagnostics
			groupedTokens[pairing[1]].forEach((background) => {
				pairingsToCheck[`${getTokenId(foreground.name)}-${getTokenId(background.name)}`] = [
					foreground,
					background,
				];
			});
		});
	});

	// Add included pairings
	includePairings.forEach((pair) => {
		// Skip if the pairing already exists
		if (pairingsToCheck[`${pair[0]}-${pair[1]}`]) {
			return;
		}
		const foreground = sortedAllTokens.find((token) => getTokenId(token.name) === pair[0]);
		const background = sortedAllTokens.find((token) => getTokenId(token.name) === pair[1]);
		if (foreground && background) {
			pairingsToCheck[`${pair[0]}-${pair[1]}`] = [foreground, background];
		}
	});

	// Remove excluded pairings
	excludePairings.forEach((pair) => {
		// Skip if the pairing already exists
		if (pairingsToCheck[`${pair[0]}-${pair[1]}`]) {
			delete pairingsToCheck[`${pair[0]}-${pair[1]}`];
		}
	});

	const recommendedPairs: {
		foreground: string;
		background: string;
		desiredContrast: number;
		layeredTokens?: string[];
	}[] = [];

	// Iterate over each pairing and determine if it is recommended
	Object.values(pairingsToCheck).forEach(([foreground, background]) => {
		const [foregroundMetadata, backgroundMetadata] = [foreground, background].map((token) => {
			/**
			 * This logic is a bit of a hack, required because we don't really store
			 * metadata about a token's role, emphasis etc (even in raw format).
			 * We have to make some educated guesses based on the token's path.
			 */
			const validInteractions = ['hovered', 'pressed', 'visited'];
			const validEmphasis = [
				'subtlest',
				'subtler',
				'subtle',
				'bold',
				'bolder',
				'inverse',
				'[default]',
			];
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics
			var role = token.path[2] !== 'accent' ? token.path[2] : token.path[3];
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics
			var emphasis = token.path[2] !== 'accent' ? token.path[3] : token.path[4];
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics
			if (validEmphasis.includes(role)) {
				// role skipped
				role = 'default';
				// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics
				emphasis = token.path[2];
			}
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics
			if (validInteractions.includes(role)) {
				// role and emphasis skipped
				role = 'default';
				emphasis = 'default';
			}
			if (!emphasis || emphasis === '[default]' || validInteractions.includes(emphasis)) {
				emphasis = 'default';
			}
			return {
				// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics
				name: getTokenId(token.name || ''),
				// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics
				value: token.value,
				// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics
				type: token.path[1],
				role,
				emphasis,
			};
		});

		// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics
		const possiblePair = classifyTokenPair(foregroundMetadata, backgroundMetadata);

		// Determine if any transparent tokens are layered in between the pairing
		const layeredTokens: string[] = [];
		if (
			// @ts-expect-error - This condition will always return true since this function is always defined. Did you mean to call it instead?
			// This error was introduced after upgrading to TypeScript 5
			(backgroundMetadata.type === 'surface' && isInteractiveOverlay) ||
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics
			(backgroundMetadata.type === 'background' &&
				// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics
				['default', 'subtlest'].includes(backgroundMetadata.emphasis))
		) {
			layeredTokens.push('color.background.neutral.subtle', 'color.background.neutral');
		}

		if (
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics
			backgroundMetadata.type === 'background' &&
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics
			['bold', 'bolder', 'boldest'].includes(backgroundMetadata.emphasis)
		) {
			layeredTokens.push('color.background.inverse.subtle');
		}

		// Determine if the pairing passes the required contrast threshold
		// TODO this check is very broad - some text contrasts don't need 4.5:1
		// @ts-expect-error - FUN-1770 TS18048/TS2345: noUncheckedIndexedAccess diagnostics
		const needsTextContrast = possiblePair && ['text', 'link'].includes(foregroundMetadata.type);

		if (possiblePair) {
			// Chart color tokens need a different contrast. 2.4 ratio is required for charts
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics
			const isForegroundChartType = foregroundMetadata.type === 'chart';
			const desiredContrast = needsTextContrast ? 4.5 : isForegroundChartType ? 2.4 : 3;
			recommendedPairs.push({
				// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics
				foreground: getTokenId(foregroundMetadata.name),
				// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics
				background: getTokenId(backgroundMetadata.name),
				desiredContrast,
				...(layeredTokens.length > 0 && { layeredTokens }),
			});
		}
	});

	// Generate list of pairs
	return format(
		`export const generatedPairs: {
		foreground: string;
		background: string;
		desiredContrast: number;
		layeredTokens?: string[];
	}[] = ${JSON.stringify(recommendedPairs)};
export default generatedPairs`,
		'typescript',
	);
};
