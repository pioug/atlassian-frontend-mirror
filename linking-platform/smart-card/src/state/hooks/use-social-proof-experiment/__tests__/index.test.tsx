import React from 'react';

import { renderHook } from '@atlassian/testing-library/render-hook';

import type { SocialProof } from '../../use-social-proof';
import { getSocialProofTier } from '../getSocialProofTier';
import { default as useSocialProofExperiment } from '../index';

const mockUseSocialProof = jest.fn<
	SocialProof,
	[string | undefined, boolean, string | undefined]
>();
jest.mock('../../use-social-proof', () => ({
	__esModule: true,
	default: (...args: [string | undefined, boolean, string | undefined]) =>
		mockUseSocialProof(...args),
}));

const wrapper = ({ children }: { children: React.ReactNode }) => (
	<React.StrictMode>{children}</React.StrictMode>
);

const MOCK_EXTENSION_KEY = 'google-object-provider';

const socialProofResult = (overrides: Partial<SocialProof> = {}): SocialProof => ({
	connectedPct: undefined,
	isEnabled: true,
	isLoading: false,
	...overrides,
});

describe('useSocialProofExperiment', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		mockUseSocialProof.mockReturnValue(socialProofResult());
	});

	it('delegates to useSocialProof with extensionKey, isKillswitchOn=true, and base URI', () => {
		renderHook(() => useSocialProofExperiment(MOCK_EXTENSION_KEY, 'https://site.example'), {
			wrapper,
		});
		expect(mockUseSocialProof).toHaveBeenCalledWith(
			MOCK_EXTENSION_KEY,
			true,
			'https://site.example',
		);
	});

	it('returns isTreatment=false when useSocialProof is still loading', () => {
		mockUseSocialProof.mockReturnValue(socialProofResult({ isLoading: true }));

		const result = renderHook(() => useSocialProofExperiment(MOCK_EXTENSION_KEY), { wrapper });

		expect(result.current.isTreatment).toBe(false);
	});

	it('returns isTreatment=false when useSocialProof is not enabled', () => {
		mockUseSocialProof.mockReturnValue(socialProofResult({ isEnabled: false }));

		const result = renderHook(() => useSocialProofExperiment(MOCK_EXTENSION_KEY), { wrapper });

		expect(result.current.isTreatment).toBe(false);
	});

	it('returns isTreatment=false when connectedPct is undefined', () => {
		mockUseSocialProof.mockReturnValue(socialProofResult({ connectedPct: undefined }));

		const result = renderHook(() => useSocialProofExperiment(MOCK_EXTENSION_KEY), { wrapper });
		expect(result.current.isTreatment).toBe(false);
		expect(result.current.tier).toBe('low');
		expect(result.current.connectedPct).toBeUndefined();
	});

	it('returns isTreatment=false when provider is not in trait data', () => {
		mockUseSocialProof.mockReturnValue(socialProofResult({ connectedPct: undefined }));

		const result = renderHook(() => useSocialProofExperiment('slack-object-provider'), { wrapper });
		expect(result.current.isTreatment).toBe(false);
		expect(result.current.tier).toBe('low');
	});

	it('returns isTreatment=true when loaded with eligible social proof data', () => {
		mockUseSocialProof.mockReturnValue(socialProofResult({ connectedPct: 45 }));

		const result = renderHook(() => useSocialProofExperiment(MOCK_EXTENSION_KEY), { wrapper });

		expect(result.current.isTreatment).toBe(true);
		expect(result.current.connectedPct).toBe(45);
		expect(result.current.tier).toBe('not-low');
	});

	it('does not show social proof while the data is loading', () => {
		mockUseSocialProof.mockReturnValue(socialProofResult({ isLoading: true, connectedPct: 45 }));

		const result = renderHook(() => useSocialProofExperiment(MOCK_EXTENSION_KEY), { wrapper });

		expect(result.current.isTreatment).toBe(false);
	});

	describe('tier calculation', () => {
		it('returns undefined when adoption is unavailable', () => {
			expect(getSocialProofTier()).toBeUndefined();
		});

		it('returns not-low tier when adoption >= 30%', () => {
			expect(getSocialProofTier(45)).toBe('not-low');
		});

		it('returns not-low tier when adoption is exactly 30%', () => {
			expect(getSocialProofTier(30)).toBe('not-low');
		});

		it('returns low tier when adoption < 30%', () => {
			expect(getSocialProofTier(15)).toBe('low');
		});
	});
});
