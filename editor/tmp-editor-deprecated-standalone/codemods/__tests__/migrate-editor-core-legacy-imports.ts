import path from 'path';

import jscodeshift, { type API } from 'jscodeshift';

import transformer from '../0.2.0-migrate-editor-core-legacy-imports';

const api = { jscodeshift: jscodeshift.withParser('tsx') } as API;

const test = (input: string, output: string, name: string) =>
	it(name, () => {
		expect(transformer({ path: '/repo/jira/src/example.tsx', source: input }, api)).toBe(output);
	});

describe('migrate-editor-core-legacy-imports', () => {
	test(
		`
import Editor from '@atlaskit/editor-core/editor';
import type { EditorProps } from '@atlaskit/editor-core/editor';
import { createDefaultPreset } from '@atlaskit/editor-core/preset-default';
import { universalPreset } from '@atlaskit/editor-core/preset-universal';
import createUniversalPreset from '@atlaskit/editor-core/preset-universal/universal';
import useUniversalPreset from '@atlaskit/editor-core/preset-universal/useUniversalPreset';
`,
		`
import Editor from '@atlaskit/tmp-editor-deprecated-standalone/editor';
import type { EditorProps } from '@atlaskit/tmp-editor-deprecated-standalone/editor';
import { createDefaultPreset } from '@atlaskit/tmp-editor-deprecated-standalone/preset-default';
import { universalPreset } from '@atlaskit/tmp-editor-deprecated-standalone/preset-universal';
import createUniversalPreset from '@atlaskit/tmp-editor-deprecated-standalone/preset-universal/universal';
import useUniversalPreset from '@atlaskit/tmp-editor-deprecated-standalone/preset-universal/useUniversalPreset';
`,
		'moves every legacy entry point',
	);

	test(
		`
import { ComposableEditor } from '@atlaskit/editor-core/composable-editor';
import { usePreset } from '@atlaskit/editor-core/use-preset';
import { EditorContext } from '@atlaskit/editor-core/editor-context';
import { something } from '@atlaskit/editor-core/editor-something';
import other from '@atlaskit/editor-core/preset-universal/other';
`,
		`
import { ComposableEditor } from '@atlaskit/editor-core/composable-editor';
import { usePreset } from '@atlaskit/editor-core/use-preset';
import { EditorContext } from '@atlaskit/editor-core/editor-context';
import { something } from '@atlaskit/editor-core/editor-something';
import other from '@atlaskit/editor-core/preset-universal/other';
`,
		'leaves other entry points alone',
	);

	test(
		`
export { default } from '@atlaskit/editor-core/editor';
export type { EditorProps } from '@atlaskit/editor-core/editor';
export { createDefaultPreset } from '@atlaskit/editor-core/preset-default';
`,
		`
export { default } from '@atlaskit/tmp-editor-deprecated-standalone/editor';
export type { EditorProps } from '@atlaskit/tmp-editor-deprecated-standalone/editor';
export { createDefaultPreset } from '@atlaskit/tmp-editor-deprecated-standalone/preset-default';
`,
		'moves re-exports',
	);

	test(
		`
jest.mock('@atlaskit/editor-core/editor', () => ({
	...jest.requireActual('@atlaskit/editor-core/editor'),
	default: jest.fn(),
}));
const mocked = jest.requireMock('@atlaskit/editor-core/preset-default');
const required = require('@atlaskit/editor-core/preset-universal');
const resolved = require.resolve('@atlaskit/editor-core/editor');
`,
		`
jest.mock('@atlaskit/tmp-editor-deprecated-standalone/editor', () => ({
	...jest.requireActual('@atlaskit/tmp-editor-deprecated-standalone/editor'),
	default: jest.fn(),
}));
const mocked = jest.requireMock('@atlaskit/tmp-editor-deprecated-standalone/preset-default');
const required = require('@atlaskit/tmp-editor-deprecated-standalone/preset-universal');
const resolved = require.resolve('@atlaskit/tmp-editor-deprecated-standalone/editor');
`,
		'moves jest and require calls',
	);

	test(
		`
const Editor = lazy(() =>
	import(/* webpackChunkName: "editor" */ '@atlaskit/editor-core/editor'),
);
type EditorModule = typeof import('@atlaskit/editor-core/editor');
`,
		`
const Editor = lazy(() =>
	import(/* webpackChunkName: "editor" */ '@atlaskit/tmp-editor-deprecated-standalone/editor'),
);
type EditorModule = typeof import('@atlaskit/tmp-editor-deprecated-standalone/editor');
`,
		'moves dynamic imports and import types',
	);

	test(
		`
import Editor from "@atlaskit/editor-core/editor";
import   {   createDefaultPreset   }   from '@atlaskit/editor-core/preset-default'
const   untouched = {a:1}
`,
		`
import Editor from "@atlaskit/tmp-editor-deprecated-standalone/editor";
import   {   createDefaultPreset   }   from '@atlaskit/tmp-editor-deprecated-standalone/preset-default'
const   untouched = {a:1}
`,
		'keeps quotes and formatting',
	);

	test(
		`
import {
	type EditorActions,
	EditorContext,
} from '@atlaskit/editor-core/editor-context';
import {
	type EditorProps,
	default as Editor,
} from '@atlaskit/editor-core/editor';

const render = () => {
	const actual = jest.requireActual('@atlaskit/editor-core/editor');
	return actual;
};
`,
		`
import {
	type EditorActions,
	EditorContext,
} from '@atlaskit/editor-core/editor-context';
import {
	type EditorProps,
	default as Editor,
} from '@atlaskit/tmp-editor-deprecated-standalone/editor';

const render = () => {
	const actual = jest.requireActual('@atlaskit/tmp-editor-deprecated-standalone/editor');
	return actual;
};
`,
		'handles tab-indented code before a specifier',
	);

	test(
		`
// See '@atlaskit/editor-core/editor' for the original.
const docsLink = '@atlaskit/editor-core/editor';
const message = \`Import from @atlaskit/editor-core/editor\`;
track('@atlaskit/editor-core/editor');
`,
		`
// See '@atlaskit/editor-core/editor' for the original.
const docsLink = '@atlaskit/editor-core/editor';
const message = \`Import from @atlaskit/editor-core/editor\`;
track('@atlaskit/editor-core/editor');
`,
		'leaves comments and strings that are not module specifiers alone',
	);

	it.each([
		'/repo/platform/packages/editor/tmp-editor-deprecated-standalone/src/entry-points/editor.tsx',
		'/repo/platform/packages/editor/editor-core/examples/1-basic.tsx',
	])('leaves %s alone', (path) => {
		const source = "import Editor from '@atlaskit/editor-core/editor';\n";
		expect(transformer({ path, source }, api)).toBe(source);
	});

	it('leaves editor-core alone when run from a folder inside the repository', () => {
		const source = "import Editor from '@atlaskit/editor-core/editor';\n";
		const cwd = process.cwd();
		// The folder that holds this package and editor-core.
		process.chdir(path.join(__dirname, '../../..'));

		try {
			expect(transformer({ path: 'editor-core/examples/1-basic.tsx', source }, api)).toBe(source);
		} finally {
			process.chdir(cwd);
		}
	});
});
