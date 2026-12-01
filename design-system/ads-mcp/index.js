#!/usr/bin/env node
/* eslint-disable */
if (__dirname.includes('node_modules')) {
	require('./dist/cjs/index.js');
} else {
	if (!require.extensions['.ts']) {
		// The catalog check reads TypeScript configuration on import.
		require('esbuild-register/dist/node').register();
	}
	const { needsCodegen } = require('../ai-tooling/codegen.cjs');
	if (needsCodegen('mcp')) {
		console.error(
			'ADS MCP catalogs are missing. Run `afm workspace @af/ads-ai-tooling codegen:mcp` from `platform/`, then reconnect.',
		);
		process.exitCode = 1;
	} else {
		require('./src/index.tsx');
	}
}
