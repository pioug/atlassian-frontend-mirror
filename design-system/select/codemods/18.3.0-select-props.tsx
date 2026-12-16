import type {
	API,
	ASTPath,
	FileInfo,
	JSXAttribute,
	JSXOpeningElement,
	Options,
	default as core,
} from 'jscodeshift';

// Named exports of `@atlaskit/select` and its entry points that are Select components.
const SELECT_VARIANTS = [
	'AsyncCreatableSelect',
	'AsyncSelect',
	'CheckboxSelect',
	'CountrySelect',
	'CreatableSelect',
	'PopupSelect',
	'RadioSelect',
	'SelectWithoutAnalytics',
] as const;

// Entry points of `@atlaskit/select` that export Select components. Some have a default export
// (`default`, `select`, `async-select`, ...); others, such as `checkbox-select`, `country-select`,
// `popup-select`, `radio-select` and `select-without-analytics`, only have named exports.
const SELECT_ENTRY_POINT =
	/^@atlaskit\/select(\/(default|select|Select|async-select|AsyncSelect|creatable-select|CreatableSelect|async-creatable-select|AsyncCreatableSelect|checkbox-select|country-select|popup-select|radio-select|select-without-analytics))?$/;

const PROPS_TO_REMOVE = [
	'aria-errormessage',
	'aria-live',
	'ariaLiveMessages',
	'captureMenuOnScroll',
	'delimiter',
	'isRTL',
	'menuShouldBlockScroll',
	'screenReaderStatus',
];

const PROPS_TO_REPLACE: Record<string, string> = {
	'aria-invalid': 'isInvalid',
	'aria-label': 'label',
	'aria-labelledby': 'labelId',
	disabled: 'isDisabled',
};

/**
 * With `--safeOnly`, only changes that keep runtime behaviour identical:
 * - `aria-label` / `aria-labelledby` and `label` / `labelId` set the same input attributes.
 * - `captureMenuOnScroll` and `isRTL` are not Select props (the real ones are
 *   `captureMenuScroll` and `isRtl`), so removing them is a no-op.
 * - `validationState="error"` and `isInvalid` are equivalent (`isInvalid || validationState === 'error'`).
 * The other props still do something today (`aria-live`, `aria-errormessage`, `ariaLiveMessages`,
 * `screenReaderStatus`, `delimiter`, `menuShouldBlockScroll`), and `aria-invalid` / `disabled` do not
 * match `isInvalid` / `isDisabled` (styling, or a prop Select ignores), so they need an owner decision.
 */
const SAFE_PROPS_TO_REMOVE = ['captureMenuOnScroll', 'isRTL'];
const SAFE_PROPS_TO_REPLACE = ['aria-label', 'aria-labelledby'];

/**
 * Local names bound to Select components imported from `@atlaskit/select` or one of its
 * component entry points (for example `@atlaskit/select/default`).
 */
function getSelectLocalNames(j: core.JSCodeshift, source: ReturnType<typeof j>): Set<string> {
	const names = new Set<string>();
	source
		.find(j.ImportDeclaration)
		.filter((path) => SELECT_ENTRY_POINT.test(String(path.node.source.value)))
		.forEach((path) => {
			if (path.node.importKind === 'type') {
				return;
			}
			(path.node.specifiers || []).forEach((specifier) => {
				if (specifier.type === 'ImportDefaultSpecifier' && specifier.local) {
					names.add(specifier.local.name);
				}
				if (
					specifier.type === 'ImportSpecifier' &&
					specifier.local &&
					(specifier as any).importKind !== 'type' &&
					(SELECT_VARIANTS as readonly string[]).includes(String(specifier.imported.name))
				) {
					names.add(specifier.local.name);
				}
			});
		});
	return names;
}

function attributeName(attribute: JSXAttribute): string | null {
	return attribute.name.type === 'JSXIdentifier' ? attribute.name.name : null;
}

const isStringValue = (attribute: JSXAttribute): string | null => {
	const value = attribute.value;
	if (!value) {
		return null;
	}
	if (value.type === 'StringLiteral' || (value.type as string) === 'Literal') {
		return String((value as any).value);
	}
	if (
		value.type === 'JSXExpressionContainer' &&
		(value.expression.type === 'StringLiteral' ||
			(value.expression.type as string) === 'Literal') &&
		typeof (value.expression as any).value === 'string'
	) {
		return (value.expression as any).value;
	}
	return null;
};

type Edit = { start: number; end: number; text: string };

/**
 * Returns a node's raw `start`/`end` offsets in the source.
 */
type Range = (node: any) => { start: number; end: number };

/**
 * Recast parses a copy of the source with leading tabs expanded to `tabWidth` spaces and lines
 * joined with `os.EOL`, so node `start`/`end` can drift from the real file (tabs, CRLF, Windows).
 * Lines and, with a tab width of 1, columns match the real file, so offsets come from `loc`.
 */
function createRange(code: string): Range {
	const lineStarts = [0];
	const terminator = /\r\n|\r|\n|\u2028|\u2029/g;
	let match: RegExpExecArray | null;
	while ((match = terminator.exec(code))) {
		lineStarts.push(match.index + match[0].length);
	}
	const offset = (position: { line: number; column: number }) =>
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		lineStarts[position.line - 1] + position.column;
	return (node) => ({ start: offset(node.loc.start), end: offset(node.loc.end) });
}

const isLiteral = (node: any, text: string) =>
	(node.type === 'StringLiteral' || node.type === 'Literal') && node.value === text;

const isNotErrorValue = (node: any) =>
	isLiteral(node, 'default') ||
	isLiteral(node, 'success') ||
	node.type === 'NullLiteral' ||
	(node.type === 'Literal' && node.value === null) ||
	(node.type === 'Identifier' && node.name === 'undefined');

const isSimpleExpression = (node: any) =>
	['Identifier', 'MemberExpression', 'OptionalMemberExpression', 'CallExpression'].includes(
		node.type,
	);

/**
 * Returns the replacement text for a `validationState` attribute: `isInvalid`, `isInvalid={...}`,
 * or `null` when the attribute should be removed.
 */
function toIsInvalidText(attribute: JSXAttribute, code: string, range: Range): string | null {
	const literal = isStringValue(attribute);
	if (literal !== null) {
		return literal === 'error' ? 'isInvalid' : null;
	}
	const value = attribute.value;
	if (
		!value ||
		value.type !== 'JSXExpressionContainer' ||
		value.expression.type === 'JSXEmptyExpression'
	) {
		return null;
	}
	const expression = value.expression as any;
	// `{null}`, `{undefined}`: never invalid, so the prop just goes.
	if (isNotErrorValue(expression)) {
		return null;
	}
	const text = (node: any) => {
		const { start, end } = range(node);
		return code.slice(start, end);
	};
	// `cond ? 'error' : 'default'` -> `isInvalid={cond}` when `cond` is already a boolean, else `!!cond`.
	if (expression.type === 'ConditionalExpression') {
		const test = expression.test;
		const isNegation = test.type === 'UnaryExpression' && test.operator === '!';
		const isComparison =
			test.type === 'BinaryExpression' &&
			['===', '!==', '==', '!=', '<', '>', '<=', '>=', 'in', 'instanceof'].includes(test.operator);
		const wrapped = isSimpleExpression(test) || isNegation ? text(test) : `(${text(test)})`;
		if (isLiteral(expression.consequent, 'error') && isNotErrorValue(expression.alternate)) {
			return `isInvalid={${isNegation || isComparison ? text(test) : `!!${wrapped}`}}`;
		}
		if (isLiteral(expression.alternate, 'error') && isNotErrorValue(expression.consequent)) {
			return `isInvalid={${isNegation ? `!${text(test)}` : `!${wrapped}`}}`;
		}
	}
	// Anything else: keep the exact semantics.
	const source = isSimpleExpression(expression) ? text(expression) : `(${text(expression)})`;
	return `isInvalid={${source} === 'error'}`;
}

/**
 * Whether nothing but whitespace shares the line with the range from `start` to `end`.
 */
function aloneOnLine(code: string, start: number, end: number): boolean {
	const lineStart = code.lastIndexOf('\n', start - 1) + 1;
	const nextNewline = code.indexOf('\n', end);
	const lineEnd = nextNewline === -1 ? code.length : nextNewline;
	return (
		/^[ \t]*$/.test(code.slice(lineStart, start)) && /^[ \t]*\r?$/.test(code.slice(end, lineEnd))
	);
}

/**
 * Removes an attribute, and its whole line when it is the only thing on that line.
 */
function removalEdit(code: string, start: number, end: number): Edit {
	const lineStart = code.lastIndexOf('\n', start - 1) + 1;
	const nextNewline = code.indexOf('\n', end);
	const lineEnd = nextNewline === -1 ? code.length : nextNewline;
	if (aloneOnLine(code, start, end)) {
		return { start: lineStart, end: nextNewline === -1 ? lineEnd : lineEnd + 1, text: '' };
	}
	// First on a line with other code: keep the indentation and take the spaces after it instead.
	if (/^[ \t]*$/.test(code.slice(lineStart, start))) {
		let to = end;
		while (to < lineEnd && (code[to] === ' ' || code[to] === '\t')) {
			to++;
		}
		return { start, end: to, text: '' };
	}
	let from = start;
	while (from > 0 && (code[from - 1] === ' ' || code[from - 1] === '\t')) {
		from--;
	}
	return { start: from, end, text: '' };
}

const DIRECTIVE = /@ts-(expect-error|ignore)\b/;

type Directive = {
	comment: string;
	/**
	 * Removes the directive and the blank or `//` lines between it and the attribute. Set only when
	 * the directive is a whole-line comment, nothing but blank or `//` lines sit between, and the
	 * attribute is alone on its line, so the directive is that attribute's alone. `null` otherwise.
	 */
	edit: Edit | null;
};

/**
 * Returns the `@ts-expect-error` / `@ts-ignore` directive TypeScript applies to the attribute's
 * line, if any. TypeScript applies a directive to the next line with code, so it looks upward past
 * blank and comment lines, and also at a comment trailing the nearest line of code above.
 */
function directiveFor(code: string, start: number, end: number): Directive | null {
	const attributeLineStart = code.lastIndexOf('\n', start - 1) + 1;
	let lineStart = attributeLineStart;
	// Only blank and `//` lines are safe to delete with the directive. A block-comment line, such as
	// the `*/` closing a comment around the directive, would break or lose that comment.
	let onlyLineCommentsBetween = true;
	while (lineStart > 0) {
		const previousStart = code.lastIndexOf('\n', lineStart - 2) + 1;
		const line = code.slice(previousStart, lineStart - 1).replace(/\r$/, '');
		const trimmed = line.trim();
		if (DIRECTIVE.test(line)) {
			// `// @ts-expect-error …` or `/* @ts-expect-error … */` with nothing else on the line.
			const wholeLine =
				/^\/\/[ \t]*@ts-/.test(trimmed) ||
				(/^\/\*[ \t*]*@ts-/.test(trimmed) && trimmed.indexOf('*/') === trimmed.length - 2);
			return {
				comment: line,
				edit:
					wholeLine && onlyLineCommentsBetween && aloneOnLine(code, start, end)
						? { start: previousStart, end: attributeLineStart, text: '' }
						: null,
			};
		}
		const isCommentOrBlank =
			trimmed === '' ||
			trimmed.startsWith('//') ||
			trimmed.startsWith('/*') ||
			trimmed.startsWith('*');
		if (!isCommentOrBlank) {
			return null;
		}
		if (trimmed !== '' && !trimmed.startsWith('//')) {
			onlyLineCommentsBetween = false;
		}
		lineStart = previousStart;
	}
	return null;
}

/**
 * Collects text edits for the element's own attributes. It never looks inside attribute values
 * (render props, `components` overrides), which may contain unrelated JSX with the same names.
 */
function collectEdits(
	element: JSXOpeningElement,
	code: string,
	range: Range,
	safeOnly: boolean,
): Edit[] {
	const own = (element.attributes || []).filter(
		(attribute): attribute is JSXAttribute => attribute.type === 'JSXAttribute',
	);
	const present = new Set(own.map(attributeName).filter(Boolean) as string[]);
	// A spread can carry `label`, `isInvalid` or `validationState`, and which value wins depends on
	// order. With `--safeOnly`, an element with a spread only gets the no-op removals.
	const hasSpread = (element.attributes || []).some(
		(attribute) => attribute.type === 'JSXSpreadAttribute',
	);
	const canRewrite = !safeOnly || !hasSpread;
	// Prop names on the element once the edits apply, so no two attributes end up with one name.
	const resulting = new Set(present);
	const validationState = own.find((attribute) => attributeName(attribute) === 'validationState');
	if (
		validationState &&
		canRewrite &&
		!present.has('isInvalid') &&
		toIsInvalidText(validationState, code, range) !== null
	) {
		resulting.add('isInvalid');
	}
	const edits: Edit[] = [];
	const removed = new Set<JSXAttribute>();

	for (const attribute of own) {
		const name = attributeName(attribute);
		if (!name || !(attribute as any).loc) {
			continue;
		}
		const { start, end } = range(attribute);
		if (!code.startsWith(name, start)) {
			throw new Error(
				`select-props codemod: node offsets do not match the source at "${name}"; no edits made`,
			);
		}
		if (PROPS_TO_REMOVE.includes(name) && (!safeOnly || SAFE_PROPS_TO_REMOVE.includes(name))) {
			// A `@ts-expect-error` above the prop would move down to the next line once the prop's
			// line is gone. When the prop is alone on its line the directive is only for it, so it
			// goes too; when the line holds other code, `--safeOnly` leaves the prop for a human.
			const directive = directiveFor(code, start, end);
			if (directive) {
				if (!directive.edit && safeOnly) {
					continue;
				}
				if (directive.edit) {
					edits.push(directive.edit);
				}
			}
			edits.push(removalEdit(code, start, end));
			removed.add(attribute);
			continue;
		}
		if (name in PROPS_TO_REPLACE && (!safeOnly || SAFE_PROPS_TO_REPLACE.includes(name))) {
			// A `@ts-expect-error` above the prop may stop matching an error once it is renamed.
			const skipForDirective = safeOnly && directiveFor(code, start, end) !== null;
			// Do not create a duplicate prop: leave it for a human when the target already exists.
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			if (canRewrite && !skipForDirective && !resulting.has(PROPS_TO_REPLACE[name])) {
				// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
				edits.push({ ...range(attribute.name), text: PROPS_TO_REPLACE[name] });
				// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
				resulting.add(PROPS_TO_REPLACE[name]);
			}
			continue;
		}
		if (name === 'validationState' && canRewrite && !present.has('isInvalid')) {
			// `@ts-expect-error` for the `ValidationState` type (for example a `null` value) is no
			// longer needed once the prop is gone, and an unused one fails typechecking. It covers the
			// whole line, so it is only the prop's when nothing else shares that line.
			const directive = directiveFor(code, start, end);
			const directiveIsForProp =
				directive?.edit != null && /validationstate/i.test(directive.comment);
			if (directive && !directiveIsForProp && safeOnly) {
				continue;
			}
			if (directive?.edit && directiveIsForProp) {
				edits.push(directive.edit);
			}
			const replacement = toIsInvalidText(attribute, code, range);
			if (replacement === null) {
				edits.push(removalEdit(code, start, end));
				removed.add(attribute);
			} else {
				edits.push({ start, end, text: replacement });
			}
		}
	}

	// Every attribute removed: collapse `<Select\n\t\t/>` to `<Select />` instead of leaving it split.
	const all = element.attributes || [];
	if (all.length > 0 && all.every((attribute) => removed.has(attribute as JSXAttribute))) {
		const typeArguments = (element as any).typeParameters ?? (element as any).typeArguments;
		const from = range(typeArguments ?? element.name).end;
		const to = range(element).end;
		const between = code.slice(from, to);
		// Only when nothing but the attributes, whitespace and comments-free text sits in the range.
		if (!/\/\/|\/\*/.test(between)) {
			return [{ start: from, end: to, text: element.selfClosing ? ' />' : '>' }];
		}
	}
	return edits;
}

/**
 * Edits the original source text at exact node ranges instead of reprinting with recast, so lines
 * the codemod does not touch stay byte-identical.
 */
export default function transformer(
	fileInfo: FileInfo,
	{ jscodeshift: j }: API,
	options: Options,
): string {
	const code = fileInfo.source;
	const safeOnly = options.safeOnly === true || options.safeOnly === 'true';
	const source = j(code, { tabWidth: 1 } as any);
	const names = getSelectLocalNames(j, source);

	if (!names.size) {
		return code;
	}

	const range = createRange(code);
	const edits: Edit[] = [];
	source.find(j.JSXOpeningElement).forEach((path: ASTPath<JSXOpeningElement>) => {
		const name = path.node.name;
		if (name.type === 'JSXIdentifier' && names.has(name.name)) {
			edits.push(...collectEdits(path.node, code, range, safeOnly));
		}
	});

	// A Select nested in a prop that is removed has edits inside the removed range; keep only the
	// outer edit so no two edits overlap.
	const ordered = edits.sort((a, b) => a.start - b.start || b.end - a.end);
	const kept: Edit[] = [];
	for (const edit of ordered) {
		const previous = kept[kept.length - 1];
		if (!previous || edit.start >= previous.end) {
			kept.push(edit);
		}
	}

	if (!kept.length) {
		return code;
	}
	let result = code;
	for (const edit of kept.reverse()) {
		result = result.slice(0, edit.start) + edit.text + result.slice(edit.end);
	}
	return result;
}
