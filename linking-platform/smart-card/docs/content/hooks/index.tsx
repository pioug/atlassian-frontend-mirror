import { code } from '@atlaskit/docs';

import actionOptions from '../../content/action-options';
import customMd from '../../utils/custom-md';

const _default_1: JSX.Element = customMd`

### useSmartLinkEvents

Allows for the dispatch of analytics events for a given URL.

Returns a SmartLinkEvents object which can be used to trigger properly formed smart links events. Currently only supports the insertSmartLink event.

${code`
	const smartLinkEvents = useSmartLinkEvents();

	// trigger a smart link inserted analytics event
	smartLinkEvents.insertSmartLink(
		url,
		'inline',
		createAnalyticsEvent
	);
`}

### useSmartLinkActions

Returns the actions available for an already resolved Smart Link. Render the actions under the host’s \`SmartCardProvider\`, alongside a card for the same URL. Handle rejected actions with the host’s error feedback.

${actionOptions}

${code`
	const actions = useSmartLinkActions({ url, appearance: 'block' });

	actions.map((action) => (
		<button
			key={action.id}
			type="button"
			onClick={() => {
				void action.invoke().catch(onActionError);
			}}
		>
			{action.text}
		</button>
	));
`}


### useSmartLinkReload

Returns a function that can be used to programatically reload a smart link for a given URL. \`useSmartLinkReload\` relies on the smart link context so usages must be wrapped in a \`SmartLinkProvider\` or equivalent.

${code`
	const reload = useSmartLinkReload({ url });

	// reload the smart link
	reload();
`}
`;
export default _default_1;
