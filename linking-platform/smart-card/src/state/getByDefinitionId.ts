import type { CardStore } from '@atlaskit/linking-common/store';

export const getByDefinitionId = (definitionId: string | undefined, store: CardStore): string[] => {
	const urls = Object.keys(store);
	return urls.filter((url) => {
		// @ts-expect-error - TS2339 - Property does not exist on this type.
		const { details } = store[url];
		return details && details.meta.definitionId === definitionId;
	});
};
