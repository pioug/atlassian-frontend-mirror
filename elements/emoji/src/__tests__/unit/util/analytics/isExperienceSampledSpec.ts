import { isExperienceSampled } from '../../../../util/analytics/isExperienceSampled';

describe('isExperienceSampled', () => {
	let randomSpy: jest.SpyInstance<number, []>;

	beforeEach(() => {
		randomSpy = jest.spyOn(Math, 'random');
	});

	afterEach(() => {
		randomSpy.mockRestore();
	});

	it('always samples at a rate of 1 without rolling the dice', () => {
		randomSpy.mockReturnValue(0.999);

		expect(isExperienceSampled(1)).toBe(true);
		expect(randomSpy).not.toHaveBeenCalled();
	});

	it('never samples at a rate of 0 without rolling the dice', () => {
		randomSpy.mockReturnValue(0);

		expect(isExperienceSampled(0)).toBe(false);
		expect(randomSpy).not.toHaveBeenCalled();
	});

	describe('at a rate of 1 in 2', () => {
		it.each([
			[0, true],
			[0.25, true],
			[0.5, true],
			[0.51, false],
			[0.99, false],
		])('with a random value of %s resolves to %s', (random, expected) => {
			randomSpy.mockReturnValue(random);

			expect(isExperienceSampled(2)).toBe(expected);
		});
	});

	describe('at a rate of 1 in 100', () => {
		it.each([
			[0.005, true],
			[0.01, true],
			[0.011, false],
			[0.5, false],
		])('with a random value of %s resolves to %s', (random, expected) => {
			randomSpy.mockReturnValue(random);

			expect(isExperienceSampled(100)).toBe(expected);
		});
	});

	it('rolls the dice once per call', () => {
		randomSpy.mockReturnValue(0.9);

		isExperienceSampled(10);

		expect(randomSpy).toHaveBeenCalledTimes(1);
	});

	it('re-evaluates on every call rather than remembering a previous result', () => {
		randomSpy.mockReturnValueOnce(0.9).mockReturnValueOnce(0.1);

		expect(isExperienceSampled(2)).toBe(false);
		expect(isExperienceSampled(2)).toBe(true);
	});
});
