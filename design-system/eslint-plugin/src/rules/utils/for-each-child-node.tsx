import type { Rule } from 'eslint';

export type VisitorKeys = Record<string, readonly string[] | undefined>;

const IGNORED_AST_KEYS = new Set(['parent', 'loc', 'range', 'start', 'end', 'tokens', 'comments']);

export const forEachChildNode = (
	node: Rule.Node,
	visitorKeys: VisitorKeys | undefined,
	callback: (child: Rule.Node) => void,
): void => {
	const record = node as unknown as Record<string, unknown>;
	const keys = visitorKeys?.[node.type];
	if (keys) {
		for (let i = 0; i < keys.length; i++) {
			const child = record[keys[i]!];
			if (!child) {
				continue;
			}
			if (Array.isArray(child)) {
				for (let j = 0; j < child.length; j++) {
					const item = child[j];
					if (item && typeof item === 'object' && 'type' in item) {
						callback(item as Rule.Node);
					}
				}
			} else if (typeof child === 'object' && 'type' in child) {
				callback(child as Rule.Node);
			}
		}
		return;
	}

	for (const key of Object.keys(node)) {
		if (IGNORED_AST_KEYS.has(key)) {
			continue;
		}
		const child = record[key];
		if (!child) {
			continue;
		}
		if (Array.isArray(child)) {
			for (let j = 0; j < child.length; j++) {
				const item = child[j];
				if (item && typeof item === 'object' && 'type' in item) {
					callback(item as Rule.Node);
				}
			}
		} else if (typeof child === 'object' && 'type' in child) {
			callback(child as Rule.Node);
		}
	}
};
