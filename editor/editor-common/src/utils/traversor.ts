// Ignored via go/ees005
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type SubscriberCallback = (node: any) => void;

class ADFTraversor {
	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	private doc: any;
	private subscribers = new Map<string, SubscriberCallback[]>();

	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	constructor(doc: any) {
		this.doc = doc;
	}

	public subscribe(type: string, callback: SubscriberCallback): void {
		const callbacks = this.subscribers.get(type);
		if (!callbacks) {
			this.subscribers.set(type, [callback]);
		} else {
			callbacks.push(callback);
		}
	}

	public exec(): void {
		if (!this.doc || !Array.isArray(this.doc.content)) {
			return;
		}

		let candidates = this.doc.content.slice(0);
		while (candidates.length) {
			const node = candidates.shift();
			if (Array.isArray(node.content)) {
				candidates = candidates.concat(node.content);
			}
			const callbacks = this.subscribers.get(node.type);
			if (!callbacks) {
				continue;
			}

			for (let i = 0; i < callbacks.length; i++) {
				// @ts-expect-error TS2722 (FUN-1770 migration; preserve existing behavior)
				callbacks[i](node);
			}
		}
	}
}

export default ADFTraversor;
