#!/usr/bin/env node
/* oxlint-disable eslint-core-js/global-require -- Existing file-level ESLint disable uses original core rule IDs; Oxlint JS plugins report namespaced IDs. */
/* eslint-disable import/no-dynamic-require */
// Used only for internal repo usage.
// Ignored via go/ees005
const fs = require('fs');
// Ignored via go/ees005
const path = require('path');

const project = path.join(__dirname, '../tsconfig.json');
const dev = fs.existsSync(project);

if (dev) {
	require('ts-node').register({ project });
}

require(path.join('..', dev ? 'src/cli' : 'dist/cjs/cli'));
