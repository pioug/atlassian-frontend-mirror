import React from 'react';

import { act, renderHook } from '@testing-library/react';

import { useXpcSpaArrivalCapture } from '../src/useXpcSpaArrivalCapture';
import { createXpcDefaultDestinationRegistry } from '../src/xpcDefaultDestinationRegistry';
import { XpcDestinationResolver } from '../src/xpcDestinationResolver';
import {
	XpcNavigationObservation,
	type XpcNavigationReporter,
} from '../src/xpcNavigationObservation';
import { XpcNavigationProvider } from '../src/xpcNavigationProvider';

const registry = createXpcDefaultDestinationRegistry();
const source = {
	product: XpcDestinationResolver.createProductId('jira'),
	subProduct: XpcDestinationResolver.createSubProductId('help-center'),
};
const surfaces = {
	native: XpcNavigationObservation.createSurface('help-center-root'),
};

const createWrapper =
	({ isEnabled, reporter }: { isEnabled?: () => boolean; reporter: XpcNavigationReporter }) =>
	({ children }: { children: React.ReactNode }) => (
		<XpcNavigationProvider
			baseUrl="https://example.atlassian.net"
			isEnabled={isEnabled}
			parseCompatibleXpis={(value) =>
				value === 'compatible'
					? { interactionSessionId: 'interaction-session-id', version: 1 }
					: null
			}
			registry={registry}
			reporter={reporter}
			root={null}
			source={source}
			surfaces={surfaces}
		>
			{children}
		</XpcNavigationProvider>
	);

describe('useXpcSpaArrivalCapture', () => {
	it('is a no-op without an XPC navigation provider', () => {
		const { result } = renderHook(() => useXpcSpaArrivalCapture());

		expect(() => {
			act(() => {
				result.current('https://example.atlassian.net/helpcenter/hub?xpis=compatible');
			});
		}).not.toThrow();
	});

	it('reports compatible SPA arrival evidence using its provider context', () => {
		const reportArrival = jest.fn();
		const reporter: XpcNavigationReporter = {
			reportArrival,
			reportDeparture: jest.fn(),
		};
		const { result } = renderHook(() => useXpcSpaArrivalCapture(), {
			wrapper: createWrapper({ reporter }),
		});

		act(() => {
			result.current('https://example.atlassian.net/helpcenter/hub?xpis=compatible');
		});

		expect(reportArrival).toHaveBeenCalledWith({
			arrivalMethod: 'frontendSpaRoute',
			destinationProduct: source.product,
			destinationSubProduct: source.subProduct,
			interactionSessionId: 'interaction-session-id',
			schemaVersion: 1,
			taxonomyVersion: registry.taxonomyVersion,
			type: 'xpcArrivalObserved',
			xpisVersion: 1,
		});
	});

	it('does not report when observation is disabled or XPIS is absent', () => {
		let enabled = false;
		const reportArrival = jest.fn();
		const reporter: XpcNavigationReporter = {
			reportArrival,
			reportDeparture: jest.fn(),
		};
		const { result } = renderHook(() => useXpcSpaArrivalCapture(), {
			wrapper: createWrapper({ isEnabled: () => enabled, reporter }),
		});

		act(() => {
			result.current('https://example.atlassian.net/helpcenter/hub?xpis=compatible');
			enabled = true;
			result.current('https://example.atlassian.net/helpcenter/hub');
		});

		expect(reportArrival).not.toHaveBeenCalled();
	});
});
