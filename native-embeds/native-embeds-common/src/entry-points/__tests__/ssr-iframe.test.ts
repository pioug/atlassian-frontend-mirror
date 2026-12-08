import {
	adoptSsrIframe,
	findSsrHostClientId,
	findSsrIframe,
	getSsrEmbedChildClientId,
	getSsrEmbedHostClientId,
	getSsrIframeBridgeIds,
	parkSsrIframe,
	releaseSsrIframe,
	reparkSsrIframe,
	resetSsrIframeRegistryForTests,
	SSR_IFRAME_ATTR,
	SSR_IFRAME_CHILD_ID_ATTR,
	SSR_IFRAME_HEIGHT_ATTR,
	SSR_IFRAME_HOST_ID_ATTR,
	SSR_IFRAME_PARKING_SLOT_ATTR,
	SSR_IFRAME_REPARK_TIMEOUT_MS,
	SSR_IFRAME_WIDTH_ATTR,
} from '../ssr-iframe';

type WithMoveBefore = { moveBefore?: (node: Node, child: Node | null) => void };

const renderSsrIframe = (macroId: string) => {
	const placeholder = document.createElement('div');
	const iframe = document.createElement('iframe');
	iframe.title = 'Embedded whiteboard';
	iframe.setAttribute(SSR_IFRAME_ATTR, macroId);
	iframe.setAttribute(SSR_IFRAME_CHILD_ID_ATTR, getSsrEmbedChildClientId(macroId));
	iframe.setAttribute(SSR_IFRAME_HOST_ID_ATTR, getSsrEmbedHostClientId('123'));
	placeholder.appendChild(iframe);
	document.body.appendChild(placeholder);
	return { placeholder, iframe };
};

describe('ssr-iframe', () => {
	const proto = Element.prototype as unknown as WithMoveBefore;
	const original = proto.moveBefore;

	beforeEach(() => {
		// jsdom has no moveBefore; emulate it with insertBefore (which jsdom does not reload).
		proto.moveBefore = function (this: Element, node: Node, child: Node | null) {
			this.insertBefore(node, child);
		};
	});

	afterEach(() => {
		proto.moveBefore = original;
		resetSsrIframeRegistryForTests();
		document.body.innerHTML = '';
	});

	it('derives deterministic bridge IDs', () => {
		expect(getSsrEmbedChildClientId('m1')).toBe(getSsrEmbedChildClientId('m1'));
		expect(getSsrEmbedHostClientId('42')).toBe('native-embed-ssr-host-42');
	});

	it('finds an SSR iframe in its placeholder and reads its bridge IDs', () => {
		const { iframe } = renderSsrIframe('m1');
		expect(findSsrIframe('m1')).toBe(iframe);
		expect(getSsrIframeBridgeIds(iframe)).toEqual({
			childClientId: getSsrEmbedChildClientId('m1'),
			hostClientId: getSsrEmbedHostClientId('123'),
		});
		expect(findSsrHostClientId()).toBe(getSsrEmbedHostClientId('123'));
	});

	it('parks the iframe outside its placeholder so the placeholder can be removed', () => {
		const { placeholder, iframe } = renderSsrIframe('m1');
		expect(parkSsrIframe('m1', iframe)).toBe(true);
		placeholder.remove();
		expect(iframe.isConnected).toBe(true);
		expect(findSsrIframe('m1')).toBe(iframe);
	});

	it('adopts a parked iframe into the client container and removes the parking slot', () => {
		const { placeholder, iframe } = renderSsrIframe('m1');
		parkSsrIframe('m1', iframe);
		const slot = iframe.parentElement;
		placeholder.remove();

		const container = document.createElement('div');
		document.body.appendChild(container);
		expect(adoptSsrIframe('m1', container)).toBe(iframe);
		expect(iframe.parentElement).toBe(container);
		expect(slot?.isConnected).toBe(false);
	});

	it('does nothing without moveBefore support (iframe would reload)', () => {
		proto.moveBefore = undefined;
		delete proto.moveBefore;
		const { iframe } = renderSsrIframe('m1');
		expect(parkSsrIframe('m1', iframe)).toBe(false);
		expect(adoptSsrIframe('m1', document.createElement('div'))).toBeUndefined();
	});

	it('releases a parked iframe nobody adopted', () => {
		const { placeholder, iframe } = renderSsrIframe('m1');
		parkSsrIframe('m1', iframe);
		placeholder.remove();
		releaseSsrIframe('m1');
		expect(iframe.isConnected).toBe(false);
		expect(findSsrIframe('m1')).toBeUndefined();
	});

	describe('re-parking an adopted iframe when its embed unmounts', () => {
		const adoptInto = (macroId: string) => {
			const { placeholder, iframe } = renderSsrIframe(macroId);
			parkSsrIframe(macroId, iframe);
			placeholder.remove();
			const container = document.createElement('div');
			document.body.appendChild(container);
			adoptSsrIframe(macroId, container);
			return { container, iframe };
		};

		afterEach(() => {
			jest.useRealTimers();
		});

		it('keeps the iframe in a hidden slot when its container is removed', () => {
			const { container, iframe } = adoptInto('m-repark');

			expect(reparkSsrIframe('m-repark', iframe)).toBe(true);
			container.remove();

			expect(iframe.isConnected).toBe(true);
			expect(iframe.parentElement?.style.visibility).toBe('hidden');
			expect(findSsrIframe('m-repark')).toBe(iframe);
		});

		it('sizes the slot like the embed, so the board does not lay out at zero size', () => {
			const { iframe } = adoptInto('m-size');
			const measure = jest.spyOn(iframe, 'getBoundingClientRect');

			reparkSsrIframe('m-size', iframe, { width: 640, height: 480 });

			expect(iframe.parentElement?.style.width).toBe('640px');
			expect(iframe.parentElement?.style.height).toBe('480px');
			// Sized from the embed's own size, not by measuring layout.
			expect(measure).not.toHaveBeenCalled();
		});

		it('falls back to the size the server wrote on the iframe', () => {
			const { iframe } = adoptInto('m-size-attrs');
			iframe.setAttribute(SSR_IFRAME_WIDTH_ATTR, '500');
			iframe.setAttribute(SSR_IFRAME_HEIGHT_ATTR, '300');

			reparkSsrIframe('m-size-attrs', iframe, { width: undefined, height: undefined });

			expect(iframe.parentElement?.style.width).toBe('500px');
			expect(iframe.parentElement?.style.height).toBe('300px');
		});

		it('falls back to the placeholder default size when nothing else is known', () => {
			const { iframe } = adoptInto('m-size-default');

			reparkSsrIframe('m-size-default', iframe);

			expect(iframe.parentElement?.style.width).toBe('760px');
			expect(iframe.parentElement?.style.height).toBe('600px');
		});

		it('lets a remounted embed adopt the same iframe', () => {
			const { container, iframe } = adoptInto('m-remount');
			reparkSsrIframe('m-remount', iframe);
			const slot = iframe.parentElement;
			container.remove();

			const next = document.createElement('div');
			document.body.appendChild(next);

			expect(adoptSsrIframe('m-remount', next)).toBe(iframe);
			expect(iframe.parentElement).toBe(next);
			expect(slot?.isConnected).toBe(false);
		});

		it('is not removed by the unmounting embed releasing it', () => {
			const { iframe } = adoptInto('m-release');
			reparkSsrIframe('m-release', iframe);

			releaseSsrIframe('m-release');

			expect(iframe.isConnected).toBe(true);
			expect(findSsrIframe('m-release')).toBe(iframe);
		});

		it('removes the iframe when no embed adopts it in time', () => {
			jest.useFakeTimers();
			const { container, iframe } = adoptInto('m-timeout');
			reparkSsrIframe('m-timeout', iframe);
			const slot = iframe.parentElement;
			container.remove();

			jest.advanceTimersByTime(SSR_IFRAME_REPARK_TIMEOUT_MS);

			expect(iframe.isConnected).toBe(false);
			expect(slot?.isConnected).toBe(false);
			expect(findSsrIframe('m-timeout')).toBeUndefined();
		});

		it('keeps an iframe that was adopted again before the timeout', () => {
			jest.useFakeTimers();
			const { iframe } = adoptInto('m-adopted');
			reparkSsrIframe('m-adopted', iframe);
			const next = document.createElement('div');
			document.body.appendChild(next);
			adoptSsrIframe('m-adopted', next);

			jest.advanceTimersByTime(SSR_IFRAME_REPARK_TIMEOUT_MS);

			expect(iframe.parentElement).toBe(next);
			// Released normally again once adopted.
			releaseSsrIframe('m-adopted');
			expect(iframe.isConnected).toBe(true);
		});

		it('does nothing without moveBefore support (iframe would reload)', () => {
			const { iframe } = adoptInto('m-no-move');
			delete proto.moveBefore;

			expect(reparkSsrIframe('m-no-move', iframe)).toBe(false);
		});
	});

	describe('iframes parked by the editor (live docs)', () => {
		const parkInEditorSlot = (macroId: string) => {
			const { placeholder, iframe } = renderSsrIframe(macroId);
			const slot = document.createElement('div');
			slot.setAttribute(SSR_IFRAME_PARKING_SLOT_ATTR, macroId);
			document.body.appendChild(slot);
			slot.appendChild(iframe);
			placeholder.remove();
			return { slot, iframe };
		};

		it('adopts the iframe and removes the empty editor slot', () => {
			const { slot, iframe } = parkInEditorSlot('m-editor');
			const container = document.createElement('div');
			document.body.appendChild(container);

			expect(adoptSsrIframe('m-editor', container)).toBe(iframe);
			expect(iframe.parentElement).toBe(container);
			expect(slot.isConnected).toBe(false);
		});

		it('releases an editor-parked iframe nobody adopted', () => {
			const { slot, iframe } = parkInEditorSlot('m-release');

			releaseSsrIframe('m-release');

			expect(iframe.isConnected).toBe(false);
			expect(slot.isConnected).toBe(false);
		});

		it('does not remove an iframe that is still inside its SSR placeholder', () => {
			const { iframe } = renderSsrIframe('m-in-place');

			releaseSsrIframe('m-in-place');

			expect(iframe.isConnected).toBe(true);
		});
	});
});
