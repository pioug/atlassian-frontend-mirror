import { bind } from 'bind-event-listener';

import { PressObserver } from '../../collector/press-observer';
import { dispatchInteraction } from '../_event-timing';

describe('PressObserver', () => {
	let reported: { pressStartedAt: number | undefined; timeStamp: number; type: string }[];
	let observer: PressObserver;

	beforeEach(() => {
		reported = [];
		observer = new PressObserver(
			() => {},
			(event, pressStartedAt) =>
				reported.push({ type: event.type, timeStamp: event.timeStamp, pressStartedAt }),
		);
		observer.start();
	});

	afterEach(() => {
		observer.stop();
	});

	it('reports the release of a key with when the key was pressed', () => {
		dispatchInteraction(document.body, 'keydown', 100, { code: 'Enter' });
		dispatchInteraction(document.body, 'keyup', 180, { code: 'Enter' });

		expect(reported).toEqual([{ type: 'keyup', timeStamp: 180, pressStartedAt: 100 }]);
	});

	it('reports every event that ends a pointer press with when the pointer went down', () => {
		dispatchInteraction(document.body, 'pointerdown', 100, { pointerId: 1 });
		dispatchInteraction(document.body, 'pointerup', 180, { pointerId: 1 });
		dispatchInteraction(document.body, 'click', 180, { pointerId: 1 });

		expect(reported).toEqual([
			{ type: 'pointerup', timeStamp: 180, pressStartedAt: 100 },
			{ type: 'click', timeStamp: 180, pressStartedAt: 100 },
		]);
	});

	it('tells the presses of different keys and pointers apart', () => {
		dispatchInteraction(document.body, 'keydown', 100, { code: 'ShiftLeft' });
		dispatchInteraction(document.body, 'keydown', 150, { code: 'KeyA' });
		dispatchInteraction(document.body, 'pointerdown', 160, { pointerId: 1 });
		dispatchInteraction(document.body, 'keyup', 200, { code: 'KeyA' });
		dispatchInteraction(document.body, 'keyup', 250, { code: 'ShiftLeft' });
		dispatchInteraction(document.body, 'pointerup', 260, { pointerId: 1 });

		expect(reported.map(({ pressStartedAt }) => pressStartedAt)).toEqual([150, 100, 160]);
	});

	it('takes the last repeat of a held key as the start of its press', () => {
		dispatchInteraction(document.body, 'keydown', 100, { code: 'KeyA' });
		dispatchInteraction(document.body, 'keydown', 600, { code: 'KeyA' });
		dispatchInteraction(document.body, 'keyup', 650, { code: 'KeyA' });

		expect(reported).toEqual([{ type: 'keyup', timeStamp: 650, pressStartedAt: 600 }]);
	});

	it('reports the start of every press, a repeat of a held key included', () => {
		const started: number[] = [];
		observer.stop();
		observer = new PressObserver(
			(event) => started.push(event.timeStamp),
			() => {},
		);
		observer.start();

		dispatchInteraction(document.body, 'keydown', 100, { code: 'KeyA' });
		dispatchInteraction(document.body, 'keydown', 600, { code: 'KeyA' });
		dispatchInteraction(document.body, 'pointerdown', 700, { pointerId: 1 });
		dispatchInteraction(document.body, 'keydown', 800, { code: 'KeyB', trusted: false });

		expect(started).toEqual([100, 600, 700]);
	});

	it('reports the end of a press whose start it did not see without a start', () => {
		dispatchInteraction(document.body, 'keyup', 100, { code: 'Enter' });
		dispatchInteraction(document.body, 'pointerup', 110, { pointerId: 1 });

		expect(reported).toEqual([
			{ type: 'keyup', timeStamp: 100, pressStartedAt: undefined },
			{ type: 'pointerup', timeStamp: 110, pressStartedAt: undefined },
		]);
	});

	it('reports nothing for the click a key makes, which no pointer pressed', () => {
		dispatchInteraction(document.body, 'click', 100, { pointerId: -1 });

		expect(reported).toEqual([]);
	});

	it('reports nothing for an event that names no key or pointer', () => {
		dispatchInteraction(document.body, 'keydown', 100);
		dispatchInteraction(document.body, 'keyup', 180);

		expect(reported).toEqual([]);
	});

	it('takes no start of a press from an event a script dispatched', () => {
		dispatchInteraction(document.body, 'keydown', 100, { code: 'Enter', trusted: false });
		dispatchInteraction(document.body, 'keyup', 180, { code: 'Enter' });

		expect(reported).toEqual([{ type: 'keyup', timeStamp: 180, pressStartedAt: undefined }]);
	});

	it('reports no end a script dispatched', () => {
		dispatchInteraction(document.body, 'keydown', 100, { code: 'Enter' });
		dispatchInteraction(document.body, 'keyup', 180, { code: 'Enter', trusted: false });

		expect(reported).toEqual([]);
	});

	it('reports an event a handler of the page stopped', () => {
		const unbind = bind(document.body, {
			type: 'keyup',
			listener: (event) => event.stopPropagation(),
		});

		dispatchInteraction(document.body, 'keydown', 100, { code: 'Enter' });
		dispatchInteraction(document.body, 'keyup', 180, { code: 'Enter' });
		unbind();

		expect(reported).toHaveLength(1);
	});

	it('reports once when started twice', () => {
		observer.start();

		dispatchInteraction(document.body, 'keydown', 100, { code: 'Enter' });
		dispatchInteraction(document.body, 'keyup', 180, { code: 'Enter' });

		expect(reported).toHaveLength(1);
	});

	it('reports nothing once stopped', () => {
		dispatchInteraction(document.body, 'keydown', 100, { code: 'Enter' });
		observer.stop();
		dispatchInteraction(document.body, 'keyup', 180, { code: 'Enter' });

		expect(reported).toEqual([]);
	});

	it('knows a press held through a restart', () => {
		dispatchInteraction(document.body, 'keydown', 100, { code: 'Enter' });
		observer.stop();
		observer.start();
		dispatchInteraction(document.body, 'keyup', 180, { code: 'Enter' });

		expect(reported).toEqual([{ type: 'keyup', timeStamp: 180, pressStartedAt: 100 }]);
	});
});
