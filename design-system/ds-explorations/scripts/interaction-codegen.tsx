import format from '@af/formatting/sync';
import tokens from '@atlaskit/tokens/atlassian-light';

import { capitalize } from './capitalize';
import { compose } from './compose';
import { isAccent } from './is-accent';
import { isHovered } from './is-hovered';
import { isPressed } from './is-pressed';
import { or } from './or';
import { pick } from './pick';

type Token = {
	token: string;
	fallback: string;
};

// NB: Fallback CSS variables can be deleted when tokens are no longer behind a feature flag
const colors = {
	text: {
		prefix: 'color.text.',
		cssProperty: 'color',
		filterFn: <T extends Token>(t: T): boolean => t.token.startsWith(colors.text.prefix),
	},
	background: {
		prefix: 'color.background.',
		cssProperty: 'backgroundColor',
		filterFn: <T extends Token>(t: T): boolean =>
			t.token.startsWith(colors.background.prefix) ||
			t.token.startsWith('elevation.surface') ||
			t.token.startsWith('color.blanket'),
	},
	border: {
		prefix: 'color.border.',
		cssProperty: 'borderColor',
		filterFn: <T extends Token>(t: T): boolean => t.token.startsWith(colors.border.prefix),
	},
} as const;

const dragAndDropRoles = new Set(['droptarget', 'dropindicator', 'draghandle']);

const activeTokens = tokens
	.filter((t) => t.attributes.state !== 'deleted' && t.attributes.state !== 'deprecated')
	// Drag-and-drop feedback has its own activation rules, not automatic :hover/:active states.
	// @ts-expect-error - TS2345: Indexed access may return undefined.
	.filter((t) => !dragAndDropRoles.has(t.path[2]))
	.map((t): Token => ({
		token: t.name,
		fallback: t.value as string,
	}))
	.filter(compose(pick('token'), or(isAccent, isPressed, isHovered)));

const pressedTokens = activeTokens.filter(compose(pick('token'), isPressed));
const hoveredTokens = activeTokens.filter(compose(pick('token'), isHovered));

export const createInteractionStylesFromTemplate = (colorProperty: keyof typeof colors): string => {
	if (!colors[colorProperty]) {
		throw new Error(`[codegen] Unknown option found "${colorProperty}"`);
	}

	const { prefix, cssProperty, filterFn } = colors[colorProperty];

	return format(
		`
type Interaction${capitalize(colorProperty)}Color = ${hoveredTokens
			.filter(filterFn)
			// @ts-ignore
			.map((t) => ({ ...t, token: t.token.replaceAll('.[default]', '') }))
			.map((t) => {
				// handle the default case eg color.border or color.text
				const propName = t.token.replace(prefix, '').replace('.hovered', '');
				return `'${propName}'`;
			})
			.join('|')};

const ${colorProperty}ActiveColorMap: Record<Interaction${capitalize(colorProperty)}Color, SerializedStyles> = {
  ${pressedTokens
		.filter(filterFn)
		// @ts-ignore
		.map((t) => ({ ...t, token: t.token.replaceAll('.[default]', '') }))
		.map((t) => {
			// handle the default case eg color.border or color.text
			const propName = t.token.replace(prefix, '').replace('.pressed', '');
			return `'${propName}': css({\n\t'&:active': { ${cssProperty}: token('${t.token}') }\n})`;
		})
		.join(',\n\t')}
};

const ${colorProperty}HoverColorMap: Record<Interaction${capitalize(colorProperty)}Color, SerializedStyles> = {
  ${hoveredTokens
		.filter(filterFn)
		// @ts-ignore
		.map((t) => ({ ...t, token: t.token.replaceAll('.[default]', '') }))
		.map((t) => {
			// handle the default case eg color.border or color.text
			const propName = t.token.replace(prefix, '').replace('.hovered', '');
			return `'${propName}': css({\n\t'&:hover': { ${cssProperty}: token('${t.token}') }\n})`;
		})
		.join(',\n\t')}
};`,
		'typescript',
	);
};
