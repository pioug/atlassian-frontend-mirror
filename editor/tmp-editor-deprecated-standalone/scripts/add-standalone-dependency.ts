/* eslint-disable no-console */
/**
 * How imports of the legacy `Editor` and its presets move from `@atlaskit/editor-core` to
 * `@atlaskit/tmp-editor-deprecated-standalone`. The step numbers are used in the comments in both
 * files.
 *
 * The codemod, `codemods/0.2.0-migrate-editor-core-legacy-imports.ts`, runs on each file:
 *
 *  1. Skip the file if it does not mention `@atlaskit/editor-core`, or if it belongs to this
 *     package or to `@atlaskit/editor-core`.
 *  2. Parse the file and collect every module specifier.
 *  3. Keep the lines that hold a moved specifier. With none, the file is unchanged.
 *  4. Replace the quoted path on those lines.
 *
 * This script then runs once on the same folder:
 *
 *  5. Find the source files that import the standalone package.
 *  6. Group them by package, which is the nearest `package.json` above each file.
 *  7. Decide where the dependency goes in each package:
 *     a. The package already declares the standalone package: nothing to do.
 *     b. It declares `@atlaskit/editor-core` in `dependencies` or `devDependencies`: use the same
 *        section.
 *     c. It peer-depends on `@atlaskit/editor-core`, or does not declare it: go to step 9.
 *  8. Add the dependency with `afm deps add`, which picks the version range and updates the
 *     lockfiles.
 *     a. It succeeds: the package is migrated.
 *     b. It fails: put the package's `package.json` back and go to step 9.
 *  9. Point the package's imports back at `@atlaskit/editor-core`. The package is not migrated,
 *     and is never left importing a package it does not declare.
 * 10. If a dependency was added, update each product's workspace list and validate the
 *     dependency ranges. A failure here is reported and does not stop step 11.
 * 11. List the packages that were not migrated. Exit with an error if there are any, or if
 *     step 10 failed.
 *
 * A person then finishes the run:
 *
 * 12. Run the formatter on the changed files.
 * 13. Migrate the packages from step 11 by hand, and search for moved paths that are left.
 */
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';

import { MOVED_ENTRY_POINTS } from '../codemods/0.2.0-migrate-editor-core-legacy-imports';

const STANDALONE_PACKAGE = '@atlaskit/tmp-editor-deprecated-standalone';
const EDITOR_CORE_PACKAGE = '@atlaskit/editor-core';
const SOURCE_FILE = /\.(?:[cm]?[jt]s|[jt]sx)$/u;
/** A moved entry point of the standalone package, in quotes. Longer entry points come first. */
const QUOTED_STANDALONE_SPECIFIER = new RegExp(
	`(['"])${STANDALONE_PACKAGE}/(${[...MOVED_ENTRY_POINTS].sort((a, b) => b.length - a.length).join('|')})\\1`,
	'gu',
);

type Manifest = {
	dependencies?: Record<string, string>;
	devDependencies?: Record<string, string>;
	name?: string;
	peerDependencies?: Record<string, string>;
};

export type Placement = 'declared' | 'dependencies' | 'devDependencies' | 'manual';

/**
 * Step 7: where the standalone package belongs in a manifest. A file that imports it imported
 * `@atlaskit/editor-core` before the codemod ran, so it goes wherever the package already declares
 * `@atlaskit/editor-core`. Anything else needs a person to decide.
 */
export const placementFor = (manifest: Manifest): Placement => {
	const { dependencies = {}, devDependencies = {}, peerDependencies = {} } = manifest;
	if (
		STANDALONE_PACKAGE in dependencies ||
		STANDALONE_PACKAGE in devDependencies ||
		STANDALONE_PACKAGE in peerDependencies
	) {
		return 'declared';
	}
	if (EDITOR_CORE_PACKAGE in peerDependencies) {
		return 'manual';
	}
	if (EDITOR_CORE_PACKAGE in dependencies) {
		return 'dependencies';
	}
	if (EDITOR_CORE_PACKAGE in devDependencies) {
		return 'devDependencies';
	}
	return 'manual';
};

/** Step 9: undoes the import codemod. Points the moved entry points back at `@atlaskit/editor-core`. */
export const restoreImports = (source: string): string =>
	source.replace(
		QUOTED_STANDALONE_SPECIFIER,
		(_match, quote: string, entryPoint: string) =>
			`${quote}${EDITOR_CORE_PACKAGE}/${entryPoint}${quote}`,
	);

const findManifest = (file: string, repoRoot: string): string | undefined => {
	let folder = path.dirname(file);
	while (folder.startsWith(repoRoot)) {
		const manifest = path.join(folder, 'package.json');
		if (fs.existsSync(manifest)) {
			return manifest;
		}
		folder = path.dirname(folder);
	}
	return undefined;
};

/**
 * Runs steps 5 to 11, which are listed at the top of this file. Run it after the import codemod,
 * from the repository root:
 *
 *   node --require tsx/cjs <this file> <folder> [--dry-run]
 *
 * With `--dry-run` it reports what it would do and changes nothing.
 */
const main = (): void => {
	const args = process.argv.slice(2);
	const dryRun = args.includes('--dry-run');
	const [folder] = args.filter((arg) => !arg.startsWith('--'));
	if (!folder) {
		throw new Error('Pass the folder to check, for example jira/src');
	}

	const repoRoot = execFileSync('git', ['rev-parse', '--show-toplevel'], {
		encoding: 'utf8',
	}).trim();
	const ownFolder = path.join(__dirname, '..') + path.sep;

	// Step 5: find the source files that import the standalone package. `git grep` exits with 1
	// when nothing matches.
	let matches = '';
	try {
		matches = execFileSync(
			'git',
			['grep', '-l', '--untracked', '-F', `${STANDALONE_PACKAGE}/`, '--', path.resolve(folder)],
			{ cwd: repoRoot, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
		);
	} catch (error) {
		if ((error as { status?: number }).status !== 1) {
			throw error;
		}
	}

	// Step 6: group the files by package.
	const matchedFiles = matches.split('\n');
	const manifests = new Map<string, string[]>();
	for (const relativeFile of matchedFiles) {
		const file = path.join(repoRoot, relativeFile);
		if (!SOURCE_FILE.test(relativeFile) || file.startsWith(ownFolder)) {
			continue;
		}
		const manifest = findManifest(file, repoRoot);
		if (manifest) {
			manifests.set(manifest, [...(manifests.get(manifest) ?? []), file]);
		}
	}

	// Step 9: point a package's imports back and record it as not migrated.
	const notMigrated: string[] = [];
	const leaveOnEditorCore = (relativeManifest: string, files: string[], reason: string) => {
		notMigrated.push(`${relativeManifest} (${reason})`);
		if (!dryRun) {
			files.forEach((file) =>
				fs.writeFileSync(file, restoreImports(fs.readFileSync(file, 'utf8'))),
			);
		}
	};

	let added = 0;
	for (const [manifestPath, files] of [...manifests].sort(([a], [b]) => a.localeCompare(b))) {
		const manifestSource = fs.readFileSync(manifestPath, 'utf8');
		const manifest: Manifest = JSON.parse(manifestSource);
		// Step 7: decide where the dependency goes.
		const placement = placementFor(manifest);
		const relativeManifest = path.relative(repoRoot, manifestPath);
		if (placement === 'declared') {
			// Step 7a.
			continue;
		}
		if (placement === 'manual' || !manifest.name) {
			// Step 7c.
			leaveOnEditorCore(
				relativeManifest,
				files,
				`peer-depends on ${EDITOR_CORE_PACKAGE} or does not declare it`,
			);
			continue;
		}

		// Step 7b, then step 8: add the dependency.
		console.log(`${dryRun ? 'Would add' : 'Adding'} to ${placement}: ${relativeManifest}`);
		if (dryRun) {
			added += 1;
			continue;
		}
		try {
			// `afm` works on the product that holds the current folder, which is the first folder under
			// the repository root.
			const product = relativeManifest.slice(0, relativeManifest.indexOf(path.sep));
			execFileSync(
				path.join(repoRoot, 'bin', 'afm'),
				[
					'deps',
					'add',
					STANDALONE_PACKAGE,
					'--workspace',
					manifest.name,
					...(placement === 'devDependencies' ? ['--dev'] : []),
				],
				{ cwd: path.join(repoRoot, product), stdio: ['ignore', 'ignore', 'inherit'] },
			);
			// Step 8a.
			added += 1;
		} catch {
			// Step 8b. The command may have changed the manifest before it failed.
			fs.writeFileSync(manifestPath, manifestSource);
			leaveOnEditorCore(relativeManifest, files, '`afm deps add` failed, see the error above');
		}
	}

	console.log(`\n${dryRun ? 'Would add' : 'Added'} the dependency in ${added} package(s).`);
	if (added > 0 && !dryRun) {
		const afm = (...afmArgs: string[]) =>
			execFileSync(path.join(repoRoot, 'bin', 'afm'), afmArgs, {
				cwd: path.join(repoRoot, 'platform'),
				stdio: 'inherit',
			});
		// Step 10. A product has to list every platform package it uses, directly or through another
		// package.
		try {
			afm('workspace', '@af/product-platform-sync', 'regenerate-external-workspaces-in-products');
			afm('deps', 'validate');
		} catch {
			// Carry on to step 11, so the packages that were pointed back are still listed.
			console.log('\nUpdating the workspace lists or validating failed, see the error above.');
			process.exitCode = 1;
		}
	}
	// Step 11.
	if (notMigrated.length > 0) {
		console.log(
			`\n${dryRun ? 'Would leave' : 'Left'} these ${notMigrated.length} package(s) on ` +
				`${EDITOR_CORE_PACKAGE}. Their imports ${dryRun ? 'would be' : 'were'} pointed back, so ` +
				`they are not migrated:`,
		);
		notMigrated.forEach((line) => console.log(`  ${line}`));
		process.exitCode = 1;
	}
};

if (require.main === module) {
	main();
}
