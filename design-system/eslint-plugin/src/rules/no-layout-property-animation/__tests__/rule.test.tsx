import { typescriptEslintTester } from '@atlassian/eslint-utils/test-utils/rule-testers';

import rule from '../index';

const error = { messageId: 'noLayoutPropertyAnimation' };

// @ts-expect-error -- `rule` doesn't work with `typescriptEslintTester`
typescriptEslintTester.run('no-layout-property-animation', rule, {
	valid: [
		{
			name: 'transform is not a layout ident',
			code: `cssMap({ root: { transitionProperty: 'transform' } });`,
		},
		{
			name: 'opacity is not a layout ident',
			code: `css({ transitionProperty: 'opacity' });`,
		},
		{
			name: 'inset is not reported',
			code: `css({ transitionProperty: 'top' });`,
		},
		{
			name: 'border-color is not a layout ident',
			code: `css({ transitionProperty: 'border-color' });`,
		},
		{
			name: 'the border shorthand is not border-width',
			code: `css({ transitionProperty: 'border' });`,
		},
		{
			name: 'outline-width does not take up space',
			code: `css({ transitionProperty: 'outline-width' });`,
		},
		{
			name: 'a comma-separated longhand is not an exact ident',
			code: `css({ transitionProperty: 'height, opacity' });`,
		},
		{
			name: 'shorthand transition is left to expand-motion-shorthand',
			code: `styled.div({ transition: 'height 200ms linear' });`,
		},
		{
			name: 'a variable value is not an exact ident',
			code: `css({ transitionProperty: propertyList });`,
		},
	],
	invalid: [
		{
			name: 'height',
			code: `cssMap({ root: { transitionProperty: 'height' } });`,
			errors: [error],
		},
		{
			name: 'width on styled2',
			code: `styled2.div({ transitionProperty: 'width' });`,
			errors: [error],
		},
		{
			name: 'a margin longhand',
			code: `css({ 'transition-property': 'margin-block-start' });`,
			errors: [error],
		},
		{
			name: 'padding',
			code: `css({ transitionProperty: 'padding' });`,
			errors: [error],
		},
		{
			name: 'a padding longhand',
			code: `css({ transitionProperty: 'padding-inline-end' });`,
			errors: [error],
		},
		{
			name: 'border-width',
			code: `styled.div({ transitionProperty: 'border-width' });`,
			errors: [error],
		},
		{
			name: 'a border-width longhand',
			code: `css({ 'transition-property': 'border-block-start-width' });`,
			errors: [error],
		},
	],
});
