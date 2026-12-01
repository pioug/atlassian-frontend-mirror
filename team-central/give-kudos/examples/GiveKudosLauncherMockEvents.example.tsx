/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { useCallback, useEffect, useRef, useState } from 'react';

import Button from '@atlaskit/button/default/button';
import { cssMap, jsx } from '@atlaskit/css';
import Flag from '@atlaskit/flag/flag';
import { FlagGroup } from '@atlaskit/flag/flag-group';
import Heading from '@atlaskit/heading/heading';
import StatusErrorIcon from '@atlaskit/icon/core/status-error';
import StatusSuccessIcon from '@atlaskit/icon/core/status-success';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { Text } from '@atlaskit/primitives/compiled/text';
import { token } from '@atlaskit/tokens';
import { selectField, toggleField } from '@atlassian/teams-app-internal-playground/fields';
import { Playground } from '@atlassian/teams-app-internal-playground/playground';
import type { Config as PlaygroundConfig } from '@atlassian/teams-app-internal-playground/types';

import {
	type Flag as KudosFlag,
	type FlagEvent,
	type KudosRecipient,
	KudosType,
	type PrepopulateRecipientsVia,
} from '../src/types';
import GiveKudosLauncher from '../src/ui/GiveKudosLauncher/main';
import {
	FORM_STUB_VIEWER_PATH,
	MOCK_CLOUD_ID,
	type MockEvent,
	mockEvents,
	serialiseMockEvent,
} from './mocks/mock-events';

const styles = cssMap({
	page: {
		paddingTop: token('space.200'),
		paddingRight: token('space.200'),
		paddingBottom: token('space.200'),
		paddingLeft: token('space.200'),
	},
});

const RECIPIENTS = {
	none: undefined,
	individual: { type: KudosType.INDIVIDUAL, recipientId: 'mock-user-id-1' },
	team: { type: KudosType.TEAM, recipientId: 'mock-team-id-1' },
} satisfies Record<string, KudosRecipient | undefined>;

const PREPOPULATE_RECIPIENTS_VIA = {
	none: undefined,
	project: {
		entityType: 'PROJECT',
		entityARI: 'ari:cloud:townsquare:mock-site-id:project/mock-project-id',
	},
	goal: {
		entityType: 'GOAL',
		entityARI: 'ari:cloud:townsquare:mock-site-id:goal/mock-goal-id',
	},
} satisfies Record<string, PrepopulateRecipientsVia | undefined>;

const config = {
	fields: [
		toggleField({
			id: 'is-actions-enabled',
			label: 'isActionsEnabled',
			description: 'Adds the "View kudos" link action to the success flag.',
			type: 'toggle',
			defaultValue: true,
		}),
		selectField({
			id: 'recipient',
			label: 'recipient',
			type: 'select',
			defaultValue: 'none',
			options: [
				{ label: 'None', value: 'none' },
				{ label: 'Individual', value: 'individual' },
				{ label: 'Team', value: 'team' },
			],
		}),
		selectField({
			id: 'prepopulate-recipients-via',
			label: 'prepopulateRecipientsVia',
			type: 'select',
			defaultValue: 'none',
			options: [
				{ label: 'None', value: 'none' },
				{ label: 'Project', value: 'project' },
				{ label: 'Goal', value: 'goal' },
			],
		}),
	],
} satisfies PlaygroundConfig;

/** Long enough for the drawer's open animation to show in a recording. */
const OPEN_THEN_POST_DELAY_MS = 600;

const describeElement = (element: Element | null): string => {
	if (!element || element === element.ownerDocument.body) {
		return 'Nothing (document body)';
	}
	const name =
		element.getAttribute('aria-label') ??
		element.getAttribute('title') ??
		element.textContent?.trim().slice(0, 60) ??
		'';
	return `${name} <${element.tagName.toLowerCase()}>`;
};

type MockEventsPreviewProps = {
	isActionsEnabled: boolean;
	recipient: KudosRecipient | undefined;
	prepopulateRecipientsVia: PrepopulateRecipientsVia | undefined;
};

function MockEventsPreview({
	isActionsEnabled,
	recipient,
	prepopulateRecipientsVia,
}: MockEventsPreviewProps) {
	const triggerRef = useRef<HTMLButtonElement>(null);
	const flagCount = useRef(0);
	const [isOpen, setIsOpen] = useState(false);
	const [pendingEvent, setPendingEvent] = useState<MockEvent | null>(null);
	const [flags, setFlags] = useState<KudosFlag[]>([]);
	const [log, setLog] = useState<string[]>([]);
	const [focusedElement, setFocusedElement] = useState('Nothing (document body)');

	// The launcher only trusts messages from the origin of `teamCentralBaseUrl`. Pointing it at this
	// server's Workbench viewer makes both the stub form in its iframe and this page trusted. The
	// trailing `#` moves the launcher's `/give-kudos?…` suffix into the hash, which the viewer
	// ignores and the stub reads.
	const [teamCentralBaseUrl] = useState(() =>
		typeof window === 'undefined' ? '' : `${window.location.origin}${FORM_STUB_VIEWER_PATH}#`,
	);

	const appendLog = useCallback((entry: string) => {
		setLog((current) => [entry, ...current].slice(0, 8));
	}, []);

	// Shows where focus lands, so focus moving to the back button and back to the trigger can be
	// seen in a screenshot or recording.
	useEffect(() => {
		const updateFocusedElement = () => {
			window.setTimeout(() => setFocusedElement(describeElement(document.activeElement)), 0);
		};
		document.addEventListener('focusin', updateFocusedElement);
		document.addEventListener('focusout', updateFocusedElement);
		return () => {
			document.removeEventListener('focusin', updateFocusedElement);
			document.removeEventListener('focusout', updateFocusedElement);
		};
	}, []);

	// The drawer covers this page, so these buttons open it first and then post the message.
	useEffect(() => {
		if (!isOpen || !pendingEvent) {
			return;
		}
		const timer = window.setTimeout(() => {
			window.postMessage(serialiseMockEvent(pendingEvent), window.location.origin);
			appendLog(`This page posted ${pendingEvent.id}`);
			setPendingEvent(null);
		}, OPEN_THEN_POST_DELAY_MS);
		return () => window.clearTimeout(timer);
	}, [isOpen, pendingEvent, appendLog]);

	const addFlag = useCallback(
		(flag: KudosFlag) => {
			flagCount.current += 1;
			// The launcher reuses ids per kudos, so make them unique to allow repeat sends.
			setFlags((current) => [{ ...flag, id: `${flag.id}-${flagCount.current}` }, ...current]);
			appendLog(`addFlag: ${flag.type} flag`);
		},
		[appendLog],
	);

	const dismissFlag = useCallback((id: string | number) => {
		setFlags((current) => current.filter((flag) => flag.id !== id));
	}, []);

	return (
		<Box xcss={styles.page}>
			<Stack space="space.300">
				<Inline>
					<Button ref={triggerRef} appearance="primary" onClick={() => setIsOpen(true)}>
						Give kudos
					</Button>
				</Inline>

				<Stack space="space.100">
					<Heading size="xsmall" as="h2">
						Open the drawer, then post a message from this page
					</Heading>
					<Inline space="space.100" shouldWrap>
						{mockEvents.map((event) => (
							<Button
								key={event.id}
								onClick={() => {
									setPendingEvent(event);
									setIsOpen(true);
								}}
							>
								{`Open and post ${event.id}`}
							</Button>
						))}
					</Inline>
				</Stack>

				<Text as="p">Focused element: {focusedElement}</Text>

				<Stack space="space.050">
					<Heading size="xsmall" as="h2">
						Callbacks, newest first
					</Heading>
					<Box role="log">
						{log.length === 0 ? (
							<Text as="p">None yet</Text>
						) : (
							log.map((entry, index) => (
								// eslint-disable-next-line react/no-array-index-key -- entries are append-only text
								<Text as="p" key={`${index}-${entry}`}>
									{entry}
								</Text>
							))
						)}
					</Box>
				</Stack>
			</Stack>

			<GiveKudosLauncher
				testId="giveKudosLauncher"
				isOpen={isOpen}
				onClose={() => {
					setIsOpen(false);
					appendLog('onClose');
				}}
				onCloseComplete={() => appendLog('onCloseComplete')}
				onCreateKudosSuccess={(flagEvent: FlagEvent) =>
					appendLog(`onCreateKudosSuccess: ${flagEvent.eventType} ${flagEvent.kudosUuid ?? ''}`)
				}
				analyticsSource="give-kudos-mock-events-example"
				teamCentralBaseUrl={teamCentralBaseUrl}
				cloudId={MOCK_CLOUD_ID}
				addFlag={addFlag}
				isActionsEnabled={isActionsEnabled}
				recipient={recipient}
				prepopulateRecipientsVia={prepopulateRecipientsVia}
				triggerRef={triggerRef}
			/>

			{/* Flags stay until dismissed, so they can be screenshotted. */}
			<FlagGroup onDismissed={dismissFlag}>
				{flags.map(({ id, title, description, actions, type }) => (
					<Flag
						key={id}
						id={id}
						title={title}
						description={description}
						actions={actions}
						icon={
							type === 'error' ? (
								<StatusErrorIcon label="Error" color={token('color.icon.danger')} />
							) : (
								<StatusSuccessIcon label="Success" color={token('color.icon.success')} />
							)
						}
					/>
				))}
			</FlagGroup>
		</Box>
	);
}

/**
 * Previews every state of the give-kudos launcher offline. The drawer's iframe loads a same-origin
 * stub form (`GiveKudosFormStub`) whose buttons post the messages Team Central's form sends.
 */
export default function GiveKudosLauncherMockEventsExample(): JSX.Element {
	return (
		<Playground config={config}>
			{({ isActionsEnabled, recipient, prepopulateRecipientsVia }) => (
				<MockEventsPreview
					isActionsEnabled={isActionsEnabled}
					recipient={RECIPIENTS[recipient]}
					prepopulateRecipientsVia={PREPOPULATE_RECIPIENTS_VIA[prepopulateRecipientsVia]}
				/>
			)}
		</Playground>
	);
}
