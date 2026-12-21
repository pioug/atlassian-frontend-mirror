import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import { addFeatureFlagAccessed } from '@atlaskit/react-ufo/feature-flags-accessed';

import { devOverrides, setDefaultBooleanExperimentsToTrue } from '../_internal/dev-overrides-store';
import { expVal } from '../exp-val';
import { isExperimentEnabled } from '../is-experiment-enabled';
import { setExperimentValueResolver } from '../set-experiment-value-resolver';
import { UNSAFE_expValNoExposure } from '../unsafe-exp-val-no-exposure';

jest.mock('@atlaskit/feature-gate-js-client/feature-gates', () => ({
	__esModule: true,
	default: {
		initializeCompleted: jest.fn(() => false),
		getExperimentValue: jest.fn(),
	},
}));

jest.mock('@atlaskit/react-ufo/feature-flags-accessed', () => ({
	addFeatureFlagAccessed: jest.fn(),
}));

const mockFeatureGates = jest.mocked(FeatureGates);
const mockAddFeatureFlagAccessed = jest.mocked(addFeatureFlagAccessed);

afterEach(() => {
	setExperimentValueResolver(null);
	setDefaultBooleanExperimentsToTrue(false);
	devOverrides.clear();
	jest.clearAllMocks();
	mockFeatureGates.initializeCompleted.mockReturnValue(false);
});

describe('setExperimentValueResolver', () => {
	describe('when the resolver handles the read', () => {
		it('should return the resolver value and pass name, param and default', () => {
			const resolver = jest.fn(() => 'treatment');
			setExperimentValueResolver(resolver);

			expect(expVal('my_exp', 'variant', 'control')).toBe('treatment');
			expect(resolver).toHaveBeenCalledWith('my_exp', 'variant', 'control', {
				fireExperimentExposure: true,
			});
			expect(mockFeatureGates.initializeCompleted).not.toHaveBeenCalled();
			expect(mockFeatureGates.getExperimentValue).not.toHaveBeenCalled();
		});

		it('should request exposure for isExperimentEnabled and none for UNSAFE_expValNoExposure', () => {
			const resolver = jest.fn(() => true);
			setExperimentValueResolver(resolver);

			expect(isExperimentEnabled('my_exp')).toBe(true);
			expect(UNSAFE_expValNoExposure('my_exp', 'isEnabled', false)).toBe(true);
			expect(resolver).toHaveBeenNthCalledWith(1, 'my_exp', 'isEnabled', false, {
				fireExperimentExposure: true,
			});
			expect(resolver).toHaveBeenNthCalledWith(2, 'my_exp', 'isEnabled', false, {
				fireExperimentExposure: false,
			});
		});

		it('should not record the flag access itself', () => {
			setExperimentValueResolver(() => 'treatment');

			expVal('my_exp', 'variant', 'control');

			expect(mockAddFeatureFlagAccessed).not.toHaveBeenCalled();
		});
	});

	describe('when the resolver returns an unusable value', () => {
		it('should return the default value for null', () => {
			setExperimentValueResolver(() => null);

			expect(expVal('my_exp', 'variant', 'control')).toBe('control');
		});

		it('should return the default value when the type differs from the default', () => {
			setExperimentValueResolver(() => 42);

			expect(expVal('my_exp', 'variant', 'control')).toBe('control');
			expect(isExperimentEnabled('my_exp')).toBe(false);
		});

		it('should treat arrays and objects as different types', () => {
			setExperimentValueResolver(() => ({ a: 1 }));

			expect(expVal('my_exp', 'items', ['default'])).toEqual(['default']);
		});

		it('should accept any non-null value when the default is null', () => {
			setExperimentValueResolver(() => 'treatment');

			expect(expVal<string | null>('my_exp', 'variant', null)).toBe('treatment');
		});
	});

	describe('when the resolver declines with undefined', () => {
		it('should return the default value before Statsig is initialised', () => {
			const resolver = jest.fn(() => undefined);
			setExperimentValueResolver(resolver);

			expect(expVal('my_exp', 'variant', 'control')).toBe('control');
			expect(resolver).toHaveBeenCalled();
			expect(mockFeatureGates.getExperimentValue).not.toHaveBeenCalled();
		});

		it('should read from Statsig with the same exposure flag and record the access', () => {
			mockFeatureGates.initializeCompleted.mockReturnValue(true);
			mockFeatureGates.getExperimentValue.mockReturnValue('treatment');
			setExperimentValueResolver(() => undefined);

			expect(UNSAFE_expValNoExposure('my_exp', 'variant', 'control')).toBe('treatment');
			expect(mockFeatureGates.getExperimentValue).toHaveBeenCalledWith(
				'my_exp',
				'variant',
				'control',
				{ fireExperimentExposure: false },
			);
			expect(mockAddFeatureFlagAccessed).toHaveBeenCalledTimes(1);
			expect(mockAddFeatureFlagAccessed).toHaveBeenCalledWith('my_exp:variant', 'treatment');
		});
	});

	describe('when the resolver throws', () => {
		let warn: jest.SpyInstance;

		beforeEach(() => {
			warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
		});

		afterEach(() => {
			warn.mockRestore();
		});

		it('should return the default value and warn only once', () => {
			setExperimentValueResolver(() => {
				throw new Error('boom');
			});

			expect(expVal('my_exp', 'variant', 'control')).toBe('control');
			expect(expVal('other_exp', 'variant', 'control')).toBe('control');
			expect(warn).toHaveBeenCalledTimes(1);
			expect(warn).toHaveBeenCalledWith(expect.stringContaining('my_exp'), expect.any(Error));
		});
	});

	describe('priority', () => {
		it('should keep dev overrides ahead of the resolver', () => {
			const resolver = jest.fn(() => false);
			setExperimentValueResolver(resolver);
			devOverrides.set('my_exp', { isEnabled: true });

			expect(isExperimentEnabled('my_exp')).toBe(true);
			expect(resolver).not.toHaveBeenCalled();
		});

		it('should keep the test-harness default-to-true ahead of the resolver', () => {
			const resolver = jest.fn(() => false);
			setExperimentValueResolver(resolver);
			setDefaultBooleanExperimentsToTrue(true);

			expect(isExperimentEnabled('my_exp')).toBe(true);
			expect(resolver).not.toHaveBeenCalled();
		});
	});

	describe('clearing', () => {
		it('should restore the built-in path when cleared with null', () => {
			const resolver = jest.fn(() => 'treatment');
			setExperimentValueResolver(resolver);
			setExperimentValueResolver(null);

			expect(expVal('my_exp', 'variant', 'control')).toBe('control');
			expect(resolver).not.toHaveBeenCalled();
			expect(mockFeatureGates.initializeCompleted).toHaveBeenCalled();
		});
	});
});
