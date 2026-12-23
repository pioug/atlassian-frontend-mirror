import path from 'node:path';

import { runAtlasPluginRelease } from '@af/atlas-plugin-release';

const packageDir = path.resolve(__dirname, '../..');
const platformDir = path.resolve(packageDir, '../../..');

runAtlasPluginRelease({
	packageDir,
	build: {
		executable: 'afm',
		args: ['run', 'package:atlas'],
		env: { PKG_CACHE_PATH: process.env.PKG_CACHE_PATH ?? path.join(packageDir, 'build/pkg-cache') },
	},
	binaryPath: (variant) => `build/atlas/ads-${variant}${variant === 'windows-amd64' ? '.exe' : ''}`,
	smokeTests: { 'linux-amd64': ['search', 'avatar', '--type', 'component', '--limit', '1'] },
	validate: [
		{
			executable: 'afm',
			args: ['test', 'unit', 'packages/design-system/ads-cli/src/__tests__', '--run-in-band'],
			cwd: platformDir,
		},
		{
			executable: 'afm',
			args: ['ts', 'check', '--project', 'packages/design-system/ads-cli/tsconfig.app.json'],
			cwd: platformDir,
		},
	],
});
