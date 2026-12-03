import { typescriptEslintTester } from '@atlassian/eslint-utils/test-utils/rule-testers';

import rule from '../index';

const requireReducedMotion = { messageId: 'requireReducedMotion' };
const preserveNonSpatialMotion = { messageId: 'preserveNonSpatialMotion' };

const reduce = (declaration: string) =>
	`'@media (prefers-reduced-motion: reduce)': { ${declaration} }`;

const noPreference = (declaration: string) =>
	`'@media (prefers-reduced-motion: no-preference)': { ${declaration} }`;

// @ts-expect-error -- `rule` doesn't work with `typescriptEslintTester`
typescriptEslintTester.run('require-reduced-motion', rule, {
	valid: [
		{
			name: 'opacity is not movement',
			code: `cssMap({ root: { transitionProperty: 'opacity' } });`,
		},
		{
			name: 'color is not movement',
			code: `cssMap({ root: { transitionProperty: 'color' } });`,
		},
		{
			name: 'background-color is not movement',
			code: `cssMap({ root: { transitionProperty: 'background-color' } });`,
		},
		{
			name: 'border, text-decoration, fill, stroke, and box-shadow are not movement',
			code: `
				cssMap({
					border: { transitionProperty: 'border-color' },
					decoration: { transitionProperty: 'text-decoration' },
					decorationColor: { transitionProperty: 'text-decoration-color' },
					fill: { transitionProperty: 'fill' },
					stroke: { transitionProperty: 'stroke' },
					shadow: { transitionProperty: 'box-shadow' },
				});
			`,
		},
		{
			name: 'a non-spatial list needs no reduced-motion query',
			code: `css({ transitionProperty: 'background-color, border-color' });`,
		},
		{
			name: 'the same object removes a transform transition',
			code: `
				cssMap({
					root: {
						transitionProperty: 'transform',
						${reduce("transitionProperty: 'none'")},
					},
				});
			`,
		},
		{
			name: 'a reduced-motion query matches with different spacing and casing',
			code: `
				cssMap({
					tight: {
						transitionProperty: 'transform',
						'@media (prefers-reduced-motion:reduce)': { transitionProperty: 'none' },
					},
					spaced: {
						transitionProperty: 'height',
						'@media  (prefers-reduced-motion:  reduce)': { transition: 'none' },
					},
					cased: {
						transitionProperty: 'top',
						'@media (Prefers-Reduced-Motion: Reduce)': { transitionProperty: 'none' },
					},
					inside: {
						'@media (prefers-reduced-motion:no-preference)': { transitionProperty: 'transform' },
						'@media (prefers-reduced-motion:reduce)': { transition: 'none' },
					},
				});
			`,
		},
		{
			name: 'all can keep its non-spatial properties',
			code: `
				css({
					transitionProperty: 'all',
					${reduce(
						"transitionProperty: 'color, background-color, opacity, border-color, text-decoration, text-decoration-color, fill, stroke, box-shadow'",
					)},
				});
			`,
		},
		{
			name: 'transition none removes a transform transition',
			code: `css({ transitionProperty: 'transform', ${reduce("transition: 'none'")} });`,
		},
		{
			name: 'scale, translate, rotate, inset, and padding can be removed',
			code: `
				cssMap({
					scale: { transitionProperty: 'scale', ${reduce("transition: 'none'")} },
					translate: { transitionProperty: 'translate', ${reduce("transition: 'none'")} },
					rotate: { transitionProperty: 'rotate', ${reduce("transition: 'none'")} },
					inset: { transitionProperty: 'inset', ${reduce("transition: 'none'")} },
					insetBlockStart: {
						transitionProperty: 'inset-block-start',
						${reduce("transition: 'none'")},
					},
					padding: { transitionProperty: 'padding', ${reduce("transition: 'none'")} },
					paddingTop: { transitionProperty: 'padding-top', ${reduce("transition: 'none'")} },
					paddingInline: {
						transitionProperty: 'padding-inline',
						${reduce("transition: 'none'")},
					},
				});
			`,
		},
		{
			name: 'a purely spatial list can be removed',
			code: `
				css({
					transitionProperty: 'transform, width',
					${reduce("transition: 'none'")},
				});
			`,
		},
		{
			name: 'the reduced-motion query on the same nested selector counts',
			code: `
				cssMap({
					root: {
						'&:hover': {
							transitionProperty: 'transform',
							${reduce("transitionProperty: 'none'")},
						},
					},
				});
			`,
		},
		{
			name: 'a mixed list keeps its non-spatial property',
			code: `
				css({
					transitionProperty: 'height, opacity',
					${reduce("transitionProperty: 'opacity'")},
				});
			`,
		},
		{
			name: 'property order does not change which portion is spatial',
			code: `
				css({
					transitionProperty: 'opacity, transform',
					${reduce("transitionProperty: 'opacity'")},
				});
			`,
		},
		{
			name: 'non-spatial motion tokens need no reduced-motion query',
			code: `
				cssMap({
					button: { transition: token('motion.button.hovered') },
					listitem: { transition: token('motion.listitem.hovered') },
					selection: { transition: token('motion.input.selection') },
					input: { transition: token('motion.input') },
					tab: { transition: token('motion.tab') },
					blanket: { animation: token('motion.blanket.enter') },
				});
			`,
		},
		{
			name: 'a transform motion token can be removed',
			code: `
				css({
					transition: token('motion.avatar.hovered'),
					${reduce("transition: 'none'")},
				});
			`,
		},
		{
			name: 'a transform motion token can be limited to no-preference',
			code: `css({ ${noPreference("transition: token('motion.avatar.hovered')")} });`,
		},
		{
			name: 'a scale animation token can be removed',
			code: `
				css({
					animation: token('motion.modal.enter'),
					${reduce("animation: 'none'")},
				});
			`,
		},
		{
			name: 'a scale animation token can be limited to no-preference',
			code: `css({ ${noPreference("animation: token('motion.modal.enter')")} });`,
		},
		{
			name: 'avatar enter keeps a fade when the scale is removed',
			code: `
				css({
					animation: token('motion.avatar.enter'),
					${reduce("animation: token('motion.blanket.enter')")},
				});
			`,
		},
		{
			name: 'popup movement keeps a fade when the slide is limited to no-preference',
			code: `
				css({
					animation: token('motion.blanket.enter'),
					${noPreference("animation: token('motion.popup.enter.top')")},
				});
			`,
		},
		{
			name: 'a mixed transition token keeps color and opacity',
			code: `
				css({
					transition: token('motion.input.toggle'),
					${reduce("transitionProperty: 'background-color, color, opacity'")},
				});
			`,
		},
		{
			name: 'a local scale animation can be removed',
			code: `
				const bounce = keyframes({
					from: { transform: 'scale(1)' },
					'50%': { transform: 'scale(1.08)' },
					to: { transform: 'scale(1)' },
				});
				css({
					animationName: bounce,
					${reduce("animationName: 'none'")},
				});
			`,
		},
		{
			name: 'a local opacity animation needs no reduced-motion query',
			code: `
				const fade = keyframes({
					from: { opacity: 0 },
					to: { opacity: 1 },
				});
				css({ animationName: fade });
			`,
		},
		{
			name: 'a local slide and fade keeps the fade',
			code: `
				const fade = keyframes({
					from: { opacity: 0 },
					to: { opacity: 1 },
				});
				const enter = keyframes({
					from: { opacity: 0, transform: 'translateY(8px)' },
					to: { opacity: 1, transform: 'translateY(0px)' },
				});
				css({
					animationName: enter,
					${reduce('animationName: fade')},
				});
			`,
		},
		{
			name: 'an unresolved animation name is not guessed',
			code: `css({ animationName: 'custom-bounce', animation: 'motion.popup.enter.top' });`,
		},
		{
			name: 'a duration token is not a transition',
			code: `css({ transitionDuration: token('motion.duration.short') });`,
		},
		{
			name: 'shorthand transition is left to expand-motion-shorthand',
			code: `css({ transition: 'height 200ms linear' });`,
		},
		{
			name: 'an unused keyframes call is not a transition',
			code: `keyframes({ from: { width: '0px' }, to: { width: '100px' } });`,
		},
	],
	invalid: [
		{
			name: 'transform without a reduced-motion query',
			code: `cssMap({ root: { transitionProperty: 'transform' } });`,
			errors: [requireReducedMotion],
		},
		{
			name: 'height without a reduced-motion query',
			code: `styled.div({ transitionProperty: 'height' });`,
			errors: [requireReducedMotion],
		},
		{
			name: 'a quoted transition-property key',
			code: `css({ 'transition-property': 'margin' });`,
			errors: [requireReducedMotion],
		},
		{
			name: 'a query on hover does not cover the parent',
			code: `
				cssMap({
					root: {
						transitionProperty: 'transform',
						'&:hover': {
							${reduce("transitionProperty: 'none'")},
						},
					},
				});
			`,
			errors: [requireReducedMotion],
		},
		{
			name: 'a parent query does not cover a nested selector',
			code: `
				cssMap({
					root: {
						${reduce("transitionProperty: 'none'")},
						'&:hover': {
							transitionProperty: 'transform',
						},
					},
				});
			`,
			errors: [requireReducedMotion],
		},
		{
			name: 'a query that does not remove the spatial transition does not count',
			code: `
				css({
					transitionProperty: 'transform',
					${reduce('opacity: 0')},
				});
			`,
			errors: [requireReducedMotion],
		},
		{
			name: 'spatial motion inside the reduced-motion query is not an alternative',
			code: `
				cssMap({
					root: {
						${reduce("transitionProperty: 'transform'")},
					},
				});
			`,
			errors: [requireReducedMotion],
		},
		{
			name: 'a sibling query does not cover another style',
			code: `
				cssMap({
					reduced: {
						${reduce("transitionProperty: 'none'")},
					},
					moving: {
						transitionProperty: 'transform',
					},
				});
			`,
			errors: [requireReducedMotion],
		},
		{
			name: 'scale, translate, rotate, inset, and padding are spatial',
			code: `
				cssMap({
					scale: { transitionProperty: 'scale' },
					translate: { transitionProperty: 'translate' },
					rotate: { transitionProperty: 'rotate' },
					inset: { transitionProperty: 'inset' },
					insetBlockStart: { transitionProperty: 'inset-block-start' },
					padding: { transitionProperty: 'padding' },
					paddingTop: { transitionProperty: 'padding-top' },
					paddingInline: { transitionProperty: 'padding-inline' },
				});
			`,
			errors: [
				requireReducedMotion,
				requireReducedMotion,
				requireReducedMotion,
				requireReducedMotion,
				requireReducedMotion,
				requireReducedMotion,
				requireReducedMotion,
				requireReducedMotion,
			],
		},
		{
			name: 'a quoted scale transition-property is spatial',
			code: `css({ 'transition-property': 'scale' });`,
			errors: [requireReducedMotion],
		},
		{
			name: 'a comma-separated list still has a spatial portion',
			code: `css({ transitionProperty: 'height, opacity' });`,
			errors: [requireReducedMotion],
		},
		{
			name: 'none removes the opacity portion of a mixed list',
			code: `
				css({
					transitionProperty: 'height, opacity',
					${reduce("transition: 'none'")},
				});
			`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'keeping only the spatial portion removes opacity',
			code: `
				css({
					transitionProperty: 'opacity, transform',
					${reduce("transitionProperty: 'transform'")},
				});
			`,
			errors: [requireReducedMotion, preserveNonSpatialMotion],
		},
		{
			name: 'none removes a non-spatial list',
			code: `
				css({
					transitionProperty: 'background-color, border-color',
					${reduce("transition: 'none'")},
				});
			`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'transition none removes an opacity transition',
			code: `css({ transitionProperty: 'opacity', ${reduce("transition: 'none'")} });`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'transitionProperty none removes an opacity transition',
			code: `css({ transitionProperty: 'opacity', ${reduce("transitionProperty: 'none'")} });`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'transition none removes a color transition',
			code: `css({ transitionProperty: 'color', ${reduce("transition: 'none'")} });`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'transition none removes a background-color transition',
			code: `css({ transitionProperty: 'background-color', ${reduce("transition: 'none'")} });`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'transition none removes a border-color transition',
			code: `css({ transitionProperty: 'border-color', ${reduce("transition: 'none'")} });`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'transition none removes a text-decoration transition',
			code: `css({ transitionProperty: 'text-decoration', ${reduce("transition: 'none'")} });`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'transition none removes a text-decoration-color transition',
			code: `
				css({
					transitionProperty: 'text-decoration-color',
					${reduce("transition: 'none'")},
				});
			`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'transition none removes a fill transition',
			code: `css({ transitionProperty: 'fill', ${reduce("transition: 'none'")} });`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'transition none removes a stroke transition',
			code: `css({ transitionProperty: 'stroke', ${reduce("transition: 'none'")} });`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'transition none removes a box-shadow transition',
			code: `css({ transitionProperty: 'box-shadow', ${reduce("transition: 'none'")} });`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'transition none removes button hover motion',
			code: `
				css({
					transition: token('motion.button.hovered'),
					${reduce("transition: 'none'")},
				});
			`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'a token fallback does not hide button hover motion',
			code: `
				css({
					transition: token('motion.button.hovered', 'background-color 150ms, border-color 150ms'),
					${reduce("transition: 'none'")},
				});
			`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'a static template token is still button hover motion',
			code: `
				css({
					transition: token(\`motion.button.hovered\`),
					${reduce("transition: 'none'")},
				});
			`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'transition none removes list item motion',
			code: `
				css({
					transition: token('motion.listitem.hovered'),
					${reduce("transition: 'none'")},
				});
			`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'transition none removes selection motion',
			code: `
				css({
					transition: token('motion.input.selection'),
					${reduce("transition: 'none'")},
				});
			`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'transition none removes input motion',
			code: `
				css({
					transition: token('motion.input'),
					${reduce("transition: 'none'")},
				});
			`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'transition none removes tab motion',
			code: `
				css({
					transition: token('motion.tab'),
					${reduce("transition: 'none'")},
				});
			`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'button hover gated on no-preference removes the transition',
			code: `css({ ${noPreference("transition: token('motion.button.hovered')")} });`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'animation none removes a fade',
			code: `
				css({
					animation: token('motion.blanket.enter'),
					${reduce("animation: 'none'")},
				});
			`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'avatar hover transform needs a reduced-motion alternative',
			code: `css({ transition: token('motion.avatar.hovered') });`,
			errors: [requireReducedMotion],
		},
		{
			name: 'avatar enter needs a reduced-motion alternative for its scale',
			code: `css({ animation: token('motion.avatar.enter') });`,
			errors: [requireReducedMotion],
		},
		{
			name: 'animation none removes the fade from avatar enter',
			code: `
				css({
					animation: token('motion.avatar.enter'),
					${reduce("animation: 'none'")},
				});
			`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'popup enter needs a reduced-motion alternative for its movement',
			code: `css({ animation: token('motion.popup.enter.top') });`,
			errors: [requireReducedMotion],
		},
		{
			name: 'animation none removes the fade from popup enter',
			code: `
				css({
					animation: token('motion.popup.enter.top'),
					${reduce("animation: 'none'")},
				});
			`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'popup enter gated on no-preference also drops its fade',
			code: `css({ ${noPreference("animation: token('motion.popup.enter.top')")} });`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'modal enter needs a reduced-motion alternative for its scale',
			code: `css({ animation: token('motion.modal.enter') });`,
			errors: [requireReducedMotion],
		},
		{
			name: 'toggle motion needs a reduced-motion alternative for its transform',
			code: `css({ transition: token('motion.input.toggle') });`,
			errors: [requireReducedMotion],
		},
		{
			name: 'transition none removes the color and opacity from toggle motion',
			code: `
				css({
					transition: token('motion.input.toggle'),
					${reduce("transition: 'none'")},
				});
			`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'a camelCase keyframe property is spatial',
			code: `
				const grow = keyframes({
					from: { maxHeight: 0 },
					to: { maxHeight: '100px' },
				});
				css({ animationName: grow });
			`,
			errors: [requireReducedMotion],
		},
		{
			name: 'all needs a reduced-motion alternative',
			code: `css({ transitionProperty: 'all' });`,
			errors: [requireReducedMotion],
		},
		{
			name: 'transition none removes the non-spatial part of all',
			code: `
				css({
					transitionProperty: 'all',
					${reduce("transition: 'none'")},
				});
			`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'a local scale animation needs a reduced-motion alternative',
			code: `
				const bounce = keyframes({
					from: { transform: 'scale(1)' },
					'50%': { transform: 'scale(1.08)' },
					to: { transform: 'scale(1)' },
				});
				css({ animationName: bounce });
			`,
			errors: [requireReducedMotion],
		},
		{
			name: 'a local slide animation needs a reduced-motion alternative',
			code: `
				const slide = keyframes({
					from: { transform: 'translateY(8px)' },
					to: { transform: 'translateY(0px)' },
				});
				css({ animationName: slide });
			`,
			errors: [requireReducedMotion],
		},
		{
			name: 'animation none removes a local opacity animation',
			code: `
				const fade = keyframes({
					from: { opacity: 0 },
					to: { opacity: 1 },
				});
				css({
					animationName: fade,
					${reduce("animation: 'none'")},
				});
			`,
			errors: [preserveNonSpatialMotion],
		},
		{
			name: 'a local slide and fade needs a reduced-motion alternative',
			code: `
				const enter = keyframes({
					from: { opacity: 0, transform: 'translateY(8px)' },
					to: { opacity: 1, transform: 'translateY(0px)' },
				});
				css({ animationName: enter });
			`,
			errors: [requireReducedMotion],
		},
		{
			name: 'animation none removes the fade from a local slide and fade',
			code: `
				const enter = keyframes({
					from: { opacity: 0, transform: 'translateY(8px)' },
					to: { opacity: 1, transform: 'translateY(0px)' },
				});
				css({
					animationName: enter,
					${reduce("animationName: 'none'")},
				});
			`,
			errors: [preserveNonSpatialMotion],
		},
	],
});
