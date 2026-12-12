import { RegionEventObserver } from '../../collector/region-event-observer';
import { dispatchInteraction } from '../_event-timing';

describe('RegionEventObserver', () => {
	let reported: Event[];
	let invalidSelectors: string[];
	let observer: RegionEventObserver;
	/** An element of the region, something in it, and something that is not. */
	let region: HTMLElement;
	let content: HTMLElement;
	let elsewhere: HTMLElement;

	const reportedTimeStamps = () => reported.map((event) => event.timeStamp);
	const start = () => observer.start((event: Event) => reported.push(event));

	beforeEach(() => {
		reported = [];
		invalidSelectors = [];
		observer = new RegionEventObserver({
			onInvalidSelector: (selector) => invalidSelectors.push(selector),
		});

		region = document.createElement('div');
		content = region.appendChild(document.createElement('p'));
		elsewhere = document.createElement('div');

		start();
	});

	afterEach(() => {
		observer.stop();
	});

	it('reports the events of an interaction anywhere in the region', () => {
		observer.addElement(region);

		dispatchInteraction(content, 'pointerdown', 100);
		dispatchInteraction(content, 'pointerup', 150);
		dispatchInteraction(region, 'click', 160);

		// Asserted field by field: an event reaches the whole document through `view`, which a deep
		// comparison would try to walk.
		expect(reported.map((event) => event.type)).toEqual(['pointerdown', 'pointerup', 'click']);
		expect(reportedTimeStamps()).toEqual([100, 150, 160]);
	});

	it('reports nothing that happened outside the region', () => {
		observer.addElement(region);

		dispatchInteraction(elsewhere, 'keydown', 100);

		expect(reported).toEqual([]);
	});

	it('does not listen for events that are not part of an interaction', () => {
		observer.addElement(region);

		dispatchInteraction(content, 'pointermove', 100);
		dispatchInteraction(content, 'scroll', 110);
		dispatchInteraction(content, 'keydown', 120);

		expect(reported.map((event) => event.type)).toEqual(['keydown']);
	});

	describe('several elements', () => {
		it('reports the events of each of them', () => {
			observer.addElement(region);
			observer.addElement(elsewhere);

			dispatchInteraction(content, 'keydown', 100);
			dispatchInteraction(elsewhere, 'keydown', 110);

			expect(reportedTimeStamps()).toEqual([100, 110]);
		});

		it('reports an event passing through two of them once', () => {
			observer.addElement(region);
			observer.addElement(content);

			dispatchInteraction(content, 'keydown', 100);

			expect(reportedTimeStamps()).toEqual([100]);
		});
	});

	describe('removing an element', () => {
		it('stops reporting its events', () => {
			const remove = observer.addElement(region);

			remove();
			dispatchInteraction(content, 'keydown', 100);

			expect(reported).toEqual([]);
		});

		it('listens to an element added twice once, until both are removed', () => {
			const removeFirst = observer.addElement(region);
			const removeSecond = observer.addElement(region);

			dispatchInteraction(content, 'keydown', 100);
			removeFirst();
			dispatchInteraction(content, 'keydown', 110);
			removeSecond();
			dispatchInteraction(content, 'keydown', 120);

			expect(reportedTimeStamps()).toEqual([100, 110]);
		});

		it('removes a registration once however often it is called', () => {
			const removeFirst = observer.addElement(region);
			observer.addElement(region);

			removeFirst();
			removeFirst();
			dispatchInteraction(content, 'keydown', 100);

			expect(reportedTimeStamps()).toEqual([100]);
		});
	});

	describe('a selector', () => {
		beforeEach(() => {
			region.setAttribute('data-region', '');
			document.body.append(region, elsewhere);
		});

		afterEach(() => {
			region.remove();
			elsewhere.remove();
		});

		it('reports the events of an interaction with what matches it', () => {
			observer.addSelector('[data-region]');

			dispatchInteraction(content, 'pointerdown', 100);
			dispatchInteraction(region, 'pointerup', 150);

			expect(reportedTimeStamps()).toEqual([100, 150]);
		});

		it('reports nothing that happened outside what matches it', () => {
			observer.addSelector('[data-region]');

			dispatchInteraction(elsewhere, 'keydown', 100);

			expect(reported).toEqual([]);
		});

		it('matches what arrives after it was added, and what replaces that', () => {
			observer.addSelector('[data-late]');
			dispatchInteraction(elsewhere, 'keydown', 100);

			elsewhere.setAttribute('data-late', '');
			dispatchInteraction(elsewhere, 'keydown', 110);

			elsewhere.remove();
			const replacement = document.body.appendChild(document.createElement('div'));
			replacement.setAttribute('data-late', '');
			dispatchInteraction(replacement, 'keydown', 120);
			replacement.remove();

			expect(reportedTimeStamps()).toEqual([110, 120]);
		});

		it('reports an event that is also in an element of the region once', () => {
			observer.addSelector('[data-region]');
			observer.addElement(region);

			dispatchInteraction(content, 'keydown', 100);

			expect(reportedTimeStamps()).toEqual([100]);
		});

		it('stops reporting once it is removed', () => {
			const remove = observer.addSelector('[data-region]');

			remove();
			dispatchInteraction(content, 'keydown', 100);

			expect(reported).toEqual([]);
		});

		it('stays when added twice, until both are removed', () => {
			const removeFirst = observer.addSelector('[data-region]');
			const removeSecond = observer.addSelector('[data-region]');

			dispatchInteraction(content, 'keydown', 100);
			removeFirst();
			removeFirst();
			dispatchInteraction(content, 'keydown', 110);
			removeSecond();
			dispatchInteraction(content, 'keydown', 120);

			expect(reportedTimeStamps()).toEqual([100, 110]);
		});

		it('leaves no listener on the document once the last one is removed', () => {
			const removeEventListener = jest.spyOn(document, 'removeEventListener');
			const removeFirst = observer.addSelector('[data-region]');
			const removeSecond = observer.addSelector('[data-other]');

			removeFirst();
			expect(removeEventListener).not.toHaveBeenCalled();
			removeSecond();
			expect(removeEventListener).toHaveBeenCalled();

			removeEventListener.mockRestore();
		});

		it('looks nothing up while it is not observing', () => {
			const closest = jest.spyOn(content, 'closest');
			observer.addSelector('[data-region]');

			observer.stop();
			dispatchInteraction(content, 'keydown', 100);
			expect(closest).not.toHaveBeenCalled();

			start();
			dispatchInteraction(content, 'keydown', 110);
			expect(closest).toHaveBeenCalledTimes(1);
			expect(reportedTimeStamps()).toEqual([110]);
		});

		it('does not add one the browser cannot parse, and says so', () => {
			const remove = observer.addSelector('[data-region');

			dispatchInteraction(content, 'keydown', 100);
			remove();

			expect(invalidSelectors).toEqual(['[data-region']);
			expect(reported).toEqual([]);
		});
	});

	describe('starting and stopping', () => {
		it('listens to the elements added before it started', () => {
			observer.stop();
			observer.addElement(region);

			dispatchInteraction(content, 'keydown', 100);
			start();
			dispatchInteraction(content, 'keydown', 110);

			expect(reportedTimeStamps()).toEqual([110]);
		});

		it('stops reporting once stopped, and keeps its elements for the next start', () => {
			observer.addElement(region);

			observer.stop();
			dispatchInteraction(content, 'keydown', 100);
			start();
			dispatchInteraction(content, 'keydown', 110);

			expect(reportedTimeStamps()).toEqual([110]);
		});
	});
});
