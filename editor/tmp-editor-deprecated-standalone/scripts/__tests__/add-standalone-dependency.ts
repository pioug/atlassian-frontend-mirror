import jscodeshift, { type API } from 'jscodeshift';

import transformer from '../../codemods/0.2.0-migrate-editor-core-legacy-imports';
import { placementFor, restoreImports } from '../add-standalone-dependency';

const STANDALONE = '@atlaskit/tmp-editor-deprecated-standalone';
const EDITOR_CORE = '@atlaskit/editor-core';

describe('placementFor', () => {
	it('follows a runtime dependency on editor-core', () => {
		expect(placementFor({ dependencies: { [EDITOR_CORE]: 'workspace:^' } })).toBe('dependencies');
	});

	it('follows a dev dependency on editor-core', () => {
		expect(placementFor({ devDependencies: { [EDITOR_CORE]: 'workspace:^' } })).toBe(
			'devDependencies',
		);
	});

	it('prefers the runtime dependency when editor-core is declared twice', () => {
		expect(
			placementFor({
				dependencies: { [EDITOR_CORE]: 'workspace:^' },
				devDependencies: { [EDITOR_CORE]: 'workspace:^' },
			}),
		).toBe('dependencies');
	});

	it('leaves a package that already declares the standalone package', () => {
		expect(
			placementFor({
				dependencies: { [EDITOR_CORE]: 'workspace:^' },
				devDependencies: { [STANDALONE]: 'workspace:^' },
			}),
		).toBe('declared');
	});

	it('asks for a manual change when editor-core is a peer dependency', () => {
		expect(
			placementFor({
				devDependencies: { [EDITOR_CORE]: 'workspace:^' },
				peerDependencies: { [EDITOR_CORE]: 'workspace:^' },
			}),
		).toBe('manual');
	});

	it('asks for a manual change when editor-core is not declared', () => {
		expect(placementFor({ dependencies: {} })).toBe('manual');
	});
});

describe('restoreImports', () => {
	const original = `
import Editor from '@atlaskit/editor-core/editor';
import { ComposableEditor } from '@atlaskit/editor-core/composable-editor';
import { useUniversalPreset } from "@atlaskit/editor-core/preset-universal";
import createUniversalPreset from '@atlaskit/editor-core/preset-universal/universal';

jest.mock('@atlaskit/editor-core/preset-default');
const lazy = () => import('@atlaskit/editor-core/preset-universal/useUniversalPreset');
`;

	it('undoes the import codemod', () => {
		const api = { jscodeshift: jscodeshift.withParser('tsx') } as API;
		const migrated = transformer({ path: '/repo/jira/src/example.tsx', source: original }, api);

		expect(migrated).not.toBe(original);
		expect(restoreImports(migrated)).toBe(original);
	});

	it('leaves a file without the standalone package alone', () => {
		expect(restoreImports(original)).toBe(original);
	});
});
