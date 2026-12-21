/**
 * Action Group: addTriggersPrompt
 *
 * Events related to the "Add a trigger" prompt shown before first publish.
 *
 * ## Adding a new action
 * 1. Add a new variant to the `AddTriggersPromptEventPayload` union type below with a data-portal link
 * 2. If this action doesn't fit this group, consider creating a new group file instead
 */

/**
 * Discriminated union payload type for add triggers prompt events.
 * Use with `trackCreateSession()` from create analytics.
 */
export type AddTriggersPromptEventPayload =
	| {
			// https://data-portal.internal.atlassian.com/analytics/registry/119489
			actionSubject: 'rovoAgent';
			action: 'addTriggersPromptShown';
			attributes: {};
	  }
	| {
			// https://data-portal.internal.atlassian.com/analytics/registry/119490
			actionSubject: 'rovoAgent';
			action: 'addTriggersPromptBrowse';
			attributes: {};
	  }
	| {
			// https://data-portal.internal.atlassian.com/analytics/registry/119491
			actionSubject: 'rovoAgent';
			action: 'addTriggersPromptDismiss';
			attributes: {};
	  };
