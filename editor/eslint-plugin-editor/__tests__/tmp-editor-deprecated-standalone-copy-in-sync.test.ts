/** @jest-environment node */
import fs from 'fs';
import os from 'os';
import path from 'path';

import { tsRuleTester } from './utils/_tester';

// eslint-disable-next-line import/no-commonjs
const rule = require('../rules/tmp-editor-deprecated-standalone-copy-in-sync');

const root = fs.mkdtempSync(
	path.join(os.tmpdir(), 'tmp-editor-deprecated-standalone-copy-in-sync-'),
);
const originalDir = path.join(root, 'packages/editor/editor-core/src');
const copyDir = path.join(root, 'packages/editor/tmp-editor-deprecated-standalone/src/legacy');

const original = `import { isFullPage } from '../utils/is-full-page';\n\nexport const value = isFullPage('full-page');\n`;
const edited = `import { isFullPage } from '../utils/is-full-page';\n\nexport const value = isFullPage('comment');\n`;
const shim = `/* Shim */\n// Points the copies at editor-core\nexport type { EditorProps } from '@atlaskit/editor-core/editor-props';\nexport { name, version } from '@atlaskit/editor-core/version-wrapper';\n`;

const write = (dir: string, file: string, content: string) => {
	fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
	fs.writeFileSync(path.join(dir, file), content);
};

// Pairs on disk used by the cases below.
write(originalDir, 'presets/in-sync.ts', original);
write(copyDir, 'presets/in-sync.ts', original);
write(originalDir, 'presets/drifted-copy.ts', original);
write(copyDir, 'presets/drifted-copy.ts', edited);
write(originalDir, 'presets/edited-original.ts', edited);
write(copyDir, 'presets/edited-original.ts', original);
write(originalDir, 'types/editor-props.ts', original);
write(copyDir, 'types/editor-props.ts', shim);

afterAll(() => {
	fs.rmSync(root, { recursive: true, force: true });
});

describe('tmp-editor-deprecated-standalone-copy-in-sync', () => {
	tsRuleTester.run('tmp-editor-deprecated-standalone-copy-in-sync', rule, {
		valid: [
			{
				// A copy identical to its original
				code: original,
				filename: path.join(copyDir, 'presets/in-sync.ts'),
			},
			{
				// An original identical to its copy
				code: original,
				filename: path.join(originalDir, 'presets/in-sync.ts'),
			},
			{
				// A shim that only re-exports from editor-core
				code: shim,
				filename: path.join(copyDir, 'types/editor-props.ts'),
			},
			{
				// An original whose counterpart is a shim
				code: original,
				filename: path.join(originalDir, 'types/editor-props.ts'),
			},
			{
				// An editor-core file that has no copy
				code: edited,
				filename: path.join(originalDir, 'presets/not-copied.ts'),
			},
			{
				// Files outside both roots are ignored
				code: edited,
				filename: path.join(
					root,
					'packages/editor/tmp-editor-deprecated-standalone/src/entry-points/editor.tsx',
				),
			},
		],
		invalid: [
			{
				// A copy that drifted from its original is fixed by copying the original over
				code: edited,
				filename: path.join(copyDir, 'presets/drifted-copy.ts'),
				errors: [{ messageId: 'copyOutOfSync' }],
				output: original,
			},
			{
				// An original that changed without its copy
				code: edited,
				filename: path.join(originalDir, 'presets/edited-original.ts'),
				errors: [{ messageId: 'originalOutOfSync' }],
			},
			{
				// A copy with no original
				code: original,
				filename: path.join(copyDir, 'presets/deleted.ts'),
				errors: [{ messageId: 'missingOriginal' }],
			},
			{
				// A shim may not re-export from anywhere but editor-core
				code: `export { value } from './presets/in-sync';\n`,
				filename: path.join(copyDir, 'presets/fake-shim.ts'),
				errors: [{ messageId: 'missingOriginal' }],
			},
		],
	});
});
