import path from 'path';

import type { API, FileInfo } from 'jscodeshift';

const FROM_PACKAGE = '@atlaskit/editor-core';
const TO_PACKAGE = '@atlaskit/tmp-editor-deprecated-standalone';

/**
 * The legacy entry points that moved. Every other `@atlaskit/editor-core` entry point, and the
 * package root, stays where it is.
 */
export const MOVED_ENTRY_POINTS: string[] = [
	'editor',
	'preset-default',
	'preset-universal',
	'preset-universal/universal',
	'preset-universal/useUniversalPreset',
];

const RENAMES = new Map(
	MOVED_ENTRY_POINTS.map((entryPoint) => [
		`${FROM_PACKAGE}/${entryPoint}`,
		`${TO_PACKAGE}/${entryPoint}`,
	]),
);

/**
 * Packages that keep importing from `@atlaskit/editor-core`: this package wraps the originals, and
 * `@atlaskit/editor-core` can't depend on this package.
 */
const SKIPPED_PACKAGE_PATHS = [
	'packages/editor/tmp-editor-deprecated-standalone/',
	'packages/editor/editor-core/',
];

/** A moved specifier in quotes. None of the specifiers contain regular expression characters. */
const QUOTED_SPECIFIER = new RegExp(`(['"])(${[...RENAMES.keys()].join('|')})\\1`, 'gu');

const rename = (_match: string, quote: string, specifier: string): string =>
	`${quote}${RENAMES.get(specifier)}${quote}`;

/** The object names whose calls take a module specifier first, e.g. `jest.mock('x')`. */
const MODULE_CALL_OBJECTS = new Set(['jest', 'require']);

type AstNode = {
	type: string;
	value?: unknown;
	loc?: { start: { line: number } } | null;
	name?: string;
	object?: AstNode;
	literal?: AstNode;
};

const isModuleCall = (node: unknown): boolean => {
	const callee = node as AstNode;
	if (callee.type === 'Import') {
		return true;
	}
	if (callee.type === 'Identifier') {
		return callee.name === 'require';
	}
	return (
		callee.type === 'MemberExpression' &&
		callee.object?.type === 'Identifier' &&
		MODULE_CALL_OBJECTS.has(callee.object.name ?? '')
	);
};

/**
 * Points imports of the legacy `Editor`, the default preset and the universal preset at
 * `@atlaskit/tmp-editor-deprecated-standalone`, which has the same entry points and exports.
 *
 * It rewrites module specifiers in `import` and `export ... from` statements, `import()`,
 * `require()`, `require.*()` and `jest.*()` calls, and `typeof import()` types. Only the specifier
 * changes, so quotes and formatting are kept.
 *
 * This is steps 1 to 4 of the migration. `scripts/add-standalone-dependency.ts` lists every step
 * and runs steps 5 to 11.
 *
 * It does not:
 * - change files in this package or in `@atlaskit/editor-core`
 * - add `@atlaskit/tmp-editor-deprecated-standalone` to `package.json`; run
 *   `scripts/add-standalone-dependency.ts` afterwards for that
 * - change a `typeof import()` nested in a call's type arguments, such as
 *   `jest.requireActual<typeof import('...')>()`
 * - change strings that are not module specifiers, such as code samples in docs
 */
export default function transformer(fileInfo: FileInfo, { jscodeshift: j }: API): string {
	const { source } = fileInfo;
	// Step 1: skip a file that does not mention `@atlaskit/editor-core`, or that belongs to this
	// package or to `@atlaskit/editor-core`.
	// jscodeshift passes the path as it was given on the command line, so it can be relative to any
	// folder.
	const filePath = path.resolve(fileInfo.path).split(path.sep).join('/');
	if (
		!source.includes(FROM_PACKAGE) ||
		SKIPPED_PACKAGE_PATHS.some((skipped) => filePath.includes(skipped))
	) {
		return source;
	}

	// Step 2: parse the file and collect every module specifier.
	const root = j(source);
	const specifiers: unknown[] = [];

	root.find(j.ImportDeclaration).forEach((path) => specifiers.push(path.node.source));
	root.find(j.ExportNamedDeclaration).forEach((path) => specifiers.push(path.node.source));
	root.find(j.ExportAllDeclaration).forEach((path) => specifiers.push(path.node.source));
	root.find(j.ImportExpression).forEach((path) => specifiers.push(path.node.source));
	root.find(j.CallExpression).forEach((path) => {
		if (isModuleCall(path.node.callee)) {
			specifiers.push(path.node.arguments[0]);
		}
	});
	root.find(j.TSImportType).forEach((path) => {
		// Depending on the parser version the argument is the string or a literal type wrapping it.
		const argument = path.node.argument as AstNode;
		specifiers.push(argument.literal ?? argument);
	});

	// Step 3: keep the lines that hold a moved specifier. The printer reformats code around a
	// changed node, so the tree is only used to find those lines.
	const movedLines = new Set<number>();
	for (const candidate of specifiers) {
		const specifier = candidate as AstNode | null | undefined;
		if (specifier?.loc && typeof specifier.value === 'string' && RENAMES.has(specifier.value)) {
			movedLines.add(specifier.loc.start.line - 1);
		}
	}
	if (movedLines.size === 0) {
		return source;
	}

	// Step 4: replace the quoted path on those lines and leave the rest of the file as it is.
	return source
		.split('\n')
		.map((line, index) =>
			movedLines.has(index)
				? // eslint-disable-next-line @atlassian/perf-linting/no-expensive-split-replace -- runs on the few lines that hold a moved specifier, in a one-off codemod
					line.replace(QUOTED_SPECIFIER, rename)
				: line,
		)
		.join('\n');
}
