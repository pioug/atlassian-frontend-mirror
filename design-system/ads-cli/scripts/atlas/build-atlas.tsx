import { build } from 'esbuild';

void build({
	entryPoints: ['scripts/atlas/atlas-cli.tsx'],
	bundle: true,
	outfile: 'build/atlas/ads-cli.js',
	format: 'cjs',
	platform: 'node',
	target: 'node18',
	define: {
		__ADS_ATLAS_RELEASE_VERSION__: JSON.stringify(process.env.VERSION ?? ''),
	},
}).catch((error: unknown) => {
	process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
	process.exitCode = 1;
});
