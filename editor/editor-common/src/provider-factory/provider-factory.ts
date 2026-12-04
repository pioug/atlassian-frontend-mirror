import type { ProviderHandler, ProviderName, Providers, ProviderType } from './types';

// Ignored via go/ees005
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function isUndefined(x: any): x is undefined {
	return x === undefined;
}
export default class ProviderFactory {
	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	private providers: Map<string, Promise<any>> = new Map();
	/**
	 * Providers that are already resolved, by name. See `setResolvedProvider`.
	 *
	 * Kept apart from `providers` on purpose. Every existing consumer subscribes to a Promise and
	 * must keep receiving exactly that; a resolved provider is an addition that only code written
	 * for it reads.
	 *
	 * Created on first use. A factory that never registers a resolved provider stays structurally
	 * identical to one from before this existed, which consumers compare against.
	 */
	private resolvedProviders: Map<string, unknown> | undefined;
	private subscribers: Map<string, ProviderHandler[]> = new Map();

	static create(
		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		providers: Providers & { [key: string]: Promise<any> | undefined },
	): ProviderFactory {
		const providerFactory = new ProviderFactory();
		const keys = Object.keys(providers) as Array<ProviderName>;
		keys.forEach((name) => {
			providerFactory.setProvider(name, providers[name]);
		});
		return providerFactory;
	}

	destroy(): void {
		this.providers.clear();
		this.resolvedProviders = undefined;
		this.subscribers.clear();
	}

	isEmpty(): boolean {
		return !this.providers.size && !this.resolvedProviders?.size && !this.subscribers.size;
	}

	setProvider<T extends ProviderName>(name: T, provider?: ProviderType<T>): void {
		// Do not trigger notifyUpdate if provider is the same.
		if (this.providers.get(name) === provider) {
			return;
		}

		if (!isUndefined(provider)) {
			this.providers.set(name, provider);
		} else {
			this.providers.delete(name);
		}

		this.notifyUpdated(name, provider);
	}

	removeProvider<T extends string>(name: T | ProviderName): void {
		this.providers.delete(name);
		this.notifyUpdated(name);
	}

	/**
	 * Registers a provider that is available synchronously. Pass `undefined` to remove it.
	 *
	 * Intent: a provider set with `setProvider` is a Promise, so a consumer can only use it after a
	 * state update. That is one render too late for a server render and for the first client
	 * render. A product that has the provider in hand before rendering registers it here, and a
	 * consumer that supports it reads it during render with `getResolvedProvider`.
	 *
	 * This is opt-in and additive:
	 * - It does not replace, resolve or notify the Promise provider of the same name. Register
	 *   both: the Promise keeps serving everything the resolved provider declines, and every
	 *   consumer that does not know about resolved providers.
	 * - Nothing subscribes to it. Set it before the consumer renders (for example in the same
	 *   render that builds the factory); a later change is picked up on the consumer's next render
	 *   and does not trigger one.
	 * - With no resolved provider registered, behaviour is unchanged. The platform adds no feature
	 *   gate around this: whether to register one, and for whom, is the product's rollout decision.
	 *
	 * Today the only consumer is the renderer's `ExtensionRenderer`, for `extensionProvider`.
	 */
	setResolvedProvider<T extends ProviderName>(name: T, provider?: Awaited<ProviderType<T>>): void {
		if (isUndefined(provider)) {
			this.resolvedProviders?.delete(name);
			return;
		}

		if (!this.resolvedProviders) {
			this.resolvedProviders = new Map();
		}
		this.resolvedProviders.set(name, provider);
	}

	/**
	 * Returns the provider registered with `setResolvedProvider`, or `undefined`. Safe to call
	 * during render, on the server and on the client. Never returns the Promise provider.
	 */
	getResolvedProvider<T extends ProviderName>(name: T): Awaited<ProviderType<T>> | undefined {
		return this.resolvedProviders?.get(name) as Awaited<ProviderType<T>> | undefined;
	}

	subscribe<T extends string>(
		name: T,
		handler: ProviderHandler<typeof name>,
	): ProviderType<T> | undefined {
		const handlers = this.subscribers.get(name) || [];
		handlers.push(handler);

		this.subscribers.set(name, handlers);

		const provider = this.providers.get(name);

		if (provider) {
			handler(name as T, provider as ProviderType<T>);
		}

		return provider as ProviderType<T>;
	}

	unsubscribe<T extends string>(name: T, handler: ProviderHandler<typeof name>): void {
		const handlers = this.subscribers.get(name);
		if (!handlers) {
			return;
		}

		const index = handlers.indexOf(handler);

		if (index !== -1) {
			handlers.splice(index, 1);
		}

		if (handlers.length === 0) {
			this.subscribers.delete(name);
		} else {
			this.subscribers.set(name, handlers);
		}
	}

	unsubscribeAll<T extends string>(name: T | ProviderName): void {
		const handlers = this.subscribers.get(name);
		if (!handlers) {
			return;
		}

		this.subscribers.delete(name);
	}

	hasProvider<T extends string>(name: T | ProviderName): boolean {
		return this.providers.has(name);
	}

	notifyUpdated<T extends string>(name: T, provider?: ProviderType<typeof name>): void {
		const handlers = this.subscribers.get(name);
		if (!handlers) {
			return;
		}

		handlers.forEach((handler) => {
			handler(name, provider);
		});
	}
}
