import { recordStreamedRegions } from './recordStreamedRegions';

// React 18's streaming reveal (`$RC`), as inlined into streamed HTML by react-dom/server.
function revealSegment(boundaryId: string, segmentId: string) {
	const segment = document.getElementById(segmentId)!;
	segment.parentNode!.removeChild(segment);
	const boundary = document.getElementById(boundaryId)!;
	const start = boundary.previousSibling as Comment;
	const parent = start.parentNode!;
	let node = boundary.nextSibling;
	let depth = 0;
	parent.removeChild(boundary);
	while (node) {
		if (node.nodeType === Node.COMMENT_NODE) {
			const data = (node as Comment).data;
			if (data === '/$') {
				if (depth === 0) {
					break;
				}
				depth--;
			} else if (data === '$' || data === '$?' || data === '$!') {
				depth++;
			}
		}
		const next: ChildNode | null = node.nextSibling;
		parent.removeChild(node);
		node = next;
	}
	while (segment.firstChild) {
		parent.insertBefore(segment.firstChild, node);
	}
	start.data = '$';
}

const flushMutations = () => new Promise((resolve) => setTimeout(resolve, 0));

// The completed segments react-dom/server streams after the shell, hidden until revealed.
const streamSegments = () =>
	document.body.insertAdjacentHTML(
		'beforeend',
		`<div hidden id="S:0"><main class="content"><div class="content"></div></main></div>
		<div hidden id="S:a"><div style="display: contents"><aside class="side">side</aside></div></div>`,
	);

describe('recordStreamedRegions', () => {
	let frameCallbacks: FrameRequestCallback[];
	let readyState: DocumentReadyState;

	beforeEach(() => {
		frameCallbacks = [];
		readyState = 'loading';
		jest.spyOn(document, 'readyState', 'get').mockImplementation(() => readyState);
		jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
			frameCallbacks.push(callback);
			return frameCallbacks.length;
		});
		jest.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
			this: Element,
		) {
			if (this.classList.contains('content')) {
				return new DOMRect(200, 100, 800, 600);
			}
			if (this.classList.contains('side')) {
				return new DOMRect(0, 100, 200, 600);
			}
			return new DOMRect(0, 0, 0, 0);
		});
		delete window.__SSR_STREAMED_REGIONS__;
		document.body.innerHTML = `
			<div id="jira-frontend"><nav>nav</nav><!--$?--><template id="B:0"></template><div class="skeleton">loading</div><!--/$--><!--$?--><template id="B:a"></template><div class="skeleton">loading</div><!--/$--></div>
		`;
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	const runFrame = (time: number) => {
		const callbacks = frameCallbacks;
		frameCallbacks = [];
		callbacks.forEach((callback) => callback(time));
	};

	it('records each revealed segment with its rect at the next frame', async () => {
		recordStreamedRegions(document, window);
		streamSegments();
		await flushMutations();
		revealSegment('B:0', 'S:0');
		await flushMutations();

		expect(window.__SSR_STREAMED_REGIONS__?.pendingCount).toBe(1);

		runFrame(1234);

		expect(window.__SSR_STREAMED_REGIONS__).toMatchObject({
			pendingCount: 0,
			regions: [{ id: 'S:0', paintTime: 1234, rect: { x: 200, y: 100, width: 800, height: 600 } }],
		});
	});

	it('records every segment revealed in the same task, with hex segment ids', async () => {
		recordStreamedRegions(document, window);
		streamSegments();
		await flushMutations();
		revealSegment('B:0', 'S:0');
		revealSegment('B:a', 'S:a');
		document.getElementById('jira-frontend')!.appendChild(document.createElement('footer'));
		await flushMutations();
		runFrame(1234);

		expect(window.__SSR_STREAMED_REGIONS__?.regions).toEqual([
			expect.objectContaining({ id: 'S:0', rect: { x: 200, y: 100, width: 800, height: 600 } }),
			// The `display: contents` wrapper has no box, so its child's box stands in for it.
			expect.objectContaining({ id: 'S:a', rect: { x: 0, y: 100, width: 200, height: 600 } }),
		]);
	});

	describe('a boundary whose content is only text', () => {
		const originalRangeRect = Range.prototype.getBoundingClientRect;

		beforeEach(() => {
			// jsdom has no layout, so a range around text measures nothing unless it is stubbed.
			Range.prototype.getBoundingClientRect = function (this: Range) {
				return this.startContainer.textContent?.includes('Page title')
					? new DOMRect(10, 20, 300, 24)
					: new DOMRect(0, 0, 0, 0);
			};
			document
				.getElementById('jira-frontend')!
				.insertAdjacentHTML(
					'beforeend',
					'<!--$?--><template id="B:b"></template><span class="skeleton">loading</span><!--/$-->',
				);
		});

		afterEach(() => {
			Range.prototype.getBoundingClientRect = originalRangeRect;
		});

		it('records the text as the region', async () => {
			recordStreamedRegions(document, window);
			document.body.insertAdjacentHTML('beforeend', '<div hidden id="S:b">Page title</div>');
			await flushMutations();
			revealSegment('B:b', 'S:b');
			await flushMutations();
			runFrame(1234);

			expect(window.__SSR_STREAMED_REGIONS__).toMatchObject({
				pendingCount: 0,
				regions: [{ id: 'S:b', paintTime: 1234, rect: { x: 10, y: 20, width: 300, height: 24 } }],
			});
		});

		it('records nothing for whitespace-only text', async () => {
			recordStreamedRegions(document, window);
			runFrame(42);
			document.body.insertAdjacentHTML('beforeend', '<div hidden id="S:b">  </div>');
			await flushMutations();
			revealSegment('B:b', 'S:b');
			await flushMutations();

			expect(frameCallbacks).toHaveLength(0);
			expect(window.__SSR_STREAMED_REGIONS__?.regions).toEqual([]);
		});
	});

	it('never credits a region before it was swapped in', async () => {
		jest.spyOn(window.performance, 'now').mockReturnValue(1500);
		recordStreamedRegions(document, window);
		streamSegments();
		await flushMutations();
		revealSegment('B:0', 'S:0');
		await flushMutations();
		runFrame(1234);

		expect(window.__SSR_STREAMED_REGIONS__?.regions[0]).toMatchObject({
			swapTime: 1500,
			paintTime: 1500,
		});
	});

	it('takes the first frame after it starts as the shell paint', () => {
		recordStreamedRegions(document, window);
		runFrame(5000);

		expect(window.__SSR_STREAMED_REGIONS__?.shellPaintTime).toBe(5000);
	});

	it('records segments that were already in the document when it started', async () => {
		streamSegments();
		recordStreamedRegions(document, window);
		revealSegment('B:0', 'S:0');
		await flushMutations();
		runFrame(1234);

		expect(window.__SSR_STREAMED_REGIONS__?.regions.map(({ id }) => id)).toEqual(['S:0']);
	});

	it('ignores DOM changes that are not a segment reveal', async () => {
		recordStreamedRegions(document, window);
		runFrame(42);
		document.getElementById('jira-frontend')!.appendChild(document.createElement('footer'));
		await flushMutations();

		expect(frameCallbacks).toHaveLength(0);
		expect(window.__SSR_STREAMED_REGIONS__?.regions).toEqual([]);
	});

	it('stops recording once the document has been parsed', async () => {
		recordStreamedRegions(document, window);
		runFrame(42);
		readyState = 'interactive';
		document.dispatchEvent(new Event('DOMContentLoaded'));
		streamSegments();
		revealSegment('B:0', 'S:0');
		await flushMutations();

		expect(window.__SSR_STREAMED_REGIONS__?.done).toBe(true);
		expect(frameCallbacks).toHaveLength(0);
	});

	it('does nothing after the document has been parsed', () => {
		readyState = 'complete';
		recordStreamedRegions(document, window);

		expect(window.__SSR_STREAMED_REGIONS__).toBeUndefined();
	});
});
