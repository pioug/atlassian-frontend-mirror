/* eslint-disable @atlaskit/design-system/no-html-button */
import React, { useContext, useEffect, useRef, useState } from 'react';

import { bind } from 'bind-event-listener';

import InteractionContext from '@atlaskit/interaction-context';
import { getConfig, setUFOConfig } from '@atlaskit/react-ufo/config';
import { getActiveTraceHttpRequestHeaders } from '@atlaskit/react-ufo/get-active-trace-http-request-headers';
import UFOSegment from '@atlaskit/react-ufo/ufo-segment';

import { getActiveInteraction } from '../src/interaction-metrics';

function PressTargets() {
	const context = useContext(InteractionContext);
	const openButton = useRef<HTMLButtonElement>(null);
	const nativeTraceId = useRef<string | undefined>(undefined);
	const outerCaptureId = useRef<string | undefined>(undefined);
	const [result, setResult] = useState('Waiting for click');

	useEffect(() => {
		const button = openButton.current;
		if (button) {
			return bind(button, {
				type: 'click',
				listener: () => {
					nativeTraceId.current = getActiveTraceHttpRequestHeaders()?.['X-B3-TraceId'];
				},
			});
		}
	}, []);

	return (
		<main>
			{/* The container observes the children's clicks without adding its own UI action. */}
			<div
				role="none"
				onClickCapture={(event) =>
					context?.tracePress('outer-press', event.timeStamp, { pending: true })
				}
				onClick={(event) => context?.confirmPendingPress?.('outer-press', event.timeStamp)}
			>
				<button
					ref={openButton}
					type="button"
					onClickCapture={(event) =>
						context?.tracePress('inner-press', event.timeStamp, { pending: true })
					}
					onClick={(event) => {
						context?.confirmPendingPress?.('inner-press', event.timeStamp);
						const confirmed = getActiveInteraction();
						setResult(
							confirmed?.ufoName === 'inner-press' &&
								nativeTraceId.current &&
								confirmed.trace?.traceId === nativeTraceId.current
								? 'Confirmed the native listener trace'
								: 'Trace missing or replaced',
						);
					}}
				>
					Open popup
				</button>
				<button
					type="button"
					onClick={(event) => {
						event.stopPropagation();
						const pendingId = getActiveInteraction()?.id;
						setTimeout(() => {
							setResult(
								pendingId && !getActiveInteraction()
									? 'Discarded the pending press'
									: 'Pending press was not discarded',
							);
						}, 0);
					}}
				>
					Stop propagation
				</button>
			</div>
			{/* Intentionally nest native buttons in this client-rendered event test. */}
			<button
				type="button"
				aria-label="Outer button"
				onClickCapture={(event) => {
					context?.tracePress('outer-press', event.timeStamp, { pending: true });
					outerCaptureId.current = getActiveInteraction()?.id;
				}}
				onClick={(event) => {
					context?.confirmPendingPress?.('outer-press', event.timeStamp);
					setResult('Outer button handled the click');
				}}
			>
				Outer button{' '}
				<button
					type="button"
					onClickCapture={(event) =>
						context?.tracePress('inner-press', event.timeStamp, { pending: true })
					}
					onClick={(event) => {
						const pending = getActiveInteraction();
						const renamedInCapture = pending?.ufoName === 'inner-press' && pending.pendingPress;
						context?.confirmPendingPress?.('inner-press', event.timeStamp);
						event.stopPropagation();

						const confirmed = getActiveInteraction();
						setResult(
							renamedInCapture &&
								confirmed?.ufoName === 'inner-press' &&
								confirmed.id === outerCaptureId.current &&
								!confirmed.pendingPress
								? 'Nested button confirmed the press and stopped propagation'
								: 'Nested button did not confirm the pending press',
						);
					}}
				>
					Nested button
				</button>
			</button>
			<output>{result}</output>
		</main>
	);
}

export default function Example(): React.JSX.Element {
	useEffect(() => {
		const config = getConfig();
		if (config) {
			setUFOConfig({ ...config, rates: { ...config.rates, 'inner-press': 1, 'outer-press': 1 } });
			return () => setUFOConfig(config);
		}
	}, []);

	return (
		<UFOSegment name="pending-press">
			<PressTargets />
		</UFOSegment>
	);
}
