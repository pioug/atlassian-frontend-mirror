import CategoryTracker from '../../../../components/picker/CategoryTracker';

describe('CategoryTracker', () => {
	describe('getRow', () => {
		it('returns undefined if the category was not added', () => {
			const tracker = new CategoryTracker();
			expect(tracker.getRow('CUSTOM')).toEqual(undefined);
		});

		it('maps a category to the first row added', () => {
			const tracker = new CategoryTracker();
			tracker.add('CUSTOM', 200);
			tracker.add('CUSTOM', 100);
			expect(tracker.getRow('CUSTOM')).toEqual(200);
		});

		it('preserves row zero and tracks each category independently', () => {
			const tracker = new CategoryTracker();
			tracker.add('PEOPLE', 0);
			tracker.add('PEOPLE', 2);
			tracker.add('FLAGS', 7);

			expect(tracker.getRow('PEOPLE')).toBe(0);
			expect(tracker.getRow('FLAGS')).toBe(7);
			expect(tracker.getRow('NATURE')).toBeUndefined();
			expect(tracker.getFirstCategory()).toBe('PEOPLE');

			tracker.reset();

			expect(tracker.getFirstCategory()).toBeUndefined();
			expect(tracker.getRow('FLAGS')).toBeUndefined();
		});
	});
});
