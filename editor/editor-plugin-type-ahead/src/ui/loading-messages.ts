import { defineMessages } from 'react-intl';

export const typeAheadLoadingMessages: {
	loadingSuggestions: { defaultMessage: string; description: string; id: string };
} = defineMessages({
	loadingSuggestions: {
		id: 'editor-plugin-type-ahead.loading-messages.loadingSuggestions',
		defaultMessage: 'Loading suggestions',
		description:
			'Screen reader announcement while the typeahead waits for its first suggestions, for example after the user types @',
	},
});
