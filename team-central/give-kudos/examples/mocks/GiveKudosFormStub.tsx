/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { useState } from 'react';

import Button from '@atlaskit/button/default/button';
import { cssMap, jsx } from '@atlaskit/css';
import Heading from '@atlaskit/heading/heading';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { Text } from '@atlaskit/primitives/compiled/text';
import TextArea from '@atlaskit/textarea/text-area';
import { token } from '@atlaskit/tokens';

import { type MockEvent, mockEvents, serialiseMockEvent } from './mock-events';

const styles = cssMap({
	page: {
		// Leaves room for the drawer's back button, which sits over the top-left of the iframe.
		paddingTop: token('space.800'),
		paddingRight: token('space.400'),
		paddingBottom: token('space.400'),
		paddingLeft: token('space.800'),
		maxWidth: '720px',
	},
	section: {
		paddingTop: token('space.200'),
		paddingRight: token('space.200'),
		paddingBottom: token('space.200'),
		paddingLeft: token('space.200'),
		borderRadius: token('radius.small'),
		backgroundColor: token('elevation.surface.sunken'),
	},
});

type StubRoute = {
	path: string;
	params: Array<[string, string]>;
};

/**
 * The example sets `teamCentralBaseUrl` to this page's viewer URL plus `#`, so the launcher's
 * `/give-kudos?…` (and the flags' `/people/kudos/<id>`) suffix ends up in the hash.
 */
const readRoute = (): StubRoute => {
	if (typeof window === 'undefined') {
		return { path: '', params: [] };
	}
	const hash = window.location.hash.replace(/^#/, '');
	const queryStart = hash.indexOf('?');
	const path = queryStart === -1 ? hash : hash.slice(0, queryStart);
	const query = queryStart === -1 ? '' : hash.slice(queryStart + 1);
	return { path, params: Array.from(new URLSearchParams(query).entries()) };
};

const KUDOS_PAGE_PREFIX = '/people/kudos/';

/**
 * A same-origin stand-in for Team Central's `/give-kudos` form, which the give-kudos launcher
 * loads in its drawer iframe. Each button posts the message the real form sends, so the launcher's
 * trusted-origin check passes offline.
 */
export default function GiveKudosFormStub(): JSX.Element {
	const [route] = useState(readRoute);
	const [message, setMessage] = useState('');
	const [lastPosted, setLastPosted] = useState<string | null>(null);
	const isInIframe = typeof window !== 'undefined' && window.parent !== window;

	const post = (event: MockEvent) => {
		window.parent.postMessage(serialiseMockEvent(event), window.location.origin);
		setLastPosted(event.id);
	};

	if (route.path.startsWith(KUDOS_PAGE_PREFIX)) {
		return (
			<Box xcss={styles.page}>
				<Stack space="space.200">
					<Heading size="large" as="h1">
						Kudos {route.path.slice(KUDOS_PAGE_PREFIX.length)} (offline stub)
					</Heading>
					<Text as="p">In Team Central, this link opens the kudos page.</Text>
				</Stack>
			</Box>
		);
	}

	return (
		<Box xcss={styles.page}>
			<Stack space="space.300">
				<Stack space="space.100">
					<Heading size="large" as="h1">
						Give kudos (offline stub)
					</Heading>
					<Text as="p">
						This page stands in for Team Central&apos;s give-kudos form. Each button posts the
						message the real form sends to the launcher.
					</Text>
					{!isInIframe && (
						<Text as="p" color="color.text.warning">
							Open this page from the GiveKudosLauncherMockEvents example. On its own, there is no
							launcher to post to.
						</Text>
					)}
				</Stack>

				<Stack space="space.100">
					<Heading size="xsmall" as="h2" id="give-kudos-stub-message-label">
						Message
					</Heading>
					<TextArea
						aria-labelledby="give-kudos-stub-message-label"
						value={message}
						onChange={(e) => {
							setMessage(e.currentTarget.value);
							// Like the real form, typing marks the form dirty.
							const dirtyEvent = mockEvents.find(({ id }) => id === 'dirty');
							if (dirtyEvent) {
								post(dirtyEvent);
							}
						}}
						placeholder="Type to mark the form dirty"
					/>
				</Stack>

				<Inline space="space.100" shouldWrap>
					{mockEvents.map((event) => (
						<Button
							key={event.id}
							appearance={event.id === 'kudos-created' ? 'primary' : 'default'}
							onClick={() => post(event)}
						>
							{`${event.label} (${event.id})`}
						</Button>
					))}
				</Inline>

				<Box role="status">
					<Text as="p">
						{lastPosted ? `Posted ${lastPosted} to the launcher.` : 'Nothing posted yet.'}
					</Text>
				</Box>

				<Box xcss={styles.section}>
					<Stack space="space.100">
						<Heading size="xsmall" as="h2">
							Query parameters from the launcher
						</Heading>
						{route.params.length === 0 ? (
							<Text as="p">None</Text>
						) : (
							route.params.map(([name, value]) => (
								<Text as="p" key={name}>
									<Text weight="bold">{name}</Text>: {value}
								</Text>
							))
						)}
					</Stack>
				</Box>
			</Stack>
		</Box>
	);
}
