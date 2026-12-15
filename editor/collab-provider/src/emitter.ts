import { EventEmitter2 } from 'eventemitter2';

// Ignored via go/ees005
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export class Emitter<T = any> {
	private eventEmitter: EventEmitter2 = new EventEmitter2();

	/**
	 * Emit events to subscribers
	 */
	protected emit<K extends Extract<keyof T, string>>(evt: K, data: T[K]): this {
		this.eventEmitter.emit(evt, data);
		return this;
	}

	/**
	 * Subscribe to events emitted by this provider
	 */
	on<K extends Extract<keyof T, string>>(evt: K, handler: (args: T[K]) => void): this {
		this.eventEmitter.on(evt, handler);
		return this;
	}

	/**
	 * Unsubscribe from events emitted by this provider
	 */
	off<K extends Extract<keyof T, string>>(evt: K, handler: (args: T[K]) => void): this {
		this.eventEmitter.off(evt, handler);
		return this;
	}

	/**
	 * Unsubscribe from all events emitted by this provider.
	 */
	unsubscribeAll<K extends Extract<keyof T, string>>(evt?: K): this {
		this.eventEmitter.removeAllListeners(evt);
		return this;
	}
}
