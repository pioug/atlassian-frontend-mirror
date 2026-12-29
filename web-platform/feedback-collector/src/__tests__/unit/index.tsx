import React from 'react';

import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import FeedbackCollector from '../../components/FeedbackCollector';
import FeedbackFlag from '../../components/FeedbackFlag';
import FeedbackForm, { type OptionType } from '../../components/FeedbackForm';
import type { FormFields } from '../../types';
import { customFieldRecords, emptyOptionData } from './_data';

jest.mock('../../i18n/fr', () => ({
	'feedback-collector.feedback-title': 'Translated feedback title (FR)',
}));

const renderFeedbackCollector = (props = {}) =>
	render(
		<FeedbackCollector
			locale={'en'}
			onClose={() => {}}
			onSubmit={() => {}}
			name="name"
			entrypointId="entrypoint_id"
			{...props}
		/>,
	);

describe('Feedback Collector unit tests', () => {
	let getEntitlementInformationSpy: jest.SpyInstance;

	beforeEach(() => {
		getEntitlementInformationSpy = jest
			.spyOn(FeedbackCollector.prototype, 'getEntitlementInformation')
			// @ts-ignore
			.mockImplementation(() => {
				return null;
			});
	});

	afterEach(() => {
		getEntitlementInformationSpy.mockRestore();
	});
	describe('Feedback integration', () => {
		test('shows the required fields summary by default', () => {
			renderFeedbackCollector({});
			expect(screen.getByText('Required fields are marked with an asterisk')).toBeInTheDocument();
		});

		test('hides the required fields summary when showRequiredFieldsSummary is false', () => {
			renderFeedbackCollector({ showRequiredFieldsSummary: false });
			expect(
				screen.queryByText('Required fields are marked with an asterisk'),
			).not.toBeInTheDocument();
		});

		test('shows the required fields summary when showRequiredFieldsSummary is true', () => {
			renderFeedbackCollector({ showRequiredFieldsSummary: true });
			expect(screen.getByText('Required fields are marked with an asterisk')).toBeInTheDocument();
		});

		describe('Transforming form values into format', () => {
			let feedbackCollector: FeedbackCollector;
			beforeEach(() => {
				feedbackCollector = new FeedbackCollector({
					...FeedbackCollector.defaultProps,
					entrypointId: 'entrypoint_id',
				});
			});

			test('value is selected, everything else is empty', async () => {
				const formValues: FormFields = {
					type: 'bug',
					description: '',
					canBeContacted: false,
					enrollInResearchGroup: false,
				};

				const resultValues = {
					fields: [
						{
							id: 'customfield_10042',
							value: {
								id: '10105',
							},
						},
						{
							id: 'summary',
							value: '',
						},
						{
							id: 'description',
							value: '',
						},
						{
							id: 'aaidOrHash',
							value: undefined,
						},
						{
							id: 'customfield_10045',
							value: 'unknown',
						},
						{
							id: 'customfield_10043',
							value: [{ id: '10111' }],
						},
						{
							id: 'customfield_10044',
							value: [{ id: '10112' }],
						},
					],
				};

				const resultJsd = await feedbackCollector.mapFormToJSD(formValues);

				expect(resultJsd).toEqual(resultValues);
			});

			test('value is selected, description is filled, everything else is empty', async () => {
				const formValues: FormFields = {
					type: 'comment',
					description: 'some text',
					canBeContacted: false,
					enrollInResearchGroup: false,
				};

				const resultValues = {
					fields: [
						{
							id: 'customfield_10042',
							value: {
								id: '10106',
							},
						},
						{
							id: 'summary',
							value: 'some text',
						},
						{
							id: 'description',
							value: 'some text',
						},
						{
							id: 'aaidOrHash',
							value: undefined,
						},
						{
							id: 'customfield_10045',
							value: 'unknown',
						},
						{
							id: 'customfield_10043',
							value: [{ id: '10111' }],
						},
						{
							id: 'customfield_10044',
							value: [{ id: '10112' }],
						},
					],
				};

				const resultJsd = await feedbackCollector.mapFormToJSD(formValues);

				expect(resultJsd).toEqual(resultValues);
			});

			test('value is selected, description is filled, consent to contact is given', async () => {
				const formValues: FormFields = {
					type: 'suggestion',
					description: 'some text',
					canBeContacted: true,
					enrollInResearchGroup: false,
				};

				const resultValues = {
					fields: [
						{
							id: 'customfield_10042',
							value: {
								id: '10107',
							},
						},
						{
							id: 'summary',
							value: 'some text',
						},
						{
							id: 'description',
							value: 'some text',
						},
						{
							id: 'aaidOrHash',
							value: undefined,
						},
						{
							id: 'customfield_10045',
							value: 'unknown',
						},
						{
							id: 'customfield_10043',
							value: [{ id: '10109' }],
						},
						{
							id: 'customfield_10044',
							value: [{ id: '10112' }],
						},
					],
				};

				const resultJsd = await feedbackCollector.mapFormToJSD(formValues);

				expect(resultJsd).toEqual(resultValues);
			});

			test('value is selected, description is filled, consent to contact is given, enrolled in research', async () => {
				const formValues: FormFields = {
					type: 'question',
					description: 'some text',
					canBeContacted: true,
					enrollInResearchGroup: true,
				};

				const resultValues = {
					fields: [
						{
							id: 'customfield_10042',
							value: {
								id: '10108',
							},
						},
						{
							id: 'summary',
							value: 'some text',
						},
						{
							id: 'description',
							value: 'some text',
						},
						{
							id: 'aaidOrHash',
							value: undefined,
						},
						{
							id: 'customfield_10045',
							value: 'unknown',
						},
						{
							id: 'customfield_10043',
							value: [
								{
									id: '10109',
								},
							],
						},
						{
							id: 'customfield_10044',
							value: [
								{
									id: '10110',
								},
							],
						},
					],
				};

				const resultJsd = await feedbackCollector.mapFormToJSD(formValues);

				expect(resultJsd).toEqual(resultValues);
			});
		});

		describe('Without reason select', () => {
			let feedbackCollector: FeedbackCollector;
			beforeEach(() => {
				feedbackCollector = new FeedbackCollector({
					...FeedbackCollector.defaultProps,
					entrypointId: 'entrypoint_id',
					name: 'name',
				});
			});
			test('Should set feedback without a feedback type', async () => {
				const formValues: FormFields = {
					type: 'question',
					description: 'some text',
					canBeContacted: true,
					enrollInResearchGroup: true,
				};

				const resultValues = {
					fields: [
						{
							id: 'customfield_10042',
							value: {
								id: '10108',
							},
						},
						{
							id: 'summary',
							value: 'some text',
						},
						{
							id: 'description',
							value: 'some text',
						},
						{
							id: 'aaidOrHash',
							value: undefined,
						},
						{
							id: 'customfield_10045',
							value: 'name',
						},
						{
							id: 'customfield_10043',
							value: [
								{
									id: '10109',
								},
							],
						},
						{
							id: 'customfield_10044',
							value: [
								{
									id: '10110',
								},
							],
						},
					],
				};

				const resultJsd = await feedbackCollector.mapFormToJSD(formValues);

				expect(resultJsd).toEqual(resultValues);
			});

			test('should add context with email', async () => {
				feedbackCollector = new FeedbackCollector({
					...FeedbackCollector.defaultProps,
					entrypointId: 'entrypoint_id',
					email: 'test@test.com',
					name: 'name',
				});

				const formValues: FormFields = {
					type: 'question',
					description: 'some text',
					canBeContacted: true,
					enrollInResearchGroup: true,
				};

				const resultValues = {
					fields: [
						{
							id: 'customfield_10042',
							value: {
								id: '10108',
							},
						},
						{
							id: 'summary',
							value: 'some text',
						},
						{
							id: 'description',
							value: 'some text',
						},
						{
							id: 'aaidOrHash',
							value: undefined,
						},
						{
							id: 'customfield_10045',
							value: 'name',
						},
						{
							id: 'customfield_10043',
							value: [
								{
									id: '10109',
								},
							],
						},
						{
							id: 'customfield_10044',
							value: [
								{
									id: '10110',
								},
							],
						},
						{
							id: 'customfield_10047',
							value: 'email: test@test.com',
						},
					],
				};

				const resultJsd = await feedbackCollector.mapFormToJSD(formValues);

				expect(resultJsd).toEqual(resultValues);
			});

			test('should add email to existing context', async () => {
				feedbackCollector = new FeedbackCollector({
					...FeedbackCollector.defaultProps,
					entrypointId: 'entrypoint_id',
					email: 'test@test.com',
					name: 'name',
					additionalFields: [
						{
							id: 'customfield_10047',
							value: 'This is a test\nWe have some formatting here',
						},
					],
				});
				const formValues: FormFields = {
					type: 'question',
					description: 'some text',
					canBeContacted: true,
					enrollInResearchGroup: true,
				};

				const resultValues = {
					fields: [
						{
							id: 'customfield_10042',
							value: {
								id: '10108',
							},
						},
						{
							id: 'summary',
							value: 'some text',
						},
						{
							id: 'description',
							value: 'some text',
						},
						{
							id: 'aaidOrHash',
							value: undefined,
						},
						{
							id: 'customfield_10045',
							value: 'name',
						},
						{
							id: 'customfield_10043',
							value: [
								{
									id: '10109',
								},
							],
						},
						{
							id: 'customfield_10044',
							value: [
								{
									id: '10110',
								},
							],
						},
						{
							id: 'customfield_10047',
							value: `This is a test
We have some formatting here
        email: test@test.com`,
						},
					],
				};

				const resultJsd = await feedbackCollector.mapFormToJSD(formValues);

				expect(resultJsd).toEqual(resultValues);
			});
		});

		describe('With custom copy', () => {
			const customPreamble = 'Your feedback means a lot to us, thank you.';

			test('Should render the custom copy in the component without reason select', () => {
				const { getByTestId } = renderFeedbackCollector({
					showTypeField: false,
					feedbackTitle: 'Custom title',
					feedbackTitleDetails: (
						<>
							<div data-testid="test-preamble-content">
								Your feedback means a lot to us, thank you.
							</div>
						</>
					),
					summaryPlaceholder: 'Enter your feedback here',
					canBeContactedLabel: (
						<p id="test-contacted-content">Atlassian can contact me about my feedback</p>
					),
					enrolInResearchLabel: (
						<p id="test-research-content">Please enroll me in research program</p>
					),
				});
				expect(getByTestId('test-preamble-content').textContent).toEqual(customPreamble);
			});

			test('Should render the custom copy in the component with reason select', () => {
				const { getAllByRole, getByRole, getByText } = renderFeedbackCollector({
					showTypeField: true,
					submitButtonLabel: 'Submit Button',
					cancelButtonLabel: 'Cancel Button',
					feedbackGroupLabels: customFieldRecords,
				});

				expect(getAllByRole('button').length).toBe(3);

				expect(getByRole('combobox', { name: 'Select feedback' })).toBeTruthy();
				expect(getByText(emptyOptionData).textContent).toEqual(emptyOptionData);
			});

			test('Should render the custom copy in the component with reason select and aaid', () => {
				const { getAllByRole, getByRole, getByText } = renderFeedbackCollector({
					atlassianAccountId: 'aaid',
					showTypeField: true,
					submitButtonLabel: 'Submit Button',
					cancelButtonLabel: 'Cancel Button',
					feedbackGroupLabels: customFieldRecords,
				});

				expect(getAllByRole('button').length).toBe(3);

				expect(getByRole('combobox', { name: 'Select feedback' })).toBeTruthy();
				expect(getByText(emptyOptionData).textContent).toEqual(emptyOptionData);
			});
		});

		test.each([undefined, 'Admin Hub feedback button'])(
			'uses the component version override when provided: %s',
			(entrypointUiVersion) => {
				const collector = new FeedbackCollector({
					...FeedbackCollector.defaultProps,
					entrypointId: 'entrypoint_id',
					entrypointUiVersion,
				});
				expect(collector.getPackageVersion()).toBe(
					entrypointUiVersion || process.env._PACKAGE_VERSION_ || 'Unknown, at least 11.0.0',
				);
			},
		);

		describe('Posting feedback', () => {
			let feedbackCollector: FeedbackCollector;
			beforeEach(() => {
				feedbackCollector = new FeedbackCollector({
					...FeedbackCollector.defaultProps,
					entrypointId: 'entrypoint_id',
				});
			});
			test('Should invoke props.onSubmit', async () => {
				class TestableFeedbackCollector extends FeedbackCollector {}

				const onSubmit = jest.fn();
				const timeoutOnSubmit = 700;
				feedbackCollector = new FeedbackCollector({
					...FeedbackCollector.defaultProps,
					entrypointId: '',
					onSubmit,
					timeoutOnSubmit,
					name: 'name',
				});
				render(
					<TestableFeedbackCollector
						onClose={() => {}}
						onSubmit={onSubmit}
						timeoutOnSubmit={timeoutOnSubmit}
						name="name"
						entrypointId=""
					/>,
				);

				// Emulates the user clicking the submit button within the rendered form.
				const feedback: FormFields = {
					type: 'empty',
					description: `This won't actually dispatch due to missing entrypointId prop`,
					canBeContacted: false,
					enrollInResearchGroup: false,
				};

				feedbackCollector.postFeedback(feedback);

				// Wait for the timeout to occur. The component will unmount before this triggers.
				await new Promise<void>((resolve) => {
					setTimeout(() => {
						resolve();
					}, timeoutOnSubmit);
				});

				expect(onSubmit).toHaveBeenCalled();
			});

			test.each`
				url               | customGatewayUrl        | expected
				${'/gateway/api'} | ${undefined}            | ${'/gateway/api'}
				${undefined}      | ${'custom-gateway-url'} | ${'custom-gateway-url'}
				${'/gateway/api'} | ${'custom-gateway-url'} | ${'custom-gateway-url'}
			`(
				'Should try to get entitlement based on url or customGatewayUrl',
				async ({ url, customGatewayUrl, expected }) => {
					feedbackCollector = new FeedbackCollector({
						...FeedbackCollector.defaultProps,
						entrypointId: 'entrypoint_id',
						url,
						customGatewayUrl,
					});

					const gatewayUrl = feedbackCollector.getGatewayUrl();
					expect(gatewayUrl).toStrictEqual(expected);

					const entitlementSpy = jest.spyOn(
						FeedbackCollector.prototype,
						'getEntitlementInformation',
					);
					entitlementSpy.mockResolvedValue([]);

					// Emulates the user clicking the submit button within the rendered form.
					const feedback: FormFields = {
						type: 'empty',
						description: `This won't actually dispatch due to missing entrypointId prop`,
						canBeContacted: false,
						enrollInResearchGroup: false,
					};

					await feedbackCollector.postFeedback(feedback);

					expect(entitlementSpy).toHaveBeenCalled();
				},
			);

			test.each`
				url                     | expected
				${'/not-a-gateway-url'} | ${'https://feedback-collector-api.services.atlassian.com/v2/feedback'}
				${'/gateway/api'}       | ${'/gateway/api/feedback-collector-api/v2/feedback'}
			`('Should call $expected when called url is $url', async ({ url, expected }) => {
				fetchMock.mockClear();
				const mocked = fetchMock.mockResponseOnce(
					JSON.stringify({
						status: 'OK',
						message: 'Successfully collected and dispatched Feedback',
					}),
				);
				render(
					<FeedbackCollector
						entrypointId="entrypoint_id"
						url={url}
						showTypeField={false}
						atlassianAccountId={'12345'}
						summaryPlaceholder="Let us know what's on your mind"
					/>,
				);
				const textarea = screen.getByPlaceholderText("Let us know what's on your mind");
				textarea.innerText = 'Some comment';
				fireEvent.change(textarea);
				const submitBtn = screen.getByTestId('feedbackCollectorSubmitBtn');
				await waitFor(() => {
					expect(submitBtn).not.toBeDisabled();
				});
				fireEvent.click(submitBtn);
				await waitFor(() => {
					expect(mocked.mock.calls?.[0]?.[0]).toBe(expected);
				});
			});

			test.each`
				url                     | customFeedbackUrl        | expected
				${'/not-a-gateway-url'} | ${undefined}             | ${'https://feedback-collector-api.services.atlassian.com/v2/feedback'}
				${'/not-a-gateway-url'} | ${'custom-feedback-url'} | ${'custom-feedback-url/v2/feedback'}
				${'/gateway/api'}       | ${undefined}             | ${'/gateway/api/feedback-collector-api/v2/feedback'}
			`(
				'Should correctly determine feedback url based on passed parameters',
				async ({ url, customFeedbackUrl, expected }) => {
					fetchMock.mockClear();
					const mocked = fetchMock.mockResponse(
						JSON.stringify({
							status: 'OK',
							message: 'Successfully collected and dispatched Feedback',
						}),
					);
					render(
						<FeedbackCollector
							entrypointId="entrypoint_id"
							url={url}
							customFeedbackUrl={customFeedbackUrl}
							showTypeField={false}
							summaryPlaceholder="Let us know what's on your mind"
						/>,
					);
					const textarea = screen.getByPlaceholderText("Let us know what's on your mind");
					textarea.innerText = 'Some comment';
					fireEvent.change(textarea);
					const submitBtn = screen.getByTestId('feedbackCollectorSubmitBtn');
					await waitFor(() => {
						expect(submitBtn).not.toBeDisabled();
					});
					fireEvent.click(submitBtn);
					await waitFor(() => {
						const calls = mocked.mock.calls;
						const hasExpectedCall = calls.some((call) => {
							const url = typeof call[0] === 'string' ? call[0] : call[0]?.url;
							return url === expected;
						});
						expect(hasExpectedCall).toBe(true);
					});
				},
			);

			test('should not send requests for entitlement if shouldGetEntitlementDetails is false', async () => {
				feedbackCollector = new FeedbackCollector({
					...FeedbackCollector.defaultProps,
					entrypointId: 'entrypoint_id',
					customGatewayUrl: '/custom-gateway-url',
					customFeedbackUrl: '/custom-feedback-url',
					shouldGetEntitlementDetails: false,
				});

				const feedback: FormFields = {
					type: 'empty',
					description: `This won't actually dispatch due to missing entrypointId prop`,
					canBeContacted: true,
					enrollInResearchGroup: false,
				};
				const entitlementSpy = jest.spyOn(FeedbackCollector.prototype, 'getEntitlementInformation');
				const gatewayUrlSpy = jest.spyOn(FeedbackCollector.prototype, 'getGatewayUrl');

				entitlementSpy.mockClear();
				gatewayUrlSpy.mockClear();
				await feedbackCollector.mapFormToJSD(feedback);

				expect(entitlementSpy).not.toHaveBeenCalled();
				expect(gatewayUrlSpy).not.toHaveBeenCalled();
			});
		});

		describe('Localisation', () => {
			test('should be supported when a locale is passed', async () => {
				const { findByText } = render(
					<FeedbackCollector locale="fr" entrypointId="entrypoint_id" />,
				);

				expect(await findByText('Translated feedback title (FR)')).toBeDefined();
			});
		});
	});

	describe('Feedback Form integration', () => {
		test('FeedbackForm should select only by default', async () => {
			const { getAllByRole } = render(
				<FeedbackForm locale={'en'} onClose={() => {}} onSubmit={async () => {}} />,
			);

			expect(getAllByRole('combobox')).toHaveLength(1);
		});

		test('FeedbackForm should render textarea when something is selected', () => {
			const { getAllByRole } = render(
				<FeedbackForm locale={'en'} onClose={() => {}} onSubmit={async () => {}} />,
			);

			const select = getAllByRole('combobox')[0];
			// @ts-expect-error TS2345: The indexed test query may return no matching element.
			fireEvent.change(select, { target: { value: 'comment' } });
			// @ts-expect-error TS2345: The indexed test query may return no matching element.
			fireEvent.keyDown(select, { key: 'Enter', code: 13 });

			expect(getAllByRole('combobox')).toHaveLength(1);
			expect(getAllByRole('textbox')).toHaveLength(1);
		});

		test('FeedbackForm should render checkboxes and textarea when something is selected', () => {
			const { getByRole, getAllByRole } = render(
				<FeedbackForm locale={'en'} onClose={() => {}} onSubmit={async () => {}} />,
			);

			const select = getByRole('combobox', { name: 'Select feedback' });
			fireEvent.change(select, { target: { value: 'comment' } });
			fireEvent.keyDown(select, { key: 'Enter', code: 13 });

			expect(getAllByRole('combobox')).toHaveLength(1);
			expect(getAllByRole('textbox')).toHaveLength(1);
			expect(getAllByRole('checkbox')).toHaveLength(2);
		});

		test('FeedbackForm should render customOptInContent only after a feedback type is selected', () => {
			const { getByRole, queryByTestId, getByTestId } = render(
				<FeedbackForm
					locale={'en'}
					onClose={() => {}}
					onSubmit={async () => {}}
					customOptInContent={<span data-testid="custom-opt-in">custom opt-in</span>}
				/>,
			);
			expect(queryByTestId('custom-opt-in')).not.toBeInTheDocument();

			const select = getByRole('combobox', { name: 'Select feedback' });
			fireEvent.change(select, { target: { value: 'comment' } });
			fireEvent.keyDown(select, { key: 'Enter', code: 13 });

			expect(getByTestId('custom-opt-in')).toBeInTheDocument();
		});

		test('FeedbackForm should render textarea and anon panel when something is selected', async () => {
			const { getByRole, getAllByRole } = render(
				<FeedbackForm
					locale={'en'}
					onClose={() => {}}
					onSubmit={async () => {}}
					anonymousFeedback={true}
				/>,
			);
			const select = getByRole('combobox', { name: 'Select feedback' });
			fireEvent.change(select, { target: { value: 'comment' } });
			fireEvent.keyDown(select, { key: 'Enter', code: 13 });

			expect(getAllByRole('combobox')).toHaveLength(1);
			expect(getAllByRole('textbox')).toHaveLength(1);
			expect(getByRole('heading', { name: 'Anonymous feedback' })).toBeInTheDocument();
		});

		test('should render a correct field label name when selectLabel is passed in', () => {
			render(
				<FeedbackForm
					locale={'en'}
					onClose={() => {}}
					onSubmit={async () => {}}
					selectLabel="test label name"
				/>,
			);
			const label = screen.getByText('test label name');
			expect(label).toBeInTheDocument();
		});

		test('should not render the link inside the label with link passed via prop', () => {
			passGate('jfp_a11y_team_feedback_collector_nested_elements');
			const { getByRole, getAllByRole } = render(
				<FeedbackForm
					locale={'en'}
					onClose={() => {}}
					onSubmit={async () => {}}
					canBeContactedLabel={<p>Test Label</p>}
					canBeContactedLink={<a href="https://test.com">Test Link</a>}
				/>,
			);

			const select = getByRole('combobox', { name: 'Select feedback' });
			fireEvent.change(select, { target: { value: 'comment' } });
			fireEvent.keyDown(select, { key: 'Enter', code: 13 });

			const checkBoxes = getAllByRole('checkbox');

			// @ts-expect-error TS2532: The queried checkbox entry may be absent at this index.
			const label = checkBoxes[0].closest('label');

			expect(label?.querySelector('a')).toBeNull();

			const policyLink = getByRole('link', { name: 'Test Link' });
			expect(policyLink).toBeVisible();
		});

		test('should not render the link inside label with default label & policy link', () => {
			passGate('jfp_a11y_team_feedback_collector_nested_elements');
			const { getByRole, getAllByRole } = render(
				<FeedbackForm locale={'en'} onClose={() => {}} onSubmit={async () => {}} />,
			);

			const select = getByRole('combobox', { name: 'Select feedback' });
			fireEvent.change(select, { target: { value: 'comment' } });
			fireEvent.keyDown(select, { key: 'Enter', code: 13 });

			const checkBoxes = getAllByRole('checkbox');

			// @ts-expect-error TS2532: The queried checkbox entry may be absent at this index.
			const label = checkBoxes[0].closest('label');

			expect(label?.querySelector('a')).toBeNull();

			const policyLink = getByRole('link', { name: /Atlassian Privacy Policy/ });
			expect(policyLink).toBeVisible();
		});

		describe('disableSubmitButton', () => {
			const enterFormData = () => {
				const select = screen.getAllByRole('combobox')[0];
				// @ts-expect-error TS2345: The indexed test query may return no matching element.
				fireEvent.change(select, { target: { value: 'comment' } });
				// @ts-expect-error TS2345: The indexed test query may return no matching element.
				fireEvent.keyDown(select, { key: 'Enter', code: 13 });

				const textarea = screen.getByRole('textbox');
				fireEvent.change(textarea, { target: { value: 'Some comment' } });
			};

			test('should disable submit button when disableSubmitButton is true and other fields are filled in', () => {
				render(
					<FeedbackForm
						locale={'en'}
						onClose={() => {}}
						onSubmit={async () => {}}
						disableSubmitButton
					/>,
				);
				enterFormData();

				const submitBtn = screen.getByTestId('feedbackCollectorSubmitBtn');
				expect(submitBtn).toBeDisabled();
			});

			test('should not disable submit button when disableSubmitButton is undefined', () => {
				render(<FeedbackForm locale={'en'} onClose={() => {}} onSubmit={async () => {}} />);
				enterFormData();

				const submitBtn = screen.getByTestId('feedbackCollectorSubmitBtn');
				expect(submitBtn).not.toBeDisabled();
			});
		});
	});

	describe('Feedback Flag', () => {
		test('FeedbackFlag should have default content', () => {
			const { getByText } = render(<FeedbackFlag />);
			const title = getByText('Thanks!');
			const description = getByText(
				'Your valuable feedback helps us continually improve our apps.',
			);
			expect(title).toBeInTheDocument();
			expect(description).toBeInTheDocument();
		});

		test('FeedbackFlag should have custom copy', () => {
			const { getByText } = render(
				<FeedbackFlag title={'Feedback Title'} description={'Feedback Description'} />,
			);

			const title = getByText('Feedback Title');
			const description = getByText('Feedback Description');
			expect(title).toBeInTheDocument();
			expect(description).toBeInTheDocument();
		});
	});
	describe('Feedback Select Type', () => {
		it('should capture and report a11y violations', async () => {
			const customFeedbackOptions: OptionType[] = [
				{
					label: 'Leave a comment',
					value: 'comment',
				},
				{
					label: 'Give a suggestion',
					value: 'suggestion',
				},
			];
			const { container } = render(
				<FeedbackForm
					locale={'en'}
					onClose={() => {}}
					onSubmit={async () => {}}
					customFeedbackOptions={customFeedbackOptions}
				/>,
			);

			await expect(container).toBeAccessible();
		});

		it('should render custom Feedback Select Options', () => {
			const customFeedbackOptions: OptionType[] = [
				{
					label: 'Leave a comment',
					value: 'comment',
				},
				{
					label: 'Give a suggestion',
					value: 'suggestion',
				},
			];
			const { getByRole } = render(
				<FeedbackForm
					locale={'en'}
					onClose={() => {}}
					onSubmit={async () => {}}
					customFeedbackOptions={customFeedbackOptions}
				/>,
			);

			const combobox = getByRole('combobox');
			fireEvent.keyDown(combobox, { key: 'ArrowDown', code: 40 });
			const options = screen.getAllByRole('option');
			expect(options).toHaveLength(customFeedbackOptions.length);
		});

		it('should keep Escape inside an open feedback type select', async () => {
			// Legacy Select stops Escape at the menu. On the top layer the browser closes only the
			// topmost layer on Escape, and the event is not stopped.
			failGate('platform-dst-top-layer');
			const mockOnEscape = jest.fn();

			render(
				<div
					onKeyDown={(event) => {
						if (event.key === 'Escape') {
							mockOnEscape();
						}
					}}
				>
					<FeedbackForm locale={'en'} onClose={() => {}} onSubmit={async () => {}} />
				</div>,
			);

			const combobox = screen.getByRole('combobox', { name: 'Select feedback' });
			fireEvent.keyDown(combobox, { key: 'ArrowDown', code: 40 });

			await waitFor(() => expect(combobox).toHaveAttribute('aria-expanded', 'true'));

			fireEvent.keyDown(combobox, { key: 'Escape', code: 'Escape' });

			await waitFor(() => expect(combobox).toHaveAttribute('aria-expanded', 'false'));
			expect(mockOnEscape).not.toHaveBeenCalled();
		});
	});

	describe('Submit button behavior', () => {
		it('should have submit button enabled by default', async () => {
			render(
				<FeedbackForm
					locale={'en'}
					onClose={() => {}}
					onSubmit={async () => {}}
					showTypeField={true}
					showDefaultTextFields={true}
				/>,
			);

			const submitBtn = screen.getByTestId('feedbackCollectorSubmitBtn');
			expect(submitBtn).not.toBeDisabled();
		});
	});

	describe('Validation error display', () => {
		it('should show validation errors after submit', async () => {
			render(
				<FeedbackForm
					locale={'en'}
					onClose={() => {}}
					onSubmit={async () => {}}
					showTypeField={true}
					showDefaultTextFields={true}
				/>,
			);

			const submitBtn = screen.getByTestId('feedbackCollectorSubmitBtn');
			fireEvent.click(submitBtn);

			await waitFor(() => {
				expect(screen.getByText('Please select a feedback type')).toBeInTheDocument();
			});
		});

		const renderForm = () =>
			render(
				<FeedbackForm
					locale="en"
					onClose={() => {}}
					onSubmit={async () => {}}
					showTypeField
					showDefaultTextFields
				/>,
			);
		const submit = () => fireEvent.click(screen.getByTestId('feedbackCollectorSubmitBtn'));
		const getCombobox = () => screen.getByRole('combobox', { name: 'Select feedback' });
		const describedText = (el: Element) =>
			(el.getAttribute('aria-describedby') ?? '')
				.split(/\s+/)
				.map((id) => document.getElementById(id)?.textContent ?? '')
				.join(' ');

		it('marks the field aria-invalid and links aria-describedby to the error text on failed submit', async () => {
			renderForm();
			submit();
			await waitFor(() => {
				expect(getCombobox()).toHaveAttribute('aria-invalid', 'true');
				expect(describedText(getCombobox())).toContain('Please select a feedback type');
			});
		});

		it('moves focus to the first invalid field on failed submit', async () => {
			renderForm();
			submit();
			await waitFor(() => expect(document.activeElement).toBe(getCombobox()));
		});

		it('clears aria-invalid once the user selects a valid feedback type', async () => {
			renderForm();
			submit();
			await waitFor(() => expect(getCombobox()).toHaveAttribute('aria-invalid', 'true'));
			fireEvent.keyDown(getCombobox(), { key: 'ArrowDown', code: 40 });
			fireEvent.keyDown(getCombobox(), { key: 'Enter', code: 13 });
			await waitFor(() => {
				expect(getCombobox()).not.toHaveAttribute('aria-invalid', 'true');
				expect(describedText(getCombobox())).not.toContain('Please select a feedback type');
			});
		});
	});

	describe('Form submission behavior', () => {
		it('should prevent form submission when invalid', async () => {
			const mockOnSubmit = jest.fn();

			render(
				<FeedbackForm
					locale={'en'}
					onClose={() => {}}
					onSubmit={mockOnSubmit}
					showTypeField={true}
					showDefaultTextFields={true}
				/>,
			);

			const submitBtn = screen.getByTestId('feedbackCollectorSubmitBtn');
			fireEvent.click(submitBtn);

			await waitFor(() => {
				expect(screen.getByText('Please select a feedback type')).toBeInTheDocument();
			});

			expect(mockOnSubmit).not.toHaveBeenCalled();
		});
	});

	describe('width', () => {
		// Legacy sets the size on the dialog. On the top layer it is on the surface inside the
		// `<dialog>`.
		const dialogWidth = () => {
			const dialog = screen.getByTestId('feedbackCollectorModalDialog');
			return [dialog, ...dialog.querySelectorAll<HTMLElement>('[style*="--modal-dialog-width"]')]
				.map((element) => element.style.getPropertyValue('--modal-dialog-width'))
				.find(Boolean);
		};

		it('should keep the default modal width when FeedbackForm has no width', () => {
			render(<FeedbackForm locale={'en'} onClose={() => {}} onSubmit={async () => {}} />);

			expect(dialogWidth()).toBe('600px');
		});

		it.each([
			['small', '400px'],
			['medium', '600px'],
			['large', '800px'],
			['x-large', '968px'],
		] as const)('should render FeedbackForm at the %s width', (width, expected) => {
			render(
				<FeedbackForm locale={'en'} onClose={() => {}} onSubmit={async () => {}} width={width} />,
			);

			expect(dialogWidth()).toBe(expected);
		});

		it('should keep the default modal width when FeedbackCollector has no width', () => {
			renderFeedbackCollector();

			expect(dialogWidth()).toBe('600px');
		});

		it('should pass the width from FeedbackCollector to the modal', () => {
			renderFeedbackCollector({ width: 'large' });

			expect(dialogWidth()).toBe('800px');
		});
	});

	describe('onCancel callback', () => {
		describe('FeedbackForm', () => {
			it('should call onClose when cancel button is clicked and onCancel is not provided', () => {
				const mockOnClose = jest.fn();

				render(<FeedbackForm locale={'en'} onClose={mockOnClose} onSubmit={async () => {}} />);

				const cancelBtn = screen.getByRole('button', { name: /cancel/i });
				fireEvent.click(cancelBtn);

				expect(mockOnClose).toHaveBeenCalledTimes(1);
			});

			it('should call both onCancel and onClose when cancel button is clicked and onCancel is provided', () => {
				const mockOnClose = jest.fn();
				const mockOnCancel = jest.fn();

				render(
					<FeedbackForm
						locale={'en'}
						onClose={mockOnClose}
						onCancel={mockOnCancel}
						onSubmit={async () => {}}
					/>,
				);

				const cancelBtn = screen.getByRole('button', { name: /cancel/i });
				fireEvent.click(cancelBtn);

				expect(mockOnCancel).toHaveBeenCalledTimes(1);
				expect(mockOnClose).toHaveBeenCalledTimes(1);
			});

			it('should call onCancel before onClose when cancel button is clicked', () => {
				const callOrder: string[] = [];
				const mockOnClose = jest.fn(() => callOrder.push('onClose'));
				const mockOnCancel = jest.fn(() => callOrder.push('onCancel'));

				render(
					<FeedbackForm
						locale={'en'}
						onClose={mockOnClose}
						onCancel={mockOnCancel}
						onSubmit={async () => {}}
					/>,
				);

				const cancelBtn = screen.getByRole('button', { name: /cancel/i });
				fireEvent.click(cancelBtn);

				expect(callOrder).toEqual(['onCancel', 'onClose']);
			});

			it('should not call onCancel when the form is submitted', async () => {
				const mockOnCancel = jest.fn();
				const mockOnClose = jest.fn();
				const mockOnSubmit = jest.fn().mockResolvedValue(undefined);

				render(
					<FeedbackForm
						locale={'en'}
						onClose={mockOnClose}
						onCancel={mockOnCancel}
						onSubmit={mockOnSubmit}
						showTypeField={false}
						showDefaultTextFields={false}
					/>,
				);

				const submitBtn = screen.getByTestId('feedbackCollectorSubmitBtn');
				fireEvent.click(submitBtn);

				await waitFor(() => {
					expect(mockOnSubmit).toHaveBeenCalledTimes(1);
				});

				expect(mockOnCancel).not.toHaveBeenCalled();
			});
		});

		describe('FeedbackCollector', () => {
			it('should work without onCancel prop (backward compatibility)', () => {
				const mockOnClose = jest.fn();

				renderFeedbackCollector({ onClose: mockOnClose });

				const cancelBtn = screen.getByRole('button', { name: /cancel/i });
				fireEvent.click(cancelBtn);

				expect(mockOnClose).toHaveBeenCalledTimes(1);
			});

			it('should call both onCancel and onClose when cancel button is clicked', () => {
				const mockOnClose = jest.fn();
				const mockOnCancel = jest.fn();

				renderFeedbackCollector({ onClose: mockOnClose, onCancel: mockOnCancel });

				const cancelBtn = screen.getByRole('button', { name: /cancel/i });
				fireEvent.click(cancelBtn);

				expect(mockOnCancel).toHaveBeenCalledTimes(1);
				expect(mockOnClose).toHaveBeenCalledTimes(1);
			});

			it('should call onCancel before onClose when cancel button is clicked', () => {
				const callOrder: string[] = [];
				const mockOnClose = jest.fn(() => callOrder.push('onClose'));
				const mockOnCancel = jest.fn(() => callOrder.push('onCancel'));

				renderFeedbackCollector({ onClose: mockOnClose, onCancel: mockOnCancel });

				const cancelBtn = screen.getByRole('button', { name: /cancel/i });
				fireEvent.click(cancelBtn);

				expect(callOrder).toEqual(['onCancel', 'onClose']);
			});
		});
	});
});
