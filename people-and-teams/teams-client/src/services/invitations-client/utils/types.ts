import type { Capability, ProductARI, Recommendation } from '../types';

export type RecommendationWithCapability = Recommendation & {
	capability: Capability;
};

export type RecommendationsByProductAri = {
	[key: ProductARI]: RecommendationWithCapability;
};
