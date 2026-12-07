import { defineMessages } from 'react-intl';

export const userTypeMessages: {
	peopleCountLabel: {
		id: string;
		description: string;
		defaultMessage: string;
	};
	peopleCountTooltip: {
		id: string;
		description: string;
		defaultMessage: string;
	};
	peopleModalClose: {
		id: string;
		description: string;
		defaultMessage: string;
	};
	peopleModalLinkedCount: {
		id: string;
		description: string;
		defaultMessage: string;
	};
	peopleModalNoMatches: {
		id: string;
		description: string;
		defaultMessage: string;
	};
	peopleModalSearchLabel: {
		id: string;
		description: string;
		defaultMessage: string;
	};
	peopleModalSearchPlaceholder: {
		id: string;
		description: string;
		defaultMessage: string;
	};
	peopleModalTitle: {
		id: string;
		description: string;
		defaultMessage: string;
	};
	peopleGroupIconLabel: {
		id: string;
		description: string;
		defaultMessage: string;
	};
	userDefaultdisplayNameValue: {
		id: string;
		description: string;
		defaultMessage: string;
	};
} = defineMessages({
	peopleCountLabel: {
		id: 'linkDataSource.render-type.user.people.count.label',
		description: 'Label for a button that shows how many people there are. For example, People 21',
		defaultMessage: 'People',
	},
	peopleCountTooltip: {
		id: 'linkDataSource.render-type.user.people.count.tooltip',
		description: 'Tooltip for the People count lozenge that opens a modal of all values',
		defaultMessage: 'Show all people',
	},
	peopleModalClose: {
		id: 'linkDataSource.render-type.user.people.modal.close',
		description: 'Button that closes the People values modal',
		defaultMessage: 'Close',
	},
	peopleModalLinkedCount: {
		id: 'linkDataSource.render-type.user.people.modal.linked-count',
		description: 'Text showing how many people are listed. For example, Linked people: 31',
		defaultMessage: 'Linked people: {count}',
	},
	peopleModalNoMatches: {
		id: 'linkDataSource.render-type.user.people.modal.no-matches',
		description: 'Shown when search filters out every People value',
		defaultMessage: 'No matching people',
	},
	peopleModalSearchLabel: {
		id: 'linkDataSource.render-type.user.people.modal.search-label',
		description: 'Accessible name for the search field in the People values modal',
		defaultMessage: 'Search people',
	},
	peopleModalSearchPlaceholder: {
		id: 'linkDataSource.render-type.user.people.modal.search-placeholder',
		description: 'Placeholder for the search field in the People values modal',
		defaultMessage: 'Search this list...',
	},
	peopleModalTitle: {
		id: 'linkDataSource.render-type.user.people.modal.title',
		description: 'Title of the modal that lists all People values for an Assets attribute',
		defaultMessage: 'People',
	},
	peopleGroupIconLabel: {
		id: 'linkDataSource.render-type.user.people.group-icon-label',
		description: 'Accessible name for the group icon next to a People group value',
		defaultMessage: 'Group',
	},
	userDefaultdisplayNameValue: {
		id: 'linkDataSource.render-type.user.default.display.name',
		description: 'Text to display for the user type when no display value is provided',
		defaultMessage: 'Unassigned',
	},
});
