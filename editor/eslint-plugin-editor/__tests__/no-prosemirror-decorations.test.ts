/** @jest-environment node */
import { tsRuleTester } from './utils/_tester';

// eslint-disable-next-line import/no-commonjs
const rule = require('../rules/no-prosemirror-decorations');

describe('no-prosemirror-decorations', () => {
	tsRuleTester.run('no-prosemirror-decorations', rule, {
		valid: [
			{
				// Types and DecorationSet helpers are allowed
				code: `
					import { DecorationSet, type Decoration } from '@atlaskit/editor-prosemirror/view';
					const empty = DecorationSet.empty;
					const mapped = (set: DecorationSet, tr) => set.map(tr.mapping, tr.doc);
				`,
			},
			{
				// A different Decoration that is not from ProseMirror
				code: `
					import { Decoration } from './my-decoration';
					Decoration.widget(0, () => document.createElement('span'));
				`,
			},
			{
				// Unrelated method on the ProseMirror Decoration import
				code: `
					import { Decoration } from '@atlaskit/editor-prosemirror/view';
					const isDecoration = (value) => value instanceof Decoration;
				`,
			},
			{
				// File that never mentions decorations
				code: `const widget = { node: () => null }; widget.node();`,
			},
		],
		invalid: [
			{
				code: `
					import { Decoration } from '@atlaskit/editor-prosemirror/view';
					Decoration.widget(0, () => document.createElement('span'));
				`,
				errors: [{ messageId: 'noDecorations', data: { factory: 'widget' } }],
			},
			{
				code: `
					import { Decoration } from '@atlaskit/editor-prosemirror/view';
					Decoration.inline(0, 5, { class: 'highlight' });
					Decoration.node(0, 5, { class: 'selected' });
				`,
				errors: [
					{ messageId: 'noDecorations', data: { factory: 'inline' } },
					{ messageId: 'noDecorations', data: { factory: 'node' } },
				],
			},
			{
				// Aliased import
				code: `
					import { Decoration as PMDecoration } from '@atlaskit/editor-prosemirror/view';
					PMDecoration.inline(0, 5, {});
				`,
				errors: [{ messageId: 'noDecorations', data: { factory: 'inline' } }],
			},
			{
				// Namespace import
				code: `
					import * as view from '@atlaskit/editor-prosemirror/view';
					view.Decoration.widget(0, () => document.createElement('span'));
				`,
				errors: [{ messageId: 'noDecorations', data: { factory: 'widget' } }],
			},
			...['@atlaskit/editor-prosemirror/view', 'prosemirror-view'].map((source) => ({
				code: `
					import { Decoration } from '${source}';
					Decoration['node'](0, 5, {});
				`,
				errors: [{ messageId: 'noDecorations' as const, data: { factory: 'node' } }],
			})),
		],
	});
});
