/**
 * Compile-only consumer test for the public input types.
 * The file name starts with "_", so Jest does not run it. The typecheck does.
 * Each function is a call that a consumer can make on the published types.
 * If a change narrows one of these input types, this file stops compiling.
 */
import type { ReactionClient, ReactionServiceClient, ReactionSummary } from '../index';
import { MemoryReactionsStore } from '../index';

// A consumer type that has no index signature.
interface ConsumerMetadata {
	subproduct: string;
	source: string;
}

// `metadata` accepts an object of an interface type.
export const addReactionWithInterfaceMetadata = (
	client: ReactionServiceClient,
	metadata: ConsumerMetadata,
): Promise<ReactionSummary[]> => client.addReaction('containerAri', 'ari', 'emojiId', metadata);

export const deleteReactionWithInterfaceMetadata = (
	client: ReactionServiceClient,
	metadata: ConsumerMetadata,
): Promise<ReactionSummary[]> => client.deleteReaction('containerAri', 'ari', 'emojiId', metadata);

// The store `metadata` accepts an object of an interface type.
export const createStoreWithInterfaceMetadata = (
	client: ReactionClient,
	metadata: ConsumerMetadata,
): MemoryReactionsStore => new MemoryReactionsStore(client, undefined, metadata);

// A client implementation can read `metadata` values without a check.
export const clientThatReadsMetadata = (client: ReactionClient): ReactionClient => ({
	...client,
	addReaction: (containerAri, ari, emojiId, metadata) =>
		client.addReaction(containerAri, ari, emojiId, { subproduct: metadata?.subproduct.trim() }),
});
