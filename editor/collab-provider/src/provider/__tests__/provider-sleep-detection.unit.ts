import { replaceRaf } from 'raf-stub';

import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { Node } from '@atlaskit/editor-prosemirror/model';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';

import AnalyticsHelper from '../../analytics/analytics-helper';
import { Channel } from '../../channel';
import { DocumentService } from '../../document/document-service';
import { CatchupEventReason } from '../../helpers/const';
import { createSocketIOCollabProvider } from '../../socket-io-provider';
import { getMaxGapSince } from '../sleep-detector';

replaceRaf();

function advanceAnimationFrame(): void {
	const frame = requestAnimationFrame;
	if ('step' in frame && typeof frame.step === 'function') {
		frame.step();
		return;
	}
	throw new Error('Expected the requestAnimationFrame test stub');
}

function getDocumentService(
	provider: ReturnType<typeof createSocketIOCollabProvider>,
): DocumentService {
	const service = provider['documentService'];
	if (!(service instanceof DocumentService)) {
		throw new Error('Expected an editing provider with a document service');
	}
	return service;
}

jest.mock('lodash/throttle', () => jest.fn((fn) => fn));

jest.mock('../commit-step');

jest.mock('../sleep-detector', () => ({
	acquireSleepDetector: jest.fn(() => jest.fn()),
	getMaxGapSince: jest.fn(() => 0),
	onSuspension: jest.fn(() => jest.fn()),
}));

jest.mock('../../channel', () => {
	const events = new Map<string, (...args: any) => {}>();

	function Channel() {
		return {
			emit: (event: string, ...args: any[]) => {
				const handler = events.get(event);
				if (handler) {
					handler(...args);
				}
			},
			on: jest.fn().mockImplementation(function (this: any, eventName, callback) {
				events.set(eventName, callback);
				// Ignored via go/ees005
				// eslint-disable-next-line no-invalid-this
				return this;
			}),
			connect: jest.fn(),
			broadcast: () => jest.fn(),
			fetchCatchupv2: () => jest.fn(),
			sendMetadata: () => jest.fn(),
			fetchReconcile: () => jest.fn(),
			disconnect: jest.fn(),
			getConnected: () => true,
		};
	}
	return {
		Channel,
	};
});

const OUT_OF_SYNC_PERIOD = 3000;
const SUSPENSION = 10 * 60 * 1000;

const testProviderConfig = {
	url: `http://provider-url:66661`,
	documentAri: 'ari:cloud:confluence:ABC:page/testpage',
};

const editorState: any = {
	plugins: [
		{
			key: 'collab$',
			spec: {
				config: {
					clientID: 'some-random-prosemirror-client-Id',
				},
			},
		},
	],
	collab: {
		steps: [],
		origins: [],
		version: 0,
	},
	doc: Node.fromJSON(defaultSchema, {
		type: 'doc',
		content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hello, World!' }] }],
	}),
};

describe('sleep detection on reconnect', () => {
	let channel: any;
	let provider: ReturnType<typeof createSocketIOCollabProvider>;
	let catchup: jest.Mock;

	beforeEach(() => {
		channel = new Channel(
			{
				...testProviderConfig,
				createSocket: () => {
					throw new Error('Unexpected socket connection in the channel mock');
				},
			},
			new AnalyticsHelper(testProviderConfig.documentAri),
		);
		provider = createSocketIOCollabProvider(testProviderConfig);
		provider.initialize(() => editorState);
		catchup = jest.fn();
		jest.spyOn(getDocumentService(provider), 'throttledCatchupv2').mockImplementation(catchup);
	});

	afterEach(() => {
		provider.destroy();
		jest.restoreAllMocks();
		jest.clearAllMocks();
	});

	const reportSleepDuration = (duration: number) => {
		jest.mocked(getMaxGapSince).mockReturnValue(duration);
	};

	const disconnectFor = (duration: number) => {
		jest.spyOn(Date, 'now').mockReturnValueOnce(Date.now() - duration);
		channel.emit('disconnect', { reason: 'Testing' });
	};

	const reconnect = (initialized = true) => {
		channel.emit('connected', { sid: 'pweq3Q7NOPY4y88QAGyr', initialized });
		advanceAnimationFrame();
	};

	it('catches up when a suspension is detected but the disconnect looks brief', () => {
		mockExpDisabled('platform_editor_agent_be_streaming');
		reportSleepDuration(SUSPENSION);
		disconnectFor(300);
		reconnect();

		expect(catchup).toHaveBeenCalledWith(
			CatchupEventReason.RECONNECTED,
			expect.objectContaining({ disconnectionPeriodSeconds: SUSPENSION / 1000 }),
			expect.anything(),
		);
	});

	it('does not catch up on a brief disconnect with no suspension', () => {
		mockExpDisabled('platform_editor_agent_be_streaming');
		reportSleepDuration(1000);
		disconnectFor(300);
		reconnect();

		expect(catchup).not.toHaveBeenCalled();
	});

	it('still catches up on a long disconnect', () => {
		mockExpDisabled('platform_editor_agent_be_streaming');
		reportSleepDuration(1000);
		disconnectFor(5000);
		reconnect();

		expect(catchup).toHaveBeenCalledWith(
			CatchupEventReason.RECONNECTED,
			expect.objectContaining({ disconnectionPeriodSeconds: 5 }),
			expect.anything(),
		);
	});

	it('advances its watermark once reconnected so a suspension is not counted twice', () => {
		mockExpDisabled('platform_editor_agent_be_streaming');
		reportSleepDuration(SUSPENSION);
		disconnectFor(300);
		reconnect();
		const watermarkAfterReconnect = Date.now();

		disconnectFor(300);
		reconnect();

		const lastWatermark = jest.mocked(getMaxGapSince).mock.calls.at(-1)?.[0];
		expect(lastWatermark).toBeGreaterThanOrEqual(watermarkAfterReconnect);
	});

	it('does not catch up on an initial connection', () => {
		mockExpDisabled('platform_editor_agent_be_streaming');
		reportSleepDuration(SUSPENSION);
		reconnect(false);

		expect(catchup).not.toHaveBeenCalled();
	});

	it('does not catch up when there was no disconnect', () => {
		mockExpDisabled('platform_editor_agent_be_streaming');
		reportSleepDuration(SUSPENSION);
		reconnect();

		expect(catchup).not.toHaveBeenCalled();
	});

	it('catches up when the disconnect alone already reaches the out of sync period', () => {
		mockExpDisabled('platform_editor_agent_be_streaming');
		reportSleepDuration(SUSPENSION);
		disconnectFor(OUT_OF_SYNC_PERIOD);
		reconnect();

		expect(catchup).toHaveBeenCalled();
	});

	it('does not catch up when the suspension is just under the out of sync period', () => {
		mockExpDisabled('platform_editor_agent_be_streaming');
		reportSleepDuration(OUT_OF_SYNC_PERIOD - 1);
		disconnectFor(300);
		reconnect();

		expect(catchup).not.toHaveBeenCalled();
	});
});
