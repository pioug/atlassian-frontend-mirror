import path from 'path';

import fs from 'fs-extra';
import pkgDir from 'pkg-dir';

import { buildNew as buildIconsNew } from '@af/icon-build-process/build';
import { createDeprecatedIconDocs } from '@af/icon-build-process/create-deprecated-icon-docs';
import { createIconDocsNew } from '@af/icon-build-process/create-icon-docs';
import { createIconLoaders } from '@af/icon-build-process/create-icon-loaders';
import { createIconNames } from '@af/icon-build-process/create-icon-names';
import { createVRTest } from '@af/icon-build-process/create-vr-test';
import type { NewIconBuildConfig } from '@af/icon-build-process/types';

import coreIconMetadata from '../icons_raw/metadata-core';
import { recommendedSmallIcons } from '../src/recommended-small';
import synonyms from '../utils/synonyms';

async function main() {
	const root = pkgDir.sync();

	if (!root) {
		throw new Error('Root directory was not found');
	}

	/**
	 * The updated icon build process for the new icons under `@atlaskit/icon/core/*`
	 */
	const configCore: NewIconBuildConfig = {
		srcDir: path.resolve(root, 'icons_raw/core'),
		processedDir: path.resolve(root, 'svgs/core'),
		destDir: path.resolve(root, 'core'),
		maxWidth: 24,
		maxHeight: 24,
		glob: '**/*.svg',
		packageName: '@atlaskit/icon',
		baseIconEntryPoint: '@atlaskit/icon/components/icon-new',
		metadata: coreIconMetadata,
	};

	await buildIconsNew(configCore).then((icons) => {
		const iconDocs = createIconDocsNew(
			icons,
			'@atlaskit/icon',
			synonyms,
			['icon'],
			coreIconMetadata,
			recommendedSmallIcons,
		);

		fs.outputFile(path.resolve(root, 'src/metadata-core.tsx'), iconDocs);

		const deprecatedDocs = createDeprecatedIconDocs(icons, '@atlaskit/icon', coreIconMetadata);

		fs.outputFile(path.resolve(root, 'src/deprecated-core.tsx'), deprecatedDocs);

		const iconLoaders = createIconLoaders(icons, '@atlaskit/icon', coreIconMetadata);

		fs.outputFile(path.resolve(root, 'src/entry-points/core-icon-loaders.tsx'), iconLoaders);

		const iconNames = createIconNames(icons, coreIconMetadata);

		fs.outputFile(path.resolve(root, 'src/entry-points/core-icon-names.tsx'), iconNames);
	});
	// Generate VR tests
	const [vrExampleCore, vrTestCore] = createVRTest(coreIconMetadata, '../../../../..', 50);
	fs.outputFile(
		path.resolve(root, 'src/components/__tests__/vr-tests/examples/all-core-icons.tsx'),
		vrExampleCore,
	);
	fs.outputFile(
		path.resolve(root, 'src/components/__tests__/vr-tests/all-core-icons.test.vr.tsx'),
		vrTestCore,
	);
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
