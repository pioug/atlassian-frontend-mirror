import fs from 'fs';

import { ESLintUtils } from '@typescript-eslint/utils';

// The legacy Editor and its presets are copied from editor-core into tmp-editor-deprecated-standalone at the
// same relative paths (RFC: Move the legacy Editor and its presets out of editor-core).
const COPY_ROOT = '/packages/editor/tmp-editor-deprecated-standalone/src/legacy/';
const ORIGINAL_ROOT = '/packages/editor/editor-core/src/';

const COMMENTS = /\/\*[\s\S]*?\*\/|\/\/[^\n]*/gu;
const BYTE_ORDER_MARK = /^\uFEFF/u;
const BACKSLASHES = /\\/gu;
const RE_EXPORT_FROM_EDITOR_CORE =
	/export\s+(?:type\s+)?(?:\{[^}]*\}|\*(?:\s+as\s+\w+)?)\s+from\s+['"]@atlaskit\/editor-core(?:\/[^'"]*)?['"]\s*;?/gu;

/**
 * A shim stands in for an editor-core internal that is not copied. It may only re-export from
 * `@atlaskit/editor-core`. Which files may be shims, and the public entry point each one may use,
 * is checked by `copies.test.ts` in tmp-editor-deprecated-standalone.
 */
function isShim(text: string): boolean {
	const code = text.replace(COMMENTS, '');
	const withoutReExports = code.replace(RE_EXPORT_FROM_EDITOR_CORE, '');
	return withoutReExports !== code && withoutReExports.trim() === '';
}

function readFile(filePath: string): string | undefined {
	try {
		return fs.readFileSync(filePath, 'utf8').replace(BYTE_ORDER_MARK, '');
	} catch {
		return undefined;
	}
}

type MessageIds = 'copyOutOfSync' | 'originalOutOfSync' | 'missingOriginal';

/**
 * Keeps the tmp-editor-deprecated-standalone copies of the legacy Editor files identical to their editor-core
 * originals.
 *
 * - On a copy (`tmp-editor-deprecated-standalone/src/legacy/**`), it reports a file that differs from the original
 *   at the same path under `editor-core/src/`, and the fixer overwrites the copy with the original.
 *   Shims, which only re-export from `@atlaskit/editor-core`, are allowed.
 * - On an original (`editor-core/src/**`), it reports a file whose copy differs, so changing an
 *   original without updating its copy also fails lint.
 */
const rule = ESLintUtils.RuleCreator.withoutDocs<[], MessageIds>({
	defaultOptions: [],
	meta: {
		type: 'problem',
		fixable: 'code',
		docs: {
			description:
				'Enforce that the legacy Editor files copied into @atlaskit/tmp-editor-deprecated-standalone stay identical to their @atlaskit/editor-core originals.',
		},
		messages: {
			copyOutOfSync:
				'This file is a copy of {{original}} and must stay identical to it. Run `afm lint oxlint --fix` on this file from platform/ to copy the original over. If the change belongs in the legacy Editor, make it in editor-core first.',
			originalOutOfSync:
				'This file is copied to {{copy}}, which no longer matches. Apply the same change there: run `afm lint oxlint --fix` on the copy from platform/.',
			missingOriginal:
				'{{original}} does not exist. Files in tmp-editor-deprecated-standalone/src/legacy must be identical copies of an editor-core file, or shims that only re-export from @atlaskit/editor-core.',
		},
		schema: [],
	},
	create(context) {
		// Oxlint's JS plugin host provides `filename` and `sourceCode`; older ESLint only the getters.
		const filename = (context.filename ?? context.getFilename()).replace(BACKSLASHES, '/');
		const isCopy = filename.includes(COPY_ROOT);
		const isOriginal = !isCopy && filename.includes(ORIGINAL_ROOT);
		if (!isCopy && !isOriginal) {
			return {};
		}

		const sourceCode = context.sourceCode ?? context.getSourceCode();
		const text = sourceCode.getText();
		const loc = { line: 1, column: 0 };

		return {
			Program() {
				if (isCopy) {
					if (isShim(text)) {
						return;
					}
					const originalPath = filename.replace(COPY_ROOT, ORIGINAL_ROOT);
					const original = readFile(originalPath);
					const relativeOriginal = originalPath.slice(originalPath.indexOf(ORIGINAL_ROOT) + 1);
					if (original === undefined) {
						context.report({
							loc,
							messageId: 'missingOriginal',
							data: { original: relativeOriginal },
						});
						return;
					}
					if (original !== text) {
						context.report({
							loc,
							messageId: 'copyOutOfSync',
							data: { original: relativeOriginal },
							fix: (fixer) => fixer.replaceTextRange([0, text.length], original),
						});
					}
					return;
				}

				const copyPath = filename.replace(ORIGINAL_ROOT, COPY_ROOT);
				const copy = readFile(copyPath);
				if (copy === undefined || isShim(copy) || copy === text) {
					return;
				}
				context.report({
					loc,
					messageId: 'originalOutOfSync',
					data: { copy: copyPath.slice(copyPath.indexOf(COPY_ROOT) + 1) },
				});
			},
		};
	},
});

// Ignored via go/ees005
// eslint-disable-next-line import/no-commonjs
module.exports = rule;
