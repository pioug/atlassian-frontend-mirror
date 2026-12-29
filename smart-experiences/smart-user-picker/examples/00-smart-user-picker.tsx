import React, { Fragment, useId, useState } from 'react';

import { IntlProvider } from 'react-intl';

import AnalyticsListener from '@atlaskit/analytics-next/AnalyticsListener';
import type UIAnalyticsEvent from '@atlaskit/analytics-next/UIAnalyticsEvent';
import Button from '@atlaskit/button/standard-button';
import Select from '@atlaskit/select/default';
import SmartUserPicker from '@atlaskit/smart-user-picker/components';
import Textfield from '@atlaskit/textfield/text-field';
import type {
	ActionTypes,
	OnChange,
	OnInputChange,
	Value,
	OptionData,
	ExternalUser,
	User,
	Team,
} from '@atlaskit/user-picker/types';

import '../example-helpers/mock-ufo';
import { search as thirdPartyIntegrationSearch } from '@atlassian/integrations/third-party/integrations';

import { options } from '../example-helpers/options';
import { useEndpointMocks } from '../example-helpers/use-endpoint-mocks';

const exampleLocales = ['en-EN', 'cs-CZ', 'da-DK', 'de-DE'];

const products = [
	{ label: 'Jira', value: 'jira' },
	{ label: 'Confluence', value: 'confluence' },
	{ label: 'People', value: 'people' },
	{ label: 'Bitbucket', value: 'bitbucket' },
];

export interface BitbucketAttributes {
	isPublicRepo?: boolean;
	workspaceIds?: string[];
	emailDomain?: string;
}

export interface ConfluenceAttributes {
	isEntitledConfluenceExternalCollaborator?: boolean;
}

type State = {
	userId: string;
	tenantId: string;
	orgId: string;
	product: string;
	includeUsers: boolean;
	includeGroups: boolean;
	includeTeams: boolean;
	includeNonLicensedUsers: boolean;
	isFilterOn: boolean;
	isMulti: boolean;
	isPrefetchOn: boolean;
	fieldId: string;
	childObjectId?: string;
	objectId?: string;
	containerId?: string;
	bootstrapOptions: boolean;
	bitbucketAttributes: BitbucketAttributes;
	confluenceAttributes: ConfluenceAttributes;
	locale: string;
	selectedOptionIds: Set<string>;
	includeThirdPartyResolvers: boolean;
};

const TENANT_ID = 'fake-tenant-id';
const ORG_ID = 'fake-org-id';

const productsMap = products
	.map((p) => ({ [p.value]: p }))
	.reduce((acc, val) => ({ ...acc, ...val }), {});

const SmartUserPickerCustomizableExample = (): React.JSX.Element => {
	const includeGuestsId = useId();
	const publicRepositoryId = useId();
	const userPickerId = useId();

	useEndpointMocks();

	let [state, setState] = useState<State>({
		userId: 'context',
		tenantId: TENANT_ID,
		orgId: ORG_ID,
		fieldId: 'storybook',
		product: 'jira',
		includeUsers: true,
		includeGroups: false,
		includeTeams: true,
		includeNonLicensedUsers: false,
		isFilterOn: false,
		isMulti: true,
		isPrefetchOn: false,
		childObjectId: undefined,
		objectId: undefined,
		containerId: undefined,
		confluenceAttributes: {
			isEntitledConfluenceExternalCollaborator: false,
		},
		bitbucketAttributes: {
			workspaceIds: ['workspace-1', 'workspace-2'],
			emailDomain: 'atlassian.com',
			isPublicRepo: true,
		},
		bootstrapOptions: false,
		locale: 'en',
		selectedOptionIds: new Set(),
		includeThirdPartyResolvers: false,
	});

	const getProductAttributes = (product: string) => {
		switch (product) {
			case 'bitbucket':
				return state.bitbucketAttributes;
			case 'confluence':
				return state.confluenceAttributes;
			default:
				return undefined;
		}
	};

	let onInputChange: OnInputChange = (query?: string, sessionId?: string) => {
		console.log(`onInputChange query=${query} sessionId=${sessionId}`);
	};

	let onEvent = (e: UIAnalyticsEvent) => {
		console.log(
			`Analytics ${e.payload.attributes.sessionId} ${e.payload.actionSubject} ${e.payload.action} `,
			e.payload,
		);
	};

	let filterOptions = (userData: OptionData[]): OptionData[] => {
		return userData.filter((option) => !state.selectedOptionIds.has(option.id));
	};

	const thirdPartyContactsResolver = async (query: string) => {
		const cloudId = 'mock-cloud-id';

		const thirdPartyContacts: OptionData[] = await thirdPartyIntegrationSearch(
			query,
			cloudId,
		).catch((e) => {
			console.log('Error fetching third-party contacts', e);
			return [];
		});

		return thirdPartyContacts;
	};

	const userResolvers = [thirdPartyContactsResolver];

	let onChange: OnChange = (value: Value, action: ActionTypes) => {
		var selectedOptionIds = state.selectedOptionIds;
		if (Array.isArray(value)) {
			value.forEach((option) => selectedOptionIds.add(option.id));
		} else {
			value && selectedOptionIds.add(value.id);
		}
		setState({
			...state,
			selectedOptionIds,
		});
	};

	let overrideByline = (item: User | ExternalUser | Team) => {
		return (item as ExternalUser).isExternal ? 'Invite to Product' : '';
	};

	let createBoolean = (
		id:
			| 'includeUsers'
			| 'includeGroups'
			| 'includeTeams'
			| 'includeNonLicensedUsers'
			| 'isPrefetchOn'
			| 'bootstrapOptions'
			| 'isMulti'
			| 'isFilterOn'
			| 'includeThirdPartyResolvers',
		label: string,
	) => {
		return (
			<div>
				{/* eslint-disable-next-line @atlaskit/design-system/no-html-checkbox */}
				<input
					checked={Boolean(state[id] as boolean)}
					id={id}
					onChange={() =>
						setState({
							...state,
							[id]: !state[id],
						})
					}
					type="checkbox"
				/>
				<label htmlFor={id}>{label}</label>
			</div>
		);
	};
	let createText = (
		id: 'userId' | 'tenantId' | 'orgId' | 'objectId' | 'childObjectId' | 'fieldId' | 'containerId',
		width: 'large' | 'medium',
	) => {
		return (
			<Textfield
				width={width}
				name={id}
				value={(state[id] as string) || ''}
				onChange={(e) => {
					setState({
						...state,
						[id]: e.currentTarget.value,
					});
				}}
			/>
		);
	};
	return (
		<div>
			<label htmlFor="product">Product</label>
			<Select
				width="medium"
				onChange={(selectedValue) => {
					if (selectedValue) {
						setState({
							...state,
							product: selectedValue.value,
						});
					}
				}}
				value={productsMap[state.product]}
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
				className="single-select"
				classNamePrefix="react-select"
				options={products}
				placeholder="Choose a Product"
			/>
			<label htmlFor="product">Locale</label>
			<Select
				options={exampleLocales.map((locale) => ({
					label: locale,
					value: locale,
				}))}
				onChange={(chosenOption) =>
					chosenOption &&
					setState({
						...state,
						locale: chosenOption.value,
					})
				}
				value={{ label: state.locale, value: state.locale }}
				width={150}
			/>
			<h5>Smart Picker props</h5>
			<label htmlFor="tenantId">
				Tenant Id
				<Button
					appearance="link"
					onClick={() => {
						setState({
							...state,
							tenantId: TENANT_ID,
							product: 'jira',
							includeGroups: false,
						});
					}}
				>
					Jdog
				</Button>
				<Button
					appearance="link"
					onClick={() => {
						setState({
							...state,
							tenantId: 'DUMMY-a5a01d21-1cc3-4f29-9565-f2bb8cd969f5',
							product: 'confluence',
							includeGroups: true,
						});
					}}
				>
					Pug
				</Button>
				<Button
					appearance="link"
					onClick={() => {
						setState({
							...state,
							tenantId: 'bitbucket',
							product: 'bitbucket',
						});
					}}
				>
					Bitbucket
				</Button>
			</label>
			{createText('tenantId', 'large')}
			<label htmlFor="orgId">
				Org Id
				<Button
					appearance="link"
					onClick={() => {
						setState({
							...state,
							orgId: ORG_ID,
						});
					}}
				>
					Mock value
				</Button>
				<Button
					appearance="link"
					onClick={() => {
						setState({
							...state,
							orgId: '3f97e0d7-a8ca-4263-91bf-3015999c8e64',
						});
					}}
				>
					Pug
				</Button>
			</label>
			{createText('orgId', 'large')}
			<label htmlFor="userId">User Id (userId)</label>
			{createText('userId', 'large')}
			<label htmlFor="fieldId">Context Id (fieldId)</label>
			{createText('fieldId', 'large')}
			{state.product === 'bitbucket' && (
				<label htmlFor="containerId">Repository Id [Optional] (containerId)</label>
			)}
			{state.product !== 'bitbucket' && (
				<label htmlFor="containerId">Container Id [Optional] (containerId)</label>
			)}
			{createText('containerId', 'large')}
			<label htmlFor="objectId">Object Id [Optional] (objectId)</label>
			{createText('objectId', 'large')}
			<label htmlFor="childObjectId">Child Object Id [Optional] (childObjectId)</label>
			{createText('childObjectId', 'large')}
			{createBoolean('includeUsers', 'include Users (includeUsers)')}
			{createBoolean('includeTeams', 'include Teams (includeTeams)')}
			{createBoolean(
				'includeNonLicensedUsers',
				'include Non Licensed Users (includeNonLicensedUsers)',
			)}
			{createBoolean('isPrefetchOn', 'Prefetch')}
			{createBoolean('bootstrapOptions', 'bootstrapOptions')}
			{createBoolean('isMulti', 'isMulti')}
			{createBoolean('isFilterOn', 'filter last selected')}
			{createBoolean('includeThirdPartyResolvers', 'include Third Party Resolvers (userResolvers)')}

			{state.product === 'confluence' && (
				<Fragment>
					<h5>Confluence props</h5>
					{createBoolean('includeGroups', 'include Groups (includeGroups)')}
					<div>
						{/* eslint-disable-next-line @atlaskit/design-system/no-html-checkbox */}
						<input
							checked={Boolean(state.confluenceAttributes.isEntitledConfluenceExternalCollaborator)}
							id={includeGuestsId}
							onChange={(e) => {
								setState({
									...state,
									confluenceAttributes: {
										...state.confluenceAttributes,
										isEntitledConfluenceExternalCollaborator:
											!state.confluenceAttributes.isEntitledConfluenceExternalCollaborator,
									},
								});
							}}
							type="checkbox"
						/>
						<label htmlFor={includeGuestsId}>include Guests</label>
					</div>
				</Fragment>
			)}

			{state.product === 'bitbucket' && (
				<Fragment>
					<h5>Bitbucket props</h5>
					<label htmlFor="workspaceIds">Workspace Ids (workspaceIds)</label>
					<Textfield
						name="workspaceIds"
						value={state.bitbucketAttributes.workspaceIds?.join(',') ?? ''}
						onChange={(e) => {
							setState({
								...state,
								bitbucketAttributes: {
									...state.bitbucketAttributes,
									workspaceIds: e.currentTarget.value ? e.currentTarget.value.split(',') : [],
								},
							});
						}}
					/>
					<label htmlFor="emailDomain">Email domain (emailDomain)</label>
					<Textfield
						name="emailDomain"
						value={state.bitbucketAttributes.emailDomain || ''}
						onChange={(e) => {
							setState({
								...state,
								bitbucketAttributes: {
									...state.bitbucketAttributes,
									emailDomain: e.currentTarget.value,
								},
							});
						}}
					/>
					<div>
						{/* eslint-disable-next-line @atlaskit/design-system/no-html-checkbox */}
						<input
							checked={Boolean(state.bitbucketAttributes.isPublicRepo)}
							id={publicRepositoryId}
							onChange={(e) => {
								setState({
									...state,
									bitbucketAttributes: {
										...state.bitbucketAttributes,
										isPublicRepo: !state.bitbucketAttributes.isPublicRepo,
									},
								});
							}}
							type="checkbox"
						/>
						<label htmlFor={publicRepositoryId}>is Public Repository (isPublicRepo)</label>
					</div>
				</Fragment>
			)}
			<hr role="presentation" />
			<label htmlFor={userPickerId}>User Picker</label>
			<AnalyticsListener onEvent={onEvent} channel="fabric-elements">
				<IntlProvider locale={state.locale}>
					<SmartUserPicker
						maxOptions={10}
						isMulti={state.isMulti}
						includeUsers={state.includeUsers}
						includeGroups={state.includeGroups}
						includeTeams={state.includeTeams}
						includeNonLicensedUsers={state.includeNonLicensedUsers}
						fieldId={state.fieldId}
						onChange={onChange}
						onInputChange={onInputChange}
						principalId={state.userId}
						siteId={state.tenantId}
						orgId={state.orgId}
						productKey={state.product}
						objectId={state.objectId}
						containerId={state.containerId}
						childObjectId={state.childObjectId}
						debounceTime={400}
						prefetch={state.isPrefetchOn}
						filterOptions={state.isFilterOn ? filterOptions : undefined}
						bootstrapOptions={state.bootstrapOptions ? options : undefined}
						productAttributes={getProductAttributes(state.product)}
						onError={(e) => {
							console.error(e);
						}}
						overrideByline={overrideByline}
						inputId={userPickerId}
						userResolvers={state.includeThirdPartyResolvers ? userResolvers : undefined}
					/>
				</IntlProvider>
			</AnalyticsListener>
		</div>
	);
};

export default SmartUserPickerCustomizableExample;
