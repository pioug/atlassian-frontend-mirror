import { SessionBoundary } from '../../collector/session-boundary';
import { entry, interactionEvent } from '../_event-timing';

describe('SessionBoundary', () => {
	it('leaves out an entry for an interaction that a previous session already counted', () => {
		// `interactionId` counts up over the page, so a session that starts after id 10 knows
		// anything at or below it belongs to the session before it.
		const boundary = new SessionBoundary({ startedAt: 0, lastOutsideInteractionId: 10 });

		expect(boundary.locateEntry(entry(4, 24))).toBe('outside');
		expect(boundary.locateEntry(entry(10, 120))).toBe('outside');
		expect(boundary.locateEntry(entry(11, 24))).toBe('inside');
	});

	it('leaves out an interaction the user started before the session opened', () => {
		// The click that mounted the editor: its entry is produced after the paint that presented
		// it, so an observer subscribing inside its handlers is still reported it.
		const boundary = new SessionBoundary({ startedAt: 1_000, lastOutsideInteractionId: 0 });

		expect(boundary.locateEntry(entry(1, 700, { startTime: 300 }))).toBe('outside');
		expect(boundary.locateEntry(entry(2, 24, { startTime: 999 }))).toBe('outside');
		expect(boundary.locateEntry(entry(3, 24, { startTime: 1_000 }))).toBe('inside');
	});

	it('finds an interaction left out by its first entry outside by the later ones too', () => {
		// The key that rotated the session: its `keyup` is dated after the rotation.
		const boundary = new SessionBoundary({ startedAt: 1_000, lastOutsideInteractionId: 0 });

		expect(boundary.locateEntry(entry(7, 152, { name: 'keydown', startTime: 900 }))).toBe(
			'outside',
		);
		expect(boundary.locateEntry(entry(7, 168, { name: 'keyup', startTime: 1_100 }))).toBe(
			'outside',
		);
	});

	describe('presses', () => {
		let boundary: SessionBoundary;

		beforeEach(() => {
			boundary = new SessionBoundary({ startedAt: 1_000, lastOutsideInteractionId: 0 });
		});

		it('finds the end of a press that started before the session outside', () => {
			expect(boundary.locatePressEnd(interactionEvent('keyup', 1_100), 999)).toBe('outside');
		});

		it('finds the end of a press whose start is not known outside', () => {
			expect(boundary.locatePressEnd(interactionEvent('keyup', 1_100), undefined)).toBe('outside');
		});

		it('finds the end of a press that started in the session inside', () => {
			expect(boundary.locatePressEnd(interactionEvent('keyup', 1_100), 1_000)).toBe('inside');
		});

		it('finds an event inside until its press is found outside', () => {
			const keyup = interactionEvent('keyup', 1_100);
			expect(boundary.locateEvent(keyup)).toBe('inside');

			boundary.locatePressEnd(keyup, 900);

			expect(boundary.locateEvent(keyup)).toBe('outside');
			expect(boundary.locateEvent(interactionEvent('keyup', 1_200))).toBe('inside');
		});

		it('finds the entry that measured an outside event outside', () => {
			// The press was faster than Event Timing reports, so no entry is dated before the session.
			boundary.locatePressEnd(interactionEvent('keyup', 1_100), 900);

			expect(boundary.locateEntry(entry(7, 168, { name: 'keyup', startTime: 1_100 }))).toBe(
				'outside',
			);
		});

		it('finds the other entries of that interaction outside', () => {
			boundary.locatePressEnd(interactionEvent('pointerup', 1_100), 900);
			boundary.locateEntry(entry(7, 168, { name: 'pointerup', startTime: 1_100 }));

			expect(boundary.locateEntry(entry(7, 168, { name: 'click', startTime: 1_101 }))).toBe(
				'outside',
			);
		});

		it('finds the entry of another event at that time inside', () => {
			boundary.locatePressEnd(interactionEvent('keyup', 1_100), 900);

			expect(boundary.locateEntry(entry(8, 24, { name: 'keydown', startTime: 1_100 }))).toBe(
				'inside',
			);
		});
	});

	it('starts the next session after the interactions inside, not the ones outside', () => {
		const boundary = new SessionBoundary({ startedAt: 1_000, lastOutsideInteractionId: 0 });
		boundary.locateEntry(entry(7, 24, { startTime: 1_100 }));
		boundary.locateEntry(entry(14, 24, { startTime: 900 }));

		expect(boundary.lastInsideInteractionId).toBe(7);
	});

	it('reports the highest interaction it has seen', () => {
		const boundary = new SessionBoundary({ startedAt: 0, lastOutsideInteractionId: 0 });
		boundary.locateEntry(entry(7, 24));
		boundary.locateEntry(entry(21, 24));
		boundary.locateEntry(entry(14, 24));

		expect(boundary.lastInsideInteractionId).toBe(21);
	});

	it('has no last interaction inside until there is one', () => {
		const boundary = new SessionBoundary({ startedAt: 0, lastOutsideInteractionId: 10 });
		boundary.locateEntry(entry(4, 24));

		expect(boundary.lastInsideInteractionId).toBeUndefined();
	});
});
