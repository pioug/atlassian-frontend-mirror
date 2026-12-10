import path from 'path';

import fs from 'fs-extra';

import format from '@af/formatting/sync';
import { createSignedArtifact } from '@atlassian/codegen/signed-artifact';

import { logoDocsSchema } from '../../src/logo-docs-schema';
import { type Assets } from '../utils';

const codegenCommand = 'yarn workspace @atlaskit/logo generate:components';
const utilityIconNames = new Set(['custom-link', 'more-atlassian-apps']);

const getComponentName = (name: string, variant: 'icon' | 'logo'): string =>
	`${name
		.split('-')
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join('')}${variant === 'icon' ? 'Icon' : 'Logo'}`;

const getAppIconNames = (assets: Assets): string[] => {
	const appNames = new Set(
		logoDocsSchema.filter(({ category }) => category === 'app').map(({ name }) => name),
	);

	return Object.entries(assets)
		.filter(([name, asset]) => asset.icon && !utilityIconNames.has(name) && appNames.has(name))
		.map(([name]) => name)
		.sort((a, b) => a.localeCompare(b));
};

const getNameList = (names: string[]): string =>
	names.map((name) => `\t${JSON.stringify(name)},`).join('\n');

const getImporterMap = (names: string[]): string =>
	names
		.map(
			(name) =>
				`${JSON.stringify(name)}: () => import(/* webpackChunkName: "@atlassian/atlaskit-logo--${name}-icon" */ ${JSON.stringify(`../artifacts/logo-components/${name}/icon`)}).then((module) => module.${getComponentName(name, 'icon')}),`,
		)
		.join('\n');

export default function generateDynamicRegistry(root: string, assets: Assets): void {
	const appIconNames = getAppIconNames(assets);

	if (!appIconNames.length) {
		throw new Error('Lazy logo registries require at least one app icon export');
	}

	const writeRegistry = (
		fileName: string,
		typeName: string,
		exportName: string,
		names: string[],
	): void => {
		const source = `import type React from 'react';

import type { LogoProps } from '../types';

export type LogoImporter = () => Promise<React.ComponentType<LogoProps>>;

export const iconNames = [
${getNameList(names)}
] as const;

export type ${typeName} = (typeof iconNames)[number];

const ${exportName}: Readonly<Record<string, LogoImporter>> = {
${getImporterMap(names)}
};

export function getIconLoader(name: string): LogoImporter | null {
	return Object.prototype.hasOwnProperty.call(${exportName}, name)
		? ${exportName}[name]
		: null;
}
`;

		const outputPath = path.resolve(root, 'src', 'entry-points', fileName);
		fs.ensureFileSync(outputPath);
		fs.writeFileSync(outputPath, createSignedArtifact(format(source, 'tsx'), codegenCommand));
	};

	writeRegistry('app-icon-loaders.tsx', 'AtlassianAppIconName', 'appIconLoaders', appIconNames);
}
