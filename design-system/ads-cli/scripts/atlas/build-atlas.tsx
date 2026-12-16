import { build } from 'esbuild';

import { runScript } from './script-helpers';

runScript(() =>
	build({
		entryPoints: ['src/atlas-cli.tsx'],
		bundle: true,
		outfile: 'build/atlas/ads-cli.js',
		format: 'cjs',
		platform: 'node',
		target: 'node18',
		define: {
			__ADS_ATLAS_RELEASE_VERSION__: JSON.stringify(process.env.VERSION ?? ''),
		},
	}),
);
