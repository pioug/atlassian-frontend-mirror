import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';

import { getIconLoader as getLabIconLoader } from '@atlaskit/icon-lab/core-icon-loaders';
import labIconMetadata from '@atlaskit/icon-lab/metadata';
import { getIconLoader as getCoreIconLoader } from '@atlaskit/icon/core-icon-loaders';
import coreIconMetadata from '@atlaskit/icon/metadata-core';

import type { IconName, LabIconName } from '../../src/types';
import { getLoadableIcon } from '../../src/utils/get-loadable-icon';

// eslint-disable-next-line import/no-extraneous-dependencies, @typescript-eslint/no-require-imports -- CommonJS build script, tested directly.
const { assertUniqueNames } = require('../../build/generate-rll-registry.cjs');

const coreNames = Object.keys(coreIconMetadata).sort();
const labNames = Object.keys(labIconMetadata).sort();

const designSystemRoot = path.resolve(__dirname, '../../..');
const generatedCoreRegistry = path.resolve(
	__dirname,
	'../../src/utils/generated-core-loadable-icons.tsx',
);
const generatedLabRegistry = path.resolve(
	__dirname,
	'../../src/utils/generated-lab-loadable-icons.tsx',
);

// Distinct webpackChunkNames for one module make webpack emit duplicate chunks.
const getChunkNames = (file: string, packageName: string) =>
	[
		...fs
			.readFileSync(file, 'utf8')
			.matchAll(
				new RegExp(
					`webpackChunkName:\\s*"([^"]+)"\\s*\\*/\\s*'${packageName.replace('/', '\\/')}/core/([^']+)'`,
					'g',
				),
			),
	].map(([, chunkName, name]) => [name, chunkName]);

describe('generated icon registry', () => {
	it('is up to date with the source registries', () => {
		expect(() =>
			execFileSync(
				process.execPath,
				[path.resolve(__dirname, '../../build/generate-rll-registry.cjs'), '--check'],
				{ stdio: 'pipe' },
			),
		).not.toThrow();
	});

	it.each([
		[
			'@atlaskit/icon',
			'icon/src/entry-points/core-icon-loaders.tsx',
			coreNames,
			generatedCoreRegistry,
		],
		[
			'@atlaskit/icon-lab',
			'icon-lab/src/entry-points/core-icon-loaders.tsx',
			labNames,
			generatedLabRegistry,
		],
	])('uses the same chunk name per icon as %s', (packageName, source, names, generated) => {
		const sourceChunks = getChunkNames(path.join(designSystemRoot, source), packageName);

		expect(sourceChunks.map(([name]) => name)).toEqual(names);
		expect(getChunkNames(generated, packageName)).toEqual(sourceChunks);
	});

	it('keeps each set in its own module', () => {
		// `LoadableCoreIcon` imports the core module only, so it must not reach Icon Lab.
		expect(fs.readFileSync(generatedCoreRegistry, 'utf8')).not.toContain('@atlaskit/icon-lab');
		expect(fs.readFileSync(generatedLabRegistry, 'utf8')).not.toContain("'@atlaskit/icon/");
	});

	it('has no icon names in both @atlaskit/icon and @atlaskit/icon-lab', () => {
		expect(coreNames.filter((name) => labNames.includes(name))).toEqual([]);
	});

	it('fails to generate when a name exists in more than one package', () => {
		expect(() =>
			assertUniqueNames([
				{ packageName: '@atlaskit/icon', names: ['add', 'shared'] },
				{ packageName: '@atlaskit/icon-lab', names: ['shared', 'lab-only'] },
			]),
		).toThrow('Icon name "shared" exists in both @atlaskit/icon and @atlaskit/icon-lab');
		expect(() =>
			assertUniqueNames([
				{ packageName: '@atlaskit/icon', names: ['add'] },
				{ packageName: '@atlaskit/icon-lab', names: ['lab-only'] },
			]),
		).not.toThrow();
	});

	it('has a loader and an RLL component for every icon, including deprecated ones', () => {
		// @ts-expect-error FUN-1770: preserve the existing indexed-access behavior.
		expect(coreIconMetadata.close.status).toBe('deprecated');
		for (const name of coreNames) {
			expect(getCoreIconLoader(name)).toEqual(expect.any(Function));
			expect(getLoadableIcon(name, 'core')).toEqual(expect.any(Function));
		}
		for (const name of labNames) {
			expect(getLabIconLoader(name)).toEqual(expect.any(Function));
			expect(getLoadableIcon(name, 'lab')).toEqual(expect.any(Function));
		}
	});

	it('resolves names only in the requested set', () => {
		const [coreName] = coreNames;
		const [labName] = labNames;

		// @ts-expect-error FUN-1770: preserve the existing indexed-access behavior.
		expect(getLoadableIcon(coreName, 'both')).toBe(getLoadableIcon(coreName, 'core'));
		// @ts-expect-error FUN-1770: preserve the existing indexed-access behavior.
		expect(getLoadableIcon(coreName, 'lab')).toBeNull();
		// @ts-expect-error FUN-1770: preserve the existing indexed-access behavior.
		expect(getLoadableIcon(labName, 'both')).toBe(getLoadableIcon(labName, 'lab'));
		// @ts-expect-error FUN-1770: preserve the existing indexed-access behavior.
		expect(getLoadableIcon(labName, 'core')).toBeNull();
	});

	it('types IconName by set', () => {
		const core: IconName<'core'> = 'close';
		const lab: IconName<'lab'> = 'ai-bot';
		const both: IconName = 'ai-bot';
		// @ts-expect-error -- `ai-bot` is an icon-lab icon, not a core icon.
		const labAsCore: IconName<'core'> = 'ai-bot';
		// @ts-expect-error -- `add` is a core icon, not an icon-lab icon.
		const coreAsLab: LabIconName = 'add';

		expect([core, lab, both, labAsCore, coreAsLab]).toHaveLength(5);
	});

	it.each(['constructor', 'toString', 'hasOwnProperty', '__proto__'])(
		'treats inherited object keys as unsupported names: %s',
		(name) => {
			expect(getCoreIconLoader(name)).toBeNull();
			expect(getLabIconLoader(name)).toBeNull();
			expect(getLoadableIcon(name, 'both')).toBeNull();
		},
	);
});
