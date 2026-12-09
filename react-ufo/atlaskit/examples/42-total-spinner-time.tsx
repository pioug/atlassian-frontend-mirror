/* eslint-disable @atlaskit/design-system/no-html-button */
/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { type MouseEvent, useEffect, useRef, useState } from 'react';

import { css, jsx } from '@compiled/react';

import UFOLoadHold from '@atlaskit/react-ufo/load-hold';
import { beginUFOPreloadHold } from '@atlaskit/react-ufo/preload-hold';
import traceUFOPress from '@atlaskit/react-ufo/trace-press';
import UFOSegment from '@atlaskit/react-ufo/ufo-segment';

import type { SpinnerInterval } from '../src/common/react-ufo-payload-schema';

const scenarios = [
	{ name: 'Skeleton: No preload', cue: 'skeleton' },
	{ name: 'Spinner: Delayed', cue: 'spinner', delay: 300 },
	{ name: 'Silent: No visual cue' },
	{ name: 'Skeleton: Pending preload', cue: 'skeleton', preload: 'pending' },
	{ name: 'Skeleton: Completed preload', preload: 'completed' },
	{ name: 'Spinner and skeleton: Overlapping', cue: 'skeleton', overlap: true },
	{ name: 'Skeleton: Interrupted', cue: 'skeleton', interrupt: true },
] as const;

type Scenario = {
	name: string;
	cue?: 'skeleton' | 'spinner';
	delay?: number;
	preload?: 'pending' | 'completed';
	overlap?: boolean;
	interrupt?: boolean;
};

type Measurement = {
	'metric:tst'?: number;
	customData?: Array<{ data: { spinnerInfo?: SpinnerInterval[] } }>;
	abortReason?: string;
};

type TestPayload = {
	attributes: {
		properties: {
			interactionMetrics?: Measurement;
			'experience:name'?: string;
		};
	};
};

const skeleton = css({
	width: '200px',
	height: '12px',
	marginBlock: '8px',
	borderRadius: '4px',
	backgroundColor: 'currentColor',
	opacity: 0.22,
});

const experienceName = 'example-total-spinner-time';
const interruptExperience = 'example-total-spinner-time-interrupt';

const getPayloads = () =>
	(window as Window & { __websiteReactUfo?: TestPayload[] }).__websiteReactUfo ?? [];

export default function Example(): React.JSX.Element {
	const [active, setActive] = useState<Scenario>();
	const [visible, setVisible] = useState(false);
	const [secondCue, setSecondCue] = useState(false);
	const [measurement, setMeasurement] = useState<Measurement>();
	const [startIndex, setStartIndex] = useState<number>();
	const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
	const releasePreload = useRef<() => void>();

	useEffect(() => {
		return () => {
			timers.current.forEach(clearTimeout);
			releasePreload.current?.();
		};
	}, []);

	useEffect(() => {
		if (startIndex === undefined) {
			return;
		}
		const timer = setInterval(() => {
			const result = getPayloads()
				.slice(startIndex)
				.find((entry) => entry.attributes.properties['experience:name'] === experienceName)
				?.attributes.properties.interactionMetrics;
			if (result) {
				setMeasurement(result);
				setStartIndex(undefined);
			}
		}, 100);
		return () => clearInterval(timer);
	}, [startIndex]);

	const schedule = (callback: () => void, delay: number) => {
		timers.current.push(setTimeout(callback, delay));
	};

	const start = (event: MouseEvent<HTMLButtonElement>, scenario: Scenario) => {
		timers.current = [];
		releasePreload.current = undefined;
		setStartIndex(getPayloads().length);
		setMeasurement(undefined);
		if (scenario.preload) {
			releasePreload.current = beginUFOPreloadHold({ name: experienceName, source: 'example' });
			if (scenario.preload === 'completed') {
				releasePreload.current();
			}
		}
		traceUFOPress(experienceName, event.nativeEvent);
		if (scenario.preload === 'completed') {
			return;
		}
		setActive(scenario);
		setVisible(!!scenario.cue && !scenario.delay);
		setSecondCue(false);
		if (scenario.delay) {
			schedule(() => setVisible(true), scenario.delay);
		}
		if (scenario.overlap) {
			schedule(() => setSecondCue(true), 200);
			schedule(() => setVisible(false), 550);
		}
		schedule(
			() => {
				releasePreload.current?.();
				setActive(undefined);
			},
			scenario.interrupt ? 2500 : 800,
		);
	};

	const interrupt = (event: MouseEvent<HTMLButtonElement>) => {
		traceUFOPress(interruptExperience, event.nativeEvent);
		timers.current.forEach(clearTimeout);
		timers.current = [];
		releasePreload.current?.();
		setActive(undefined);
	};

	return (
		<UFOSegment name="total-spinner-time">
			<main>
				<h2>Total Spinner Time</h2>
				<p>
					Enable <code>platform_ufo_loading_state_tst</code> and{' '}
					<code>platform_ufo_preload_hold_adoption</code> in Workbench.
				</p>
				<ul>
					{scenarios.map((scenario) => (
						<li key={scenario.name}>
							<button
								disabled={startIndex !== undefined}
								onClick={(event) => start(event, scenario)}
								type="button"
							>
								{scenario.name}
							</button>
						</li>
					))}
				</ul>
				{active?.interrupt ? (
					<button onClick={interrupt} type="button">
						Interrupt with another interaction
					</button>
				) : null}
				{active ? (
					<div>
						<UFOLoadHold name="load-fields" type="network" isVisualHold={active.cue !== undefined}>
							{visible &&
								(active.cue === 'skeleton' ? (
									<div role="status" aria-label="Loading issue fields">
										<div css={skeleton} />
										<div css={skeleton} />
									</div>
								) : (
									<progress aria-label="Loading issue fields" />
								))}
						</UFOLoadHold>
						{active.overlap ? (
							<UFOLoadHold name="load-editor" type="bundle" isVisualHold>
								{secondCue ? <progress aria-label="Loading editor" /> : null}
							</UFOLoadHold>
						) : null}
					</div>
				) : null}
				{measurement ? (
					<pre aria-label="Raw UFO measurement">
						{JSON.stringify(
							{
								'metric:tst': measurement['metric:tst'] ?? 'Not reported',
								spinnerInfo: measurement.customData?.find((entry) => entry.data.spinnerInfo)?.data
									.spinnerInfo,
								abortReason: measurement.abortReason,
							},
							null,
							2,
						)}
					</pre>
				) : null}
			</main>
		</UFOSegment>
	);
}
