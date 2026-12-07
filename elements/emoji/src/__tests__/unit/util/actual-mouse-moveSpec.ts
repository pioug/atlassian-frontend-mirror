import { actualMouseMove } from '../../../util/actual-mouse-move';

describe('actualMouseMove', () => {
	it('returns true when there is no previous position', () => {
		expect(actualMouseMove(undefined, { x: 10, y: 20 })).toBe(true);
	});

	it('returns true when there is no previous position and the new position is the origin', () => {
		expect(actualMouseMove(undefined, { x: 0, y: 0 })).toBe(true);
	});

	it('returns false when both coordinates are unchanged', () => {
		expect(actualMouseMove({ x: 10, y: 20 }, { x: 10, y: 20 })).toBe(false);
	});

	it('returns false when the position stays at the origin', () => {
		expect(actualMouseMove({ x: 0, y: 0 }, { x: 0, y: 0 })).toBe(false);
	});

	it('returns true when only x changes', () => {
		expect(actualMouseMove({ x: 10, y: 20 }, { x: 11, y: 20 })).toBe(true);
	});

	it('returns true when only y changes', () => {
		expect(actualMouseMove({ x: 10, y: 20 }, { x: 10, y: 19 })).toBe(true);
	});

	it('returns true when both coordinates change', () => {
		expect(actualMouseMove({ x: 10, y: 20 }, { x: 0, y: 0 })).toBe(true);
	});

	it('returns true when the coordinates are swapped', () => {
		expect(actualMouseMove({ x: 10, y: 20 }, { x: 20, y: 10 })).toBe(true);
	});
});
