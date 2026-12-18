/**
 * Lists the plugins that the default preset and the universal preset add, read from their source.
 * The presets are parsed, never run, so the result depends only on the source text.
 *
 * For each builder chain (`new EditorPresetBuilder().add(...)`, or a chain that starts from another
 * preset such as `createDefaultPreset({...}).add(...)`), every `.add(...)` and `.maybeAdd(...)` call
 * becomes one entry, in source order:
 *
 *  - `plugin`: the identifier that is registered, and `module`: where it is imported from.
 *  - `options`: the source text of the plugin options, or `null` when there are none.
 *  - `condition`: `always` for `.add`, or the source text of the second argument of `.maybeAdd`.
 *  - `conditionRefs` and `optionsRefs`: the function parameters that the condition and the options
 *    read, as property paths such as `props.media.allowCaptions`. A local variable is followed to
 *    the parameters it is computed from, so `isFullPage` becomes `appearance`. A parameter that is
 *    handed whole to another function is listed whole, for example `props`.
 *
 * A call that cannot be read this way becomes an entry of kind `unresolved`, with the reason and
 * its location. Nothing is left out, and nothing is guessed.
 *
 * This is development tooling for checking the migration guide in `@atlaskit/editor-core`. It is
 * not an entry point of the package.
 */
import fs from 'fs';
import path from 'path';

import jscodeshift from 'jscodeshift';

type AstNode = {
	[key: string]: unknown;
	end: number;
	loc: { start: { column: number; line: number } };
	start: number;
	type: string;
};

export type SourceLocation = { column: number; line: number };

export type Registration = {
	condition: string;
	conditionRefs: string[];
	kind: 'registration';
	location: SourceLocation;
	method: 'add' | 'maybeAdd';
	module: string;
	options: string | null;
	optionsRefs: string[];
	plugin: string;
};

export type Unresolved = {
	kind: 'unresolved';
	location: SourceLocation;
	reason: string;
	source: string;
};

export type BaseProperty = { name: string; refs: string[]; value: string };

export type Base =
	| { kind: 'new' }
	| {
			/** The source text of the first argument, when it is not an object literal. */
			argument: string | null;
			callee: string;
			kind: 'call';
			location: SourceLocation;
			module: string | null;
			/** The properties of the first argument, when it is an object literal. A spread is named `...`. */
			properties: BaseProperty[] | null;
	  }
	| Unresolved;

export type Builder = {
	/** What the chain starts from: a new builder, or the preset another function returns. */
	base: Base;
	counts: { always: number; conditional: number; unresolved: number };
	entries: (Registration | Unresolved)[];
	/** The top-level function that holds the chain, or `<module>`. */
	function: string;
};

const REGISTRATION_METHODS = ['add', 'maybeAdd'];
const BUILDER_CLASS = 'EditorPresetBuilder';
const MODULE_SCOPE = '<module>';
/** Keys that hold types, comments or positions, not code that runs. */
const SKIPPED_KEYS = new Set([
	'comments',
	'extra',
	'innerComments',
	'leadingComments',
	'loc',
	'predicate',
	'returnType',
	'tokens',
	'trailingComments',
	'typeAnnotation',
	'typeArguments',
	'typeParameters',
]);
const TYPE_WRAPPERS = [
	'ParenthesizedExpression',
	'TSAsExpression',
	'TSNonNullExpression',
	'TSSatisfiesExpression',
	'TSTypeAssertion',
];
const FUNCTIONS = [
	'ArrowFunctionExpression',
	'FunctionDeclaration',
	'FunctionExpression',
	'ObjectMethod',
];
const MEMBERS = ['MemberExpression', 'OptionalMemberExpression'];
const CALLS = ['CallExpression', 'OptionalCallExpression'];

const isNode = (value: unknown): value is AstNode =>
	typeof value === 'object' && value !== null && typeof (value as AstNode).type === 'string';

const childrenOf = (node: AstNode): AstNode[] => {
	// A type has no code in it. The wrappers hold an expression, and their type is a skipped key.
	if (node.type.startsWith('TS') && !TYPE_WRAPPERS.includes(node.type)) {
		return [];
	}
	return Object.keys(node)
		.filter((key) => !SKIPPED_KEYS.has(key))
		.flatMap((key) => {
			const value = node[key];
			return Array.isArray(value) ? value.filter(isNode) : isNode(value) ? [value] : [];
		});
};

const walk = (node: AstNode, visit: (node: AstNode) => void): void => {
	visit(node);
	childrenOf(node).forEach((child) => walk(child, visit));
};

const unwrap = (node: AstNode): AstNode => {
	let current = node;
	while (TYPE_WRAPPERS.includes(current.type) && isNode(current.expression)) {
		current = current.expression;
	}
	return current;
};

const nameOf = (node: unknown): string | undefined =>
	isNode(node) && node.type === 'Identifier' ? (node.name as string) : undefined;

/** The name of a member that is read with a dot, such as `media` in `props.media` and `props?.media`. */
const staticPropertyOf = (node: AstNode): string | undefined =>
	MEMBERS.includes(node.type) && !node.computed ? nameOf(node.property) : undefined;

const locationOf = (node: AstNode): SourceLocation => ({
	line: node.loc.start.line,
	column: node.loc.start.column + 1,
});

/** The names that a parameter or a declaration binds, including the ones in a destructuring pattern. */
const boundNames = (pattern: unknown): string[] => {
	if (!isNode(pattern)) {
		return [];
	}
	switch (pattern.type) {
		case 'Identifier':
			return [pattern.name as string];
		case 'ObjectPattern':
			return (pattern.properties as AstNode[]).flatMap((property) =>
				boundNames(property.type === 'RestElement' ? property.argument : property.value),
			);
		case 'ArrayPattern':
			return (pattern.elements as unknown[]).flatMap(boundNames);
		case 'AssignmentPattern':
			return boundNames(pattern.left);
		case 'RestElement':
			return boundNames(pattern.argument);
		default:
			return [];
	}
};

type Scope = {
	/** Local variables, by name, with the expression each one is set to. */
	locals: Map<string, AstNode>;
	name: string;
	nodes: AstNode[];
	params: Set<string>;
};

const scopeOf = (name: string, params: unknown[], nodes: AstNode[]): Scope => {
	const locals = new Map<string, AstNode>();
	nodes.forEach((node) =>
		walk(node, (child) => {
			if (child.type === 'VariableDeclarator' && isNode(child.init)) {
				const init = child.init;
				boundNames(child.id).forEach((local) => locals.set(local, init));
			}
		}),
	);
	return { name, params: new Set(params.flatMap(boundNames)), locals, nodes };
};

/** One scope for each top-level function, and one for the rest of the module. */
const scopesOf = (program: AstNode): Scope[] => {
	const scopes: Scope[] = [];
	const rest: AstNode[] = [];
	for (const statement of program.body as AstNode[]) {
		const declaration =
			statement.type.startsWith('Export') && isNode(statement.declaration)
				? statement.declaration
				: statement;
		if (declaration.type === 'FunctionDeclaration' && isNode(declaration.body)) {
			scopes.push(
				scopeOf(nameOf(declaration.id) ?? 'default', declaration.params as unknown[], [
					declaration.body,
				]),
			);
			continue;
		}
		const [declarator] =
			declaration.type === 'VariableDeclaration' ? (declaration.declarations as AstNode[]) : [];
		const init = declarator && isNode(declarator.init) ? unwrap(declarator.init) : undefined;
		const name = declarator && nameOf(declarator.id);
		if (init && name && FUNCTIONS.includes(init.type) && isNode(init.body)) {
			scopes.push(scopeOf(name, init.params as unknown[], [init.body]));
			continue;
		}
		rest.push(statement);
	}
	return [...scopes, scopeOf(MODULE_SCOPE, [], rest)];
};

/**
 * The parameters of the scope that an expression reads, as sorted property paths. A local variable
 * is followed to the expression it is set to. Imports and globals are not parameters, so they are
 * left out.
 */
const refsOf = (expression: AstNode, scope: Scope): string[] => {
	const refs = new Set<string>();
	const followed = new Set<string>();

	const resolve = (name: string, segments: string[], shadowed: Set<string>): void => {
		if (shadowed.has(name)) {
			return;
		}
		if (scope.params.has(name)) {
			refs.add([name, ...segments].join('.'));
			return;
		}
		const init = scope.locals.get(name);
		if (init && !followed.has(name)) {
			followed.add(name);
			visit(init, new Set());
		}
	};

	const visit = (wrapped: AstNode, shadowed: Set<string>): void => {
		const node = unwrap(wrapped);
		if (node.type === 'Identifier') {
			resolve(node.name as string, [], shadowed);
			return;
		}
		if (MEMBERS.includes(node.type)) {
			const segments: string[] = [];
			let current = node;
			for (
				let property = staticPropertyOf(current);
				property !== undefined;
				property = staticPropertyOf(current)
			) {
				segments.unshift(property);
				current = unwrap(current.object as AstNode);
			}
			if (current.type === 'Identifier') {
				resolve(current.name as string, segments, shadowed);
			} else if (current !== node) {
				visit(current, shadowed);
			} else {
				// A computed member, such as `props[key]`.
				visit(node.object as AstNode, shadowed);
				visit(node.property as AstNode, shadowed);
			}
			return;
		}
		if (CALLS.includes(node.type)) {
			const callee = unwrap(node.callee as AstNode);
			// For a method call, such as `props.items.includes(x)`, the method is not a property that is read.
			visit(staticPropertyOf(callee) ? (callee.object as AstNode) : callee, shadowed);
			(node.arguments as AstNode[]).forEach((argument) => visit(argument, shadowed));
			return;
		}
		if (FUNCTIONS.includes(node.type)) {
			const inner = new Set([...shadowed, ...(node.params as unknown[]).flatMap(boundNames)]);
			if (node.computed && isNode(node.key)) {
				visit(node.key, shadowed);
			}
			visit(node.body as AstNode, inner);
			return;
		}
		if (node.type === 'ObjectProperty') {
			if (node.computed) {
				visit(node.key as AstNode, shadowed);
			}
			visit(node.value as AstNode, shadowed);
			return;
		}
		childrenOf(node).forEach((child) => visit(child, shadowed));
	};

	visit(expression, new Set());
	return [...refs].sort();
};

/** Lists the builder chains in a preset source file, with the plugins each one adds. */
export const extractBuilders = (source: string): Builder[] => {
	// jscodeshift parses through recast, which turns each tab into several spaces first, so the
	// positions it reports would not match the source. Without tabs and carriage returns they do.
	const file: AstNode = jscodeshift
		.withParser('ts')(source.replace(/[\t\r]/gu, ' '))
		.get().node;
	const program = file.program as AstNode;
	const text = (node: AstNode): string => source.slice(node.start, node.end);
	walk(program, (node) => {
		// A parameter ends after its type, so only the start of an identifier is checked.
		if (node.type === 'Identifier' && !source.startsWith(node.name as string, node.start)) {
			throw new Error(
				`The parsed positions do not match the source at line ${node.loc.start.line}`,
			);
		}
	});

	// Type-only imports are left out: a plugin is a value.
	const imports = new Map<string, string>();
	for (const statement of program.body as AstNode[]) {
		if (statement.type === 'ImportDeclaration' && statement.importKind !== 'type') {
			(statement.specifiers as AstNode[])
				.filter((specifier) => specifier.importKind !== 'type')
				.forEach((specifier) =>
					imports.set(nameOf(specifier.local) ?? '', (statement.source as AstNode).value as string),
				);
		}
	}

	const unresolved = (node: AstNode, reason: string, at: AstNode = node): Unresolved => ({
		kind: 'unresolved',
		reason,
		source: text(node),
		location: locationOf(at),
	});

	const baseOf = (root: AstNode, scope: Scope): Base | undefined => {
		let resolved = root;
		const followed = new Set<string>();
		for (
			let name = nameOf(resolved);
			name !== undefined && scope.locals.has(name) && !followed.has(name);
			name = nameOf(resolved)
		) {
			followed.add(name);
			resolved = unwrap(scope.locals.get(name) as AstNode);
		}
		if (resolved.type === 'NewExpression') {
			// `.add` on another class, such as a `Set`, is not a plugin registration.
			return nameOf(resolved.callee) === BUILDER_CLASS ? { kind: 'new' } : undefined;
		}
		const callee = CALLS.includes(resolved.type) ? nameOf(resolved.callee) : undefined;
		if (callee === undefined) {
			return unresolved(root, 'The chain does not start from a new builder or a function call');
		}
		const [argument] = resolved.arguments as AstNode[];
		const isObject = argument?.type === 'ObjectExpression';
		return {
			kind: 'call',
			callee,
			module: imports.get(callee) ?? null,
			location: locationOf(resolved),
			argument: argument && !isObject ? text(argument) : null,
			properties:
				argument && isObject
					? (argument.properties as AstNode[]).map((property) => {
							const isSpread = property.type === 'SpreadElement';
							const value = (isSpread ? property.argument : property.value) as AstNode | undefined;
							return {
								name: isSpread ? '...' : text(property.key as AstNode),
								// A method has no value: its whole text is used.
								value: text(value ?? property),
								refs: refsOf(value ?? property, scope),
							};
						})
					: null,
		};
	};

	const entryOf = (call: AstNode, scope: Scope): Registration | Unresolved => {
		const method = staticPropertyOf(call.callee as AstNode) as Registration['method'];
		// Every call in a chain starts where the chain starts, so the method name gives the line.
		const at = (call.callee as AstNode).property as AstNode;
		const [first, second, ...extra] = call.arguments as AstNode[];
		if (!first || extra.length > 0 || (method === 'add') !== (second === undefined)) {
			return unresolved(call, `Unexpected number of arguments for .${method}()`, at);
		}
		const registered = unwrap(first);
		const elements =
			registered.type === 'ArrayExpression' ? (registered.elements as unknown[]) : [];
		const [pluginNode, optionsNode] =
			registered.type === 'ArrayExpression' ? elements : [registered];
		const plugin = isNode(pluginNode) ? nameOf(unwrap(pluginNode)) : undefined;
		if (plugin === undefined || elements.length > 2) {
			return unresolved(
				call,
				'The first argument is not a plugin identifier or a [plugin, options] pair',
				at,
			);
		}
		const module = imports.get(plugin);
		if (module === undefined) {
			return unresolved(call, `${plugin} is not imported in this file`, at);
		}
		if (
			optionsNode !== undefined &&
			(!isNode(optionsNode) || optionsNode.type === 'SpreadElement')
		) {
			return unresolved(call, 'The plugin options are not a single expression', at);
		}
		if (second?.type === 'SpreadElement') {
			return unresolved(call, 'The condition is not a single expression', at);
		}
		return {
			kind: 'registration',
			method,
			plugin,
			module,
			options: optionsNode ? text(optionsNode) : null,
			optionsRefs: optionsNode ? refsOf(optionsNode, scope) : [],
			condition: second ? text(second) : 'always',
			conditionRefs: second ? refsOf(second, scope) : [],
			location: locationOf(at),
		};
	};

	return scopesOf(program).flatMap((scope) => {
		const calls = new Set<AstNode>();
		scope.nodes.forEach((node) =>
			walk(node, (child) => {
				const method = CALLS.includes(child.type) && staticPropertyOf(child.callee as AstNode);
				if (method && REGISTRATION_METHODS.includes(method)) {
					calls.add(child);
				}
			}),
		);

		// A chain is the calls that share a root: the expression the first `.add` is called on.
		const chains = new Map<AstNode, AstNode[]>();
		for (const call of calls) {
			let root = unwrap((call.callee as AstNode).object as AstNode);
			while (calls.has(root)) {
				root = unwrap((root.callee as AstNode).object as AstNode);
			}
			chains.set(root, [...(chains.get(root) ?? []), call]);
		}

		const position = (call: AstNode): number =>
			((call.callee as AstNode).property as AstNode).start;
		return [...chains]
			.sort(([a], [b]) => a.start - b.start)
			.flatMap(([root, chain]) => {
				const base = baseOf(root, scope);
				if (!base) {
					return [];
				}
				const entries = chain
					.sort((a, b) => position(a) - position(b))
					.map((call) => entryOf(call, scope));
				const registrations = entries.filter(
					(entry): entry is Registration => entry.kind === 'registration',
				);
				const always = registrations.filter(({ condition }) => condition === 'always').length;
				return [
					{
						function: scope.name,
						base,
						counts: {
							always,
							conditional: registrations.length - always,
							unresolved:
								entries.length - registrations.length + (base.kind === 'unresolved' ? 1 : 0),
						},
						entries,
					},
				];
			});
	});
};

export type PresetReport = {
	builders: Builder[];
	/** The other copy of the same preset, and whether it matches this one. */
	comparedWith: {
		exists: boolean;
		file: string;
		mappingIdentical: boolean | null;
		sourceIdentical: boolean | null;
	};
	file: string;
	name: string;
};

/** Reads one preset and compares it with its other copy. The paths in the result are relative to `root`. */
export const reportFor = (
	name: string,
	file: string,
	otherFile: string,
	root: string,
): PresetReport => {
	const relative = (target: string) => path.relative(root, target).split(path.sep).join('/');
	const source = fs.readFileSync(file, 'utf8');
	const builders = extractBuilders(source);
	const otherSource = fs.existsSync(otherFile) ? fs.readFileSync(otherFile, 'utf8') : undefined;
	return {
		name,
		file: relative(file),
		comparedWith: {
			file: relative(otherFile),
			exists: otherSource !== undefined,
			sourceIdentical: otherSource === undefined ? null : otherSource === source,
			mappingIdentical:
				otherSource === undefined
					? null
					: JSON.stringify(extractBuilders(otherSource)) === JSON.stringify(builders),
		},
		builders,
	};
};

const cell = (value: string): string => value.replace(/\s+/gu, ' ').replace(/\|/gu, '\\|');

/** The same report as Markdown tables, for reading. */
export const toTable = (reports: PresetReport[]): string =>
	reports
		.flatMap(({ name, file, comparedWith, builders }) => [
			`# ${name}: ${file}`,
			'',
			comparedWith.exists
				? `Compared with ${comparedWith.file}: source ${
						comparedWith.sourceIdentical ? 'identical' : 'differs'
					}, mapping ${comparedWith.mappingIdentical ? 'identical' : 'differs'}.`
				: `Compared with ${comparedWith.file}: the file does not exist.`,
			'',
			...builders.flatMap(({ function: functionName, base, counts, entries }) => [
				`## ${functionName}`,
				'',
				base.kind === 'new'
					? 'Starts from a new builder.'
					: base.kind === 'call'
						? `Starts from ${base.callee}() (${base.module ?? 'not imported'}), line ${
								base.location.line
							}.`
						: `Starts from \`${cell(base.source)}\`, UNRESOLVED: ${base.reason}.`,
				`${counts.always} always, ${counts.conditional} conditional, ${counts.unresolved} unresolved.`,
				'',
				'| # | Line | Plugin | Module | Condition | Condition reads | Options | Options read |',
				'| --- | --- | --- | --- | --- | --- | --- | --- |',
				...entries.map((entry, index) =>
					entry.kind === 'unresolved'
						? `| ${index + 1} | ${entry.location.line} | UNRESOLVED | | ${cell(
								entry.reason,
							)} | | ${cell(entry.source)} | |`
						: `| ${[
								index + 1,
								entry.location.line,
								entry.plugin,
								entry.module,
								cell(entry.condition),
								entry.conditionRefs.join(', '),
								cell(entry.options ?? ''),
								entry.optionsRefs.join(', '),
							].join(' | ')} |`,
				),
				'',
			]),
		])
		.join('\n');

/**
 * Run it from anywhere:
 *
 *   node --require tsx/cjs <this file> [--format json|table] [--out <file>]
 *     [--default <file>] [--universal <file>] [--compare-default <file>] [--compare-universal <file>]
 *
 * Without `--out` the result goes to stdout. The presets default to the copies in this package,
 * and are compared with the originals in `@atlaskit/editor-core`.
 */
const main = (): void => {
	const packageRoot = path.join(__dirname, '..');
	const options: Record<string, string> = {
		format: 'json',
		default: path.join(packageRoot, 'src/legacy/presets/default.ts'),
		universal: path.join(packageRoot, 'src/legacy/presets/universal.ts'),
		'compare-default': path.join(packageRoot, '../editor-core/src/presets/default.ts'),
		'compare-universal': path.join(packageRoot, '../editor-core/src/presets/universal.ts'),
	};
	const args = process.argv.slice(2);
	for (let index = 0; index < args.length; index += 2) {
		const name = (args[index] ?? '').slice(2);
		const value = args[index + 1];
		if (
			!args[index]?.startsWith('--') ||
			!(name in options || name === 'out') ||
			value === undefined
		) {
			throw new Error(`Unknown or incomplete option: ${args[index]}`);
		}
		options[name] = name === 'format' ? value : path.resolve(value);
	}
	if (options.format !== 'json' && options.format !== 'table') {
		throw new Error('--format takes json or table');
	}

	const reports = ['default', 'universal'].map((name) =>
		reportFor(name, options[name] ?? '', options[`compare-${name}`] ?? '', packageRoot),
	);
	const output =
		options.format === 'table'
			? toTable(reports)
			: `${JSON.stringify({ presets: reports }, null, '\t')}\n`;
	if (options.out) {
		fs.writeFileSync(options.out, output);
	} else {
		process.stdout.write(output);
	}
};

if (require.main === module) {
	main();
}
