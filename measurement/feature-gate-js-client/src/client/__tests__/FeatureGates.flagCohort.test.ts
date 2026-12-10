import FeatureGates from '../FeatureGates';

describe('FeatureGates.getFlagCohort with Criterion overrides', () => {
	afterEach(() => {
		delete window.__CRITERION__;
	});

	test('reports a gate overridden through Criterion as o', () => {
		window.__CRITERION__ = {
			getFeatureFlagOverride: (name) => (name === 'my_gate' ? false : undefined),
		};

		expect(FeatureGates.getFlagCohort('my_gate')).toEqual({ code: 'o' });
		expect(FeatureGates.getFlagCohort('other_gate')).toBeUndefined();
	});

	test('reports an experiment parameter overridden through Criterion as o', () => {
		const getExperimentValueOverride = jest.fn((experiment: string, parameter: string) =>
			experiment === 'my_experiment' && parameter === 'color' ? 'blue' : undefined,
		);
		window.__CRITERION__ = { getExperimentValueOverride: getExperimentValueOverride as never };

		expect(FeatureGates.getFlagCohort('my_experiment', 'color')).toEqual({ code: 'o' });
		expect(FeatureGates.getFlagCohort('my_experiment', 'size')).toBeUndefined();
		expect(getExperimentValueOverride).toHaveBeenCalledWith('my_experiment', 'color');
	});

	test('treats a null experiment override as no override, like getExperimentValue', () => {
		window.__CRITERION__ = { getExperimentValueOverride: (() => null) as never };

		expect(FeatureGates.getFlagCohort('my_experiment', 'color')).toBeUndefined();
	});

	test('reads no experiment override without a parameter name', () => {
		const getExperimentValueOverride = jest.fn(() => 'blue');
		window.__CRITERION__ = { getExperimentValueOverride: getExperimentValueOverride as never };

		expect(FeatureGates.getFlagCohort('my_experiment')).toBeUndefined();
		expect(getExperimentValueOverride).not.toHaveBeenCalled();
	});

	test('reads no gate override for an experiment parameter, like getExperimentValue', () => {
		const getFeatureFlagOverride = jest.fn(() => true);
		window.__CRITERION__ = { getFeatureFlagOverride };

		expect(FeatureGates.getFlagCohort('my_experiment', 'color')).toBeUndefined();
		expect(getFeatureFlagOverride).not.toHaveBeenCalled();
	});

	test('never throws when a Criterion lookup throws', () => {
		window.__CRITERION__ = {
			getExperimentValueOverride: (() => {
				throw new Error('broken');
			}) as never,
		};

		expect(() => FeatureGates.getFlagCohort('my_experiment', 'color')).not.toThrow();
	});

	test('reads window.__CRITERION__ once per reader, and calls its lookups on it', () => {
		const criterion = {
			overridden: 'my_gate',
			getFeatureFlagOverride(this: { overridden: string }, name: string) {
				return name === this.overridden ? true : undefined;
			},
		};
		let reads = 0;
		Object.defineProperty(window, '__CRITERION__', {
			configurable: true,
			get: () => {
				reads++;
				return criterion;
			},
		});

		const read = FeatureGates.createFlagCohortReader();
		expect(read('my_gate')).toEqual({ code: 'o' });
		expect(read('other_gate')).toBeUndefined();
		expect(read('third_gate')).toBeUndefined();
		expect(reads).toBe(1);
	});
});
