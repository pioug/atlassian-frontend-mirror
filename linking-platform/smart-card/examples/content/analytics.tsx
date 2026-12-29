import React from 'react';

import AnalyticsContext from '@atlaskit/analytics-next/AnalyticsContext';
import AnalyticsListener from '@atlaskit/analytics-next/AnalyticsListener';
import type UIAnalyticsEvent from '@atlaskit/analytics-next/UIAnalyticsEvent';
import { cssMap } from '@atlaskit/css';
import Heading from '@atlaskit/heading/heading';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import {
	ResolvedClient,
	ResolvedClientUrl,
} from '@atlaskit/link-test-helpers/smart-card/mocks/clients';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Text } from '@atlaskit/primitives/compiled/text';
import { Card } from '@atlaskit/smart-card/card/lazy';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	heading: { marginBottom: token('space.100') },
	stack: { marginTop: token('space.100') },
});

const RECENT_EVENT_LIMIT = 10;

type ExampleComponentProps = {
	setRecentEvents: React.Dispatch<React.SetStateAction<UIAnalyticsEvent[]>>;
};

const ExampleComponent = ({ setRecentEvents }: ExampleComponentProps): JSX.Element => {
	const handleOnClick = React.useCallback(
		(e: React.MouseEvent<Element, MouseEvent> | React.KeyboardEvent<Element>) => {
			e.preventDefault();
			return;
		},
		[],
	);

	return (
		<AnalyticsListener
			onEvent={(event) => {
				setRecentEvents((prevEvents) => [...prevEvents, event].slice(-RECENT_EVENT_LIMIT));
			}}
			channel="*"
		>
			<AnalyticsContext
				data={{
					source: 'content',
					attributes: {
						displayCategory: 'link',
						display: 'url',
						id: '123',
					},
				}}
			>
				<SmartCardProvider client={new ResolvedClient('dev')}>
					<Card
						url={ResolvedClientUrl}
						appearance="inline"
						platform="web"
						showHoverPreview={true}
						onClick={handleOnClick}
					/>
				</SmartCardProvider>
			</AnalyticsContext>
		</AnalyticsListener>
	);
};

export default (): React.JSX.Element => {
	const [recentEvents, setRecentEvents] = React.useState<UIAnalyticsEvent[]>([]);
	const mostRecent10Events = React.useMemo(() => {
		return Array.from({ length: RECENT_EVENT_LIMIT }, (_, i) => {
			return recentEvents.at(recentEvents.length - i - 1);
		});
	}, [recentEvents]);

	return (
		<Box>
			<Box xcss={styles.heading}>
				<Heading size="medium">Interact with the link below and see events being fired</Heading>
			</Box>
			<ExampleComponent setRecentEvents={setRecentEvents} />
			<Box xcss={styles.stack}>
				<Heading size="small">The 10 Most Recent Events Fired</Heading>
				<ol>
					{mostRecent10Events.map((event, index) => {
						if (event === undefined) {
							return <li key={index}></li>;
						}
						const { action, actionSubject, eventType } = event.payload;
						return (
							<li key={index}>
								<Text
									key={index}
								>{`actionSubject: ${actionSubject}, action: ${action}, eventType: ${eventType}`}</Text>
							</li>
						);
					})}
				</ol>
			</Box>
		</Box>
	);
};
