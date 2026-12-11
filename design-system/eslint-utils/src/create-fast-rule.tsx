import type { Rule } from 'eslint';

type Listener<Node> = { [key: string]: (node: Node) => void };

// Method syntax keeps the node parameter bivariant, so a handler for one node type fits a listener of any node
type Handler<Node, State, Context> = {
	handle(node: Node, state: State, context: Context): void;
}['handle'];

// The node of each visitor key of an ESLint rule, leaving out the code path events
export type ESTreeNodes = {
	[Key in keyof Rule.NodeListener as Key extends `on${string}` ? never : Key]-?: Parameters<
		NonNullable<Rule.NodeListener[Key]>
	>[0];
};

// Keys are node types, never selectors, which oxlint would otherwise match against every node of the file
export type FastVisitor<Nodes, State, Context> = {
	[Key in keyof Nodes]?: (node: Nodes[Key], state: State, context: Context) => void;
};

export type FastRule<Meta, Node, Context> = {
	meta: Meta;
	create: (context: Context) => Listener<Node>;
	createOnce: (context: Context) => Listener<Node> & { before: () => boolean };
};

// Oxlint creates a rule once per run instead of once per file, so file gives the state of each file, or false to skip it, and ESLint and its RuleTester still get create
export const createFastRule = <State, Meta, Context = Rule.RuleContext, Nodes = ESTreeNodes>({
	meta,
	file,
	visit,
}: {
	meta: Meta;
	file: (context: Context) => State | false;
	visit: FastVisitor<Nodes, State, Context>;
}): FastRule<Meta, Nodes[keyof Nodes], Context> => {
	const handlers: { [key: string]: Handler<Nodes[keyof Nodes], State, Context> | undefined } =
		visit;
	const listen = (current: () => State, context: Context): Listener<Nodes[keyof Nodes]> =>
		Object.fromEntries(
			Object.entries(handlers).flatMap(([key, handler]) =>
				handler ? [[key, (node: Nodes[keyof Nodes]) => handler(node, current(), context)]] : [],
			),
		);

	return {
		meta,
		create: (context) => {
			const state = file(context);
			return state === false ? {} : listen(() => state, context);
		},
		createOnce: (context) => {
			let state: State;
			return {
				...listen(() => state, context),
				before: () => {
					const next = file(context);
					if (next === false) {
						return false;
					}
					state = next;
					return true;
				},
			};
		},
	};
};
