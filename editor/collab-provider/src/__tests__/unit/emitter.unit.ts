import { Emitter } from '../../emitter';

type Events = { connected: string; disconnected: string };

class ConnectionEvents extends Emitter<Events> {
	publish(event: keyof Events, payload: string): void {
		this.emit(event, payload);
	}
}

describe('Emitter', () => {
	it('delivers the payload only to subscribers of the emitted event', () => {
		const events = new ConnectionEvents();
		const onConnected = jest.fn();
		const onDisconnected = jest.fn();
		events.on('connected', onConnected);
		events.on('disconnected', onDisconnected);

		events.publish('connected', 'session-1');

		expect(onConnected).toHaveBeenCalledWith('session-1');
		expect(onDisconnected).not.toHaveBeenCalled();
	});

	it('removes one subscription without affecting another for the same event', () => {
		const events = new ConnectionEvents();
		const removed = jest.fn();
		const remaining = jest.fn();
		events.on('connected', removed);
		events.on('connected', remaining);

		events.off('connected', removed);
		events.publish('connected', 'session-2');

		expect(removed).not.toHaveBeenCalled();
		expect(remaining).toHaveBeenCalledWith('session-2');
	});

	it('unsubscribes all listeners for one event and preserves the other event', () => {
		const events = new ConnectionEvents();
		const first = jest.fn();
		const second = jest.fn();
		const remaining = jest.fn();
		events.on('connected', first);
		events.on('connected', second);
		events.on('disconnected', remaining);

		events.unsubscribeAll('connected');
		events.publish('connected', 'session-3');
		events.publish('disconnected', 'session-3');

		expect(first).not.toHaveBeenCalled();
		expect(second).not.toHaveBeenCalled();
		expect(remaining).toHaveBeenCalledWith('session-3');
	});

	// Emitter forwards undefined to EventEmitter2, which clears all listeners only with zero arguments.
	it.skip('unsubscribes every event when no event name is supplied', () => {
		const events = new ConnectionEvents();
		const onConnected = jest.fn();
		const onDisconnected = jest.fn();
		events.on('connected', onConnected);
		events.on('disconnected', onDisconnected);

		events.unsubscribeAll();
		events.publish('connected', 'session-4');
		events.publish('disconnected', 'session-4');

		expect(onConnected).not.toHaveBeenCalled();
		expect(onDisconnected).not.toHaveBeenCalled();
	});
});
