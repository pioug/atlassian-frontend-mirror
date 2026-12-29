import React from 'react';

import { MEDIA_CONTEXT } from '@atlaskit/analytics-namespaced-context/MediaAnalyticsContext';
import AnalyticsListener from '@atlaskit/analytics-next/AnalyticsListener';
import { RequestError } from '@atlaskit/media-client';
import { createMediaSubject } from '@atlaskit/media-client/create-media-subject';
import { fromObservable } from '@atlaskit/media-client/from-observable';
import type { TouchFileDescriptor } from '@atlaskit/media-client/media-store/types';
import { ANALYTICS_MEDIA_CHANNEL } from '@atlaskit/media-common/constants';
import { fakeMediaClient } from '@atlaskit/media-test-helpers/fakeMediaClient';
import { screen } from '@atlassian/testing-library/screen';
import { render, waitFor } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';

import { type LocalUploadConfig } from '../../../../src/components/types';
import { type BrowserConfig } from '../../../../src/types';
import * as failUfoWrapper from '../../../util/failMediaUploadUfoExperience';
// Spy on the individual UFO experience modules rather than the aggregating '../util/ufoExperiences'
// barrel: localUploadReact now imports these functions directly from their own modules, so spying the
// barrel's re-exports would not intercept the calls made by the component under test.
import * as startUfoWrapper from '../../../util/startMediaUploadUfoExperience';
import * as succeedUfoWrapper from '../../../util/succeedMediaUploadUfoExperience';
import { Browser } from '../../browser/browser';

jest.mock('@atlaskit/platform-feature-flags/fg');

const getFileInput = () => screen.getByTestId('media-picker-file-input') as HTMLInputElement;
const createTestFile = () => new File(['file contents'], 'hello.txt', { type: 'text/plain' });

describe('Browser analytics instrumentation', () => {
	const browseConfig: BrowserConfig & LocalUploadConfig = {
		uploadParams: {},
	};
	const uploadId = 'upload id';
	let oldDateNow: () => number;
	let mockstartMediaUploadUfoExperience: jest.SpyInstance;
	let mocksucceedMediaUploadUfoExperience: jest.SpyInstance;
	let mockfailMediaUploadUfoExperience: jest.SpyInstance;

	const mediaClient = fakeMediaClient();
	let fileStateObservable = createMediaSubject();
	mediaClient.file.upload = jest.fn(() => {
		return fromObservable(fileStateObservable);
	});

	beforeEach(() => {
		oldDateNow = Date.now;
		Date.now = () => 111;
		jest.clearAllMocks();
		mockstartMediaUploadUfoExperience = jest.spyOn(
			startUfoWrapper,
			'startMediaUploadUfoExperience',
		);
		mocksucceedMediaUploadUfoExperience = jest.spyOn(
			succeedUfoWrapper,
			'succeedMediaUploadUfoExperience',
		);
		mockfailMediaUploadUfoExperience = jest.spyOn(failUfoWrapper, 'failMediaUploadUfoExperience');
		fileStateObservable = createMediaSubject();
	});

	afterEach(() => {
		Date.now = oldDateNow;
		mockstartMediaUploadUfoExperience.mockRestore();
		mocksucceedMediaUploadUfoExperience.mockRestore();
		mockfailMediaUploadUfoExperience.mockRestore();
	});

	it('should fire a commenced event on uploadsStart', async () => {
		const user = userEvent.setup();
		mediaClient.file.touchFiles = jest.fn((descriptors: TouchFileDescriptor[]) =>
			Promise.resolve({
				created: descriptors.map(({ fileId }) => ({ fileId, uploadId })),
				rejected: [],
			}),
		);
		const onEvent = jest.fn();
		render(
			<AnalyticsListener onEvent={onEvent} channel={ANALYTICS_MEDIA_CHANNEL}>
				<Browser mediaClient={mediaClient} config={browseConfig} />
			</AnalyticsListener>,
		);
		await user.upload(getFileInput(), createTestFile());

		await waitFor(() => {
			expect(onEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					context: [
						{
							packageName: expect.any(String),
							packageVersion: expect.any(String),
							componentName: 'browser',
							component: 'browser',
							[MEDIA_CONTEXT]: {
								featureFlags: undefined,
							},
						},
					],
					payload: {
						eventType: 'operational',
						action: 'commenced',
						actionSubject: 'mediaUpload',
						actionSubjectId: 'localMedia',
						attributes: {
							sourceType: 'local',
							fileAttributes: {
								fileId: expect.any(String),
								fileMimetype: 'text/plain',
								fileSize: 13,
							},
							serviceName: 'upload',
							traceContext: { traceId: expect.any(String) },
						},
					},
				}),
				ANALYTICS_MEDIA_CHANNEL,
			);
		});
		expect(mockstartMediaUploadUfoExperience).toHaveBeenCalledTimes(1);
		expect(mockstartMediaUploadUfoExperience).toHaveBeenCalledWith(expect.any(String), 'browser');
	});

	it('should fire an uploaded success event on end', async () => {
		const user = userEvent.setup();
		mediaClient.file.touchFiles = jest.fn((descriptors: TouchFileDescriptor[]) =>
			Promise.resolve({
				created: descriptors.map(({ fileId }) => ({ fileId, uploadId })),
				rejected: [],
			}),
		);
		const onEvent = jest.fn();
		render(
			<AnalyticsListener onEvent={onEvent} channel={ANALYTICS_MEDIA_CHANNEL}>
				<Browser mediaClient={mediaClient} config={browseConfig} />
			</AnalyticsListener>,
		);
		await user.upload(getFileInput(), createTestFile());

		await waitFor(() => {
			expect(onEvent).toHaveBeenNthCalledWith(
				1,
				expect.objectContaining({
					context: [
						{
							packageName: expect.any(String),
							packageVersion: expect.any(String),
							componentName: 'browser',
							component: 'browser',
							[MEDIA_CONTEXT]: {
								featureFlags: undefined,
							},
						},
					],
					payload: {
						eventType: 'operational',
						action: 'commenced',
						actionSubject: 'mediaUpload',
						actionSubjectId: 'localMedia',
						attributes: {
							sourceType: 'local',
							fileAttributes: {
								fileId: expect.any(String),
								fileMimetype: 'text/plain',
								fileSize: 13,
							},
							serviceName: 'upload',
							traceContext: { traceId: expect.any(String) },
						},
					},
				}),
				ANALYTICS_MEDIA_CHANNEL,
			);
		});

		fileStateObservable.next({
			id: 'file id',
			mediaType: 'doc',
			name: '',
			mimeType: 'text/plain',
			size: 13,
			status: 'processing',
		});

		expect(onEvent).toHaveBeenNthCalledWith(
			2,
			expect.objectContaining({
				context: [
					{
						packageName: expect.any(String),
						packageVersion: expect.any(String),
						componentName: 'browser',
						component: 'browser',
						[MEDIA_CONTEXT]: {
							featureFlags: undefined,
						},
					},
				],
				payload: {
					eventType: 'operational',
					action: 'succeeded',
					actionSubject: 'mediaUpload',
					actionSubjectId: 'localMedia',
					attributes: {
						status: 'success',
						sourceType: 'local',
						fileAttributes: {
							fileId: expect.any(String),
							fileMimetype: 'text/plain',
							fileSize: 13,
						},
						serviceName: 'upload',
						uploadDurationMsec: expect.any(Number),
						traceContext: { traceId: expect.any(String) },
					},
				},
			}),
			ANALYTICS_MEDIA_CHANNEL,
		);

		expect(mocksucceedMediaUploadUfoExperience).toHaveBeenCalledWith(expect.any(String), {
			fileId: expect.any(String),
			fileSize: 13,
			fileMimetype: 'text/plain',
		});
	});

	it('should fire an uploaded fail event on end', async () => {
		const user = userEvent.setup();
		mediaClient.file.touchFiles = jest.fn((descriptors: TouchFileDescriptor[]) =>
			Promise.resolve({
				created: descriptors.map(({ fileId }) => ({ fileId, uploadId })),
				rejected: [],
			}),
		);
		const onEvent = jest.fn();
		render(
			<AnalyticsListener onEvent={onEvent} channel={ANALYTICS_MEDIA_CHANNEL}>
				<Browser mediaClient={mediaClient} config={browseConfig} />
			</AnalyticsListener>,
		);
		await user.upload(getFileInput(), createTestFile());

		await waitFor(() => {
			expect(onEvent).toHaveBeenNthCalledWith(
				1,
				expect.objectContaining({
					context: [
						{
							packageName: expect.any(String),
							packageVersion: expect.any(String),
							componentName: 'browser',
							component: 'browser',
							[MEDIA_CONTEXT]: {
								featureFlags: undefined,
							},
						},
					],
					payload: {
						eventType: 'operational',
						action: 'commenced',
						actionSubject: 'mediaUpload',
						actionSubjectId: 'localMedia',
						attributes: {
							sourceType: 'local',
							fileAttributes: {
								fileId: expect.any(String),
								fileMimetype: 'text/plain',
								fileSize: 13,
							},
							serviceName: 'upload',
							traceContext: { traceId: expect.any(String) },
						},
					},
				}),
				ANALYTICS_MEDIA_CHANNEL,
			);
		});

		fileStateObservable.error(
			new RequestError('serverBadGateway', {
				method: 'GET',
				endpoint: '/some-endpoint',
				mediaRegion: 'some-region',
				mediaEnv: 'some-env',
			}),
		);

		expect(onEvent).toHaveBeenNthCalledWith(
			2,
			expect.objectContaining({
				context: [
					{
						packageName: expect.any(String),
						packageVersion: expect.any(String),
						componentName: 'browser',
						component: 'browser',
						[MEDIA_CONTEXT]: {
							featureFlags: undefined,
						},
					},
				],
				payload: {
					eventType: 'operational',
					action: 'failed',
					actionSubject: 'mediaUpload',
					actionSubjectId: 'localMedia',
					attributes: {
						status: 'fail',
						failReason: 'upload_fail',
						error: 'serverBadGateway',
						request: {
							method: 'GET',
							endpoint: '/some-endpoint',
							mediaRegion: 'some-region',
							mediaEnv: 'some-env',
						},
						sourceType: 'local',
						serviceName: 'upload',
						fileAttributes: {
							fileId: expect.any(String),
						},
						uploadDurationMsec: expect.any(Number),
						traceContext: { traceId: expect.any(String) },
						errorDetail: expect.any(String),
					},
				},
			}),
			ANALYTICS_MEDIA_CHANNEL,
		);
		expect(mockfailMediaUploadUfoExperience).toHaveBeenCalledWith(expect.any(String), {
			failReason: 'upload_fail',
			error: 'serverBadGateway',
			request: {
				method: 'GET',
				endpoint: '/some-endpoint',
				mediaRegion: 'some-region',
				mediaEnv: 'some-env',
			},
			fileAttributes: {
				fileId: expect.any(String),
			},
			uploadDurationMsec: expect.any(Number),
			errorDetail: expect.any(String),
		});
	});

	it('should populate upload duration time', async () => {
		const user = userEvent.setup();
		mediaClient.file.touchFiles = jest.fn(async (descriptors: TouchFileDescriptor[]) =>
			Promise.resolve({
				created: descriptors.map(({ fileId }) => ({ fileId, uploadId })),
				rejected: [],
			}),
		);
		const onEvent = jest.fn();
		render(
			<AnalyticsListener onEvent={onEvent} channel={ANALYTICS_MEDIA_CHANNEL}>
				<Browser mediaClient={mediaClient} config={browseConfig} />
			</AnalyticsListener>,
		);
		await user.upload(getFileInput(), createTestFile());

		await waitFor(() => {
			expect(onEvent).toHaveBeenNthCalledWith(
				1,
				expect.objectContaining({
					context: [
						{
							packageName: expect.any(String),
							packageVersion: expect.any(String),
							componentName: 'browser',
							component: 'browser',
							[MEDIA_CONTEXT]: {
								featureFlags: undefined,
							},
						},
					],
					payload: {
						eventType: 'operational',
						action: 'commenced',
						actionSubject: 'mediaUpload',
						actionSubjectId: 'localMedia',
						attributes: {
							sourceType: 'local',
							fileAttributes: {
								fileId: expect.any(String),
								fileMimetype: 'text/plain',
								fileSize: 13,
							},
							serviceName: 'upload',
							traceContext: { traceId: expect.any(String) },
						},
					},
				}),
				ANALYTICS_MEDIA_CHANNEL,
			);
		});

		fileStateObservable.next({
			id: '123',
			mediaType: 'doc',
			name: '',
			mimeType: 'text/plain',
			size: 13,
			status: 'processing',
		});

		expect(onEvent).toHaveBeenNthCalledWith(
			2,
			expect.objectContaining({
				context: [
					{
						packageName: expect.any(String),
						packageVersion: expect.any(String),
						componentName: 'browser',
						component: 'browser',
						[MEDIA_CONTEXT]: {
							featureFlags: undefined,
						},
					},
				],
				payload: {
					eventType: 'operational',
					action: 'succeeded',
					actionSubject: 'mediaUpload',
					actionSubjectId: 'localMedia',
					attributes: {
						status: 'success',
						sourceType: 'local',
						fileAttributes: {
							fileId: expect.any(String),
							fileMimetype: 'text/plain',
							fileSize: 13,
						},
						serviceName: 'upload',
						uploadDurationMsec: expect.any(Number),
						traceContext: { traceId: expect.any(String) },
					},
				},
			}),
			ANALYTICS_MEDIA_CHANNEL,
		);
		expect(mockstartMediaUploadUfoExperience).toHaveBeenCalledTimes(1);
		expect(mocksucceedMediaUploadUfoExperience).toHaveBeenCalledWith(expect.any(String), {
			fileId: expect.any(String),
			fileSize: 13,
			fileMimetype: 'text/plain',
		});
	});

	it('should not introduce any accessibility violations', async () => {
		render(
			<AnalyticsListener onEvent={jest.fn()} channel={ANALYTICS_MEDIA_CHANNEL}>
				<Browser mediaClient={mediaClient} config={browseConfig} />
			</AnalyticsListener>,
		);
		await expect(document.body).toBeAccessible();
	});
});
