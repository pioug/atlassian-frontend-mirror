import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';

type Matcher = (node: PMNode) => boolean;
type Cache = WeakMap<PMNode, boolean>;

export type SubtreeContainsOptions = {
	/** Also test the inline content of textblocks: text, inline nodes and their marks. */
	includeInline?: boolean;
};

// Nodes are immutable, so a cached answer stays valid in every later doc that reuses the node.
const blockCachesByMatcher = new WeakMap<Matcher, Cache>();
const inlineCachesByMatcher = new WeakMap<Matcher, Cache>();

const contains = (
	node: PMNode,
	matches: Matcher,
	cache: Cache,
	includeInline: boolean,
): boolean => {
	if (matches(node)) {
		return true;
	}
	if (node.isLeaf || (!includeInline && node.inlineContent)) {
		return false;
	}
	const cached = cache.get(node);
	if (cached !== undefined) {
		return cached;
	}
	let found = false;
	for (let index = 0; index < node.childCount && !found; index++) {
		found = contains(node.child(index), matches, cache, includeInline);
	}
	cache.set(node, found);
	return found;
};

/**
 * Whether `node` or any of its block descendants matches. Textblock content is skipped
 * unless `includeInline` is set.
 * Answers are cached per `matches` function, so pass the same module-level function on every call.
 */
export const subtreeContains = (
	node: PMNode,
	matches: Matcher,
	{ includeInline = false }: SubtreeContainsOptions = {},
): boolean => {
	const caches = includeInline ? inlineCachesByMatcher : blockCachesByMatcher;
	let cache = caches.get(matches);
	if (!cache) {
		cache = new WeakMap();
		caches.set(matches, cache);
	}
	return contains(node, matches, cache, includeInline);
};
