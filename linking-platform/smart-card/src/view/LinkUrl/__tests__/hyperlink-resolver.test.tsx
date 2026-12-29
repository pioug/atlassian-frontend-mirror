import React from 'react';

import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import CardClient from '@atlaskit/link-provider/client';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import AKLink from '@atlaskit/link/link';
import { render } from '@atlassian/testing-library/testing-library/react';

import * as UseAnalyticsEventsExports from '../../../common/analytics/generated/use-analytics-events';
import * as UseSmartCardActionsExports from '../../../state/actions';
import * as getExtensionKeyModule from '../../../state/getExtensionKey';
import * as useScheduledRegisterExports from '../../../state/hooks/use-resolve-hyperlink/useScheduledRegister';
import * as getMeasureModule from '../../../utils/get-measure';
import LinkUrl from '../index';
import type { LinkUrlProps } from '../types';

jest.mock('@atlaskit/link/link', () => ({
	...jest.requireActual('@atlaskit/link/link'),
	__esModule: true,
	default: jest
		.fn()
		.mockImplementation((props) => jest.requireActual('@atlaskit/link/link').default.render(props)),
}));

jest.mock('@atlaskit/link-provider/client', () => ({
	...jest.requireActual('@atlaskit/link-provider/client'),
	__esModule: true,
	default: jest.fn().mockImplementation(() => ({})),
}));

jest.mock('@atlaskit/feature-gate-js-client', () => ({
	getExperimentValue: jest.fn(),
	checkGate: jest.fn(),
	initializeCompleted: jest.fn(() => true),
}));

jest.mock('../../../state/getExtensionKey', () => ({
	...jest.requireActual('../../../state/getExtensionKey'),
	getExtensionKey: jest.fn(),
}));

const spyOnAtlaskitLink = jest.mocked(AKLink);
let getExperimentValueMock: jest.SpyInstance;
let checkGateMock: jest.SpyInstance;
let useSmartCardActionsMock: jest.SpyInstance;
let useAnalyticsEventsMock: jest.SpyInstance;
let getMeasureMock: jest.SpyInstance;
let getExtensionKeyMock: jest.SpyInstance;
const batchedRegisterMock = jest.fn().mockResolvedValue(undefined);
let useScheduledRegisterMock: jest.SpyInstance;
let useSmartCardStateMock: jest.SpyInstance;
const mockRegister = jest.fn();

describe('LinkUrl', () => {
	const TestComponent = (props: Partial<LinkUrlProps>) => (
		<LinkUrl href="https://atlassian.com" {...props}>
			My Link
		</LinkUrl>
	);

	beforeEach(() => {
		spyOnAtlaskitLink.mockClear();
		jest.clearAllMocks();
		getExperimentValueMock = jest.spyOn(FeatureGates, 'getExperimentValue').mockReturnValue(false);
		checkGateMock = jest.spyOn(FeatureGates, 'checkGate').mockReturnValue(true);
		useSmartCardActionsMock = jest.spyOn(UseSmartCardActionsExports, 'useSmartCardActions');
		useAnalyticsEventsMock = jest.spyOn(UseAnalyticsEventsExports, 'useAnalyticsEvents');
		getMeasureMock = jest.spyOn(getMeasureModule, 'getMeasure');
		getExtensionKeyMock = jest.spyOn(getExtensionKeyModule, 'getExtensionKey');
		useScheduledRegisterMock = jest.spyOn(useScheduledRegisterExports, 'useScheduledRegister');
		useSmartCardStateMock = jest.spyOn(require('../../../state/store'), 'useSmartCardState');
	});

	afterEach(() => {
		getExperimentValueMock.mockRestore();
		checkGateMock.mockRestore();
		useSmartCardActionsMock.mockRestore();
		useAnalyticsEventsMock.mockRestore();
		getMeasureMock.mockRestore();
		getExtensionKeyMock.mockRestore();
		useScheduledRegisterMock.mockRestore();
		useSmartCardStateMock.mockRestore();
	});

	it('should capture and report a11y violations', async () => {
		useScheduledRegisterMock.mockReturnValue(batchedRegisterMock);
		const { container } = render(
			<SmartCardProvider client={new CardClient()}>
				<TestComponent
					enableResolve={true}
					href="https://atlassianmpsa-my.sharepoint.com/personal/test"
				/>
			</SmartCardProvider>,
		);

		await expect(container).toBeAccessible();
	});

	describe('resolve hyperlink', () => {
		it('should not attempt to resolve a hyperlink if there is no SmartCardProvider context', () => {
			useSmartCardActionsMock.mockReturnValue({
				register: jest.fn(),
			} as unknown as ReturnType<typeof UseSmartCardActionsExports.useSmartCardActions>);

			render(
				<TestComponent
					enableResolve={true}
					href="https://atlassianmpsa-my.sharepoint.com/personal/test"
				/>,
			);
			expect(useSmartCardActionsMock).not.toHaveBeenCalled();
		});

		it('should attempt to resolve a sharepoint hyperlink if there is a SmartCardProvider context', () => {
			useSmartCardActionsMock.mockReturnValue({
				register: jest.fn(),
			} as unknown as ReturnType<typeof UseSmartCardActionsExports.useSmartCardActions>);

			const batchedRegisterMock = jest.fn().mockResolvedValue(undefined);
			const useScheduledRegisterMock = jest.spyOn(
				useScheduledRegisterExports,
				'useScheduledRegister',
			);
			useScheduledRegisterMock.mockReturnValue(batchedRegisterMock);

			render(
				<SmartCardProvider client={new CardClient()}>
					<TestComponent
						enableResolve={true}
						href="https://atlassianmpsa-my.sharepoint.com/personal/test"
					/>
				</SmartCardProvider>,
			);
			expect(useSmartCardActionsMock).toHaveBeenCalled();
			expect(useScheduledRegisterMock).toHaveBeenCalled();
		});

		it('should not attempt to resolve a hyperlink if the domain is not sharepoint/onedrive or google related', () => {
			useSmartCardActionsMock.mockReturnValue({
				register: jest.fn(),
			} as unknown as ReturnType<typeof UseSmartCardActionsExports.useSmartCardActions>);

			render(
				<SmartCardProvider client={new CardClient()}>
					<TestComponent enableResolve={true} href="https://github.com/document/1" />
				</SmartCardProvider>,
			);
			expect(useSmartCardActionsMock).not.toHaveBeenCalled();
		});

		it('should attempt to resolve a google hyperlink if there is a SmartCardProvider context', () => {
			useSmartCardActionsMock.mockReturnValue({
				register: jest.fn(),
			} as unknown as ReturnType<typeof UseSmartCardActionsExports.useSmartCardActions>);

			const batchedRegisterMock = jest.fn().mockResolvedValue(undefined);
			const useScheduledRegisterMock = jest.spyOn(
				useScheduledRegisterExports,
				'useScheduledRegister',
			);
			useScheduledRegisterMock.mockReturnValue(batchedRegisterMock);

			render(
				<SmartCardProvider client={new CardClient()}>
					<TestComponent enableResolve={true} href="https://docs.google.com/document/d/123/edit" />
					<TestComponent enableResolve={true} href="https://drive.google.com/document/d/123/edit" />
				</SmartCardProvider>,
			);
			expect(useSmartCardActionsMock).toHaveBeenCalledTimes(2);
			expect(useScheduledRegisterMock).toHaveBeenCalledTimes(2);
		});

		it('should handle both sharepoint and google links', () => {
			useSmartCardActionsMock.mockReturnValue({
				register: jest.fn(),
			} as unknown as ReturnType<typeof UseSmartCardActionsExports.useSmartCardActions>);

			const batchedRegisterMock = jest.fn().mockResolvedValue(undefined);
			const useScheduledRegisterMock = jest.spyOn(
				useScheduledRegisterExports,
				'useScheduledRegister',
			);
			useScheduledRegisterMock.mockReturnValue(batchedRegisterMock);

			render(
				<SmartCardProvider client={new CardClient()}>
					<TestComponent enableResolve={true} href="https://docs.google.com/document/d/123/edit" />
					<TestComponent
						enableResolve={true}
						href="https://atlassianmpsa-my.sharepoint.com/personal/test"
					/>
				</SmartCardProvider>,
			);
			expect(useSmartCardActionsMock).toHaveBeenCalledTimes(2);
			expect(useScheduledRegisterMock).toHaveBeenCalledTimes(2);
		});

		describe('analytics events', () => {
			let fireEventMock: jest.Mock;

			beforeEach(() => {
				fireEventMock = jest.fn();
				useAnalyticsEventsMock.mockReturnValue({
					fireEvent: fireEventMock,
				});

				getMeasureMock.mockReturnValue({
					duration: 123.45,
					name: 'test-measure',
					entryType: 'measure',
					startTime: 100,
					toJSON: () => ({}),
				} as PerformanceEntry);
			});

			it('should fire operational.hyperlink.resolved analytics event when hyperlink resolves successfully', async () => {
				getExtensionKeyMock.mockReturnValue('onedrive-object-provider');

				useSmartCardActionsMock.mockReturnValue({
					register: mockRegister,
				} as unknown as ReturnType<typeof UseSmartCardActionsExports.useSmartCardActions>);

				useScheduledRegisterMock.mockReturnValue(batchedRegisterMock);

				useSmartCardStateMock.mockReturnValue({
					status: 'resolved',
					details: {
						meta: {
							resourceType: 'sharepointFile',
							definitionId: 'test-definition-id',
						},
					},
					error: null,
				});

				render(
					<SmartCardProvider client={new CardClient()}>
						<TestComponent
							enableResolve={true}
							href="https://atlassianmpsa-my.sharepoint.com/personal/test"
						/>
					</SmartCardProvider>,
				);

				expect(fireEventMock).toHaveBeenCalledWith('operational.hyperlink.resolved', {
					definitionId: 'test-definition-id',
					extensionKey: 'onedrive-object-provider',
					resourceType: 'sharepointFile',
					duration: expect.any(Number),
				});
			});

			it('should fire operational.hyperlink.unresolved analytics event when hyperlink fails to resolve', async () => {
				getExtensionKeyMock.mockReturnValue(undefined);

				const mockRegister = jest.fn();
				useSmartCardActionsMock.mockReturnValue({
					register: mockRegister,
				} as unknown as ReturnType<typeof UseSmartCardActionsExports.useSmartCardActions>);

				useScheduledRegisterMock.mockReturnValue(batchedRegisterMock);

				useSmartCardStateMock.mockReturnValue({
					status: 'errored',
					details: {
						meta: {
							definitionId: 'test-definition-id',
						},
					},
					error: {
						name: 'TestError',
						kind: 'error',
						type: 'TestError',
					},
				});

				render(
					<SmartCardProvider client={new CardClient()}>
						<TestComponent
							enableResolve={true}
							href="https://atlassianmpsa-my.sharepoint.com/personal/test"
						/>
					</SmartCardProvider>,
				);

				expect(fireEventMock).toHaveBeenCalledWith('operational.hyperlink.unresolved', {
					definitionId: 'test-definition-id',
					extensionKey: null,
					resourceType: null,
					reason: 'errored',
					error: {
						name: 'TestError',
						kind: 'error',
						type: 'TestError',
					},
				});
			});

			it('should not fire analytics event for ResolveUnsupportedError', async () => {
				useSmartCardActionsMock.mockReturnValue({
					register: mockRegister,
				} as unknown as ReturnType<typeof UseSmartCardActionsExports.useSmartCardActions>);

				useScheduledRegisterMock.mockReturnValue(batchedRegisterMock);
				useSmartCardStateMock.mockReturnValue({
					status: 'errored',
					details: {
						meta: {
							definitionId: 'test-definition-id',
						},
					},
					error: {
						name: 'ResolveUnsupportedError',
						kind: 'error',
						type: 'ResolveUnsupportedError',
					},
				});

				render(
					<SmartCardProvider client={new CardClient()}>
						<TestComponent
							enableResolve={true}
							href="https://atlassianmpsa-my.sharepoint.com/personal/test"
						/>
					</SmartCardProvider>,
				);

				expect(fireEventMock).not.toHaveBeenCalledWith(
					'operational.hyperlink.unresolved',
					expect.any(Object),
				);
			});

			it('should not fire analytics event for UnsupportedError', async () => {
				useSmartCardActionsMock.mockReturnValue({
					register: mockRegister,
				} as unknown as ReturnType<typeof UseSmartCardActionsExports.useSmartCardActions>);

				useScheduledRegisterMock.mockReturnValue(batchedRegisterMock);

				useSmartCardStateMock.mockReturnValue({
					status: 'errored',
					details: {
						meta: {
							definitionId: 'test-definition-id',
						},
					},
					error: {
						name: 'UnsupportedError',
						kind: 'error',
						type: 'UnsupportedError',
					},
				});

				render(
					<SmartCardProvider client={new CardClient()}>
						<TestComponent
							enableResolve={true}
							href="https://atlassianmpsa-my.sharepoint.com/personal/test"
						/>
					</SmartCardProvider>,
				);

				expect(fireEventMock).not.toHaveBeenCalledWith(
					'operational.hyperlink.unresolved',
					expect.any(Object),
				);
			});

			it('should not fire analytics event for InvalidUrlError', async () => {
				useSmartCardActionsMock.mockReturnValue({
					register: mockRegister,
				} as unknown as ReturnType<typeof UseSmartCardActionsExports.useSmartCardActions>);

				useScheduledRegisterMock.mockReturnValue(batchedRegisterMock);

				useSmartCardStateMock.mockReturnValue({
					status: 'errored',
					details: {
						meta: {
							definitionId: 'test-definition-id',
						},
					},
					error: {
						name: 'InvalidUrlError',
					},
				});

				render(
					<SmartCardProvider client={new CardClient()}>
						<TestComponent
							enableResolve={true}
							href="https://atlassianmpsa-my.sharepoint.com/personal/test"
						/>
					</SmartCardProvider>,
				);

				expect(fireEventMock).not.toHaveBeenCalledWith(
					'operational.hyperlink.unresolved',
					expect.any(Object),
				);
			});
		});
	});
});
