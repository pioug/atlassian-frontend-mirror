import React, { useCallback, useRef, useState, Fragment, forwardRef } from 'react';

import fetchMock from 'fetch-mock/cjs/client';
import { IntlProvider } from 'react-intl';

import createAndFireEvent from '@atlaskit/analytics-next/createAndFireEvents';
import { useAnalyticsEvents } from '@atlaskit/analytics-next/useAnalyticsEvents';
import Button from '@atlaskit/button/default/button';
import { LinkPicker } from '@atlaskit/link-picker';
import type { LinkPickerProps, LinkSearchListItemData } from '@atlaskit/link-picker/types';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import { Popup } from '@atlaskit/popup/popup';
import type { PopupProps } from '@atlaskit/popup/types';
import { Card } from '@atlaskit/smart-card/card/lazy';
import { SmartLinkSize, ActionName } from '@atlaskit/smart-card/enums';
import { FooterBlock } from '@atlaskit/smart-card/footer-block';
import { TitleBlock } from '@atlaskit/smart-card/title-block';

const OBJECT_RESOLVER_SERVICE_ENDPOINT = 'glob:*/gateway/api/object-resolver/*';

import { useSmartLinkLifecycleAnalytics } from '@atlaskit/link-analytics/use-smart-link-lifecycle-analytics';
import { icon } from '@atlaskit/link-test-helpers/images';
import { token } from '@atlaskit/tokens';

const linkPickerResults: LinkSearchListItemData[] = [
	{
		objectId: '1',
		url: 'https://product-fabric.atlassian.net/browse/FAB-1520',
		name: "FAB-1520 UI: Poor man's search",
		container: 'Fabric',
		icon,
		iconAlt: 'test',
		lastViewedDate: new Date('2016-11-25T05:21:01.112Z'),
	},
	{
		objectId: '2',
		url: 'https://product-fabric.atlassian.net/browse/FAB-1558',
		name: 'FAB-1558 Investigate the 25% empty experience problem',
		container: 'Fabric',
		icon,
		iconAlt: 'test',
		lastViewedDate: new Date('2016-11-24T23:55:20.712Z'),
	},
];

export const generateResolvedLink = (
	resourceUrl: string,
): {
	body: {
		data: {
			'@context': {
				'@vocab': string;
				atlassian: string;
				schema: string;
			};
			'@type': string[];
			'atlassian:priority': {
				'@type': string;
				name: string;
			};
			generator: {
				'@id': string;
				'@type': string;
				name: string;
			};
			name: string;
			summary: string;
			url: string;
		};
		meta: {
			access: string;
			auth: never[];
			definitionId: string;
			key: string;
			product: string;
			resourceType: string;
		};
	};
	status: number;
} => ({
	status: 200,
	body: {
		data: {
			'@context': {
				'@vocab': 'https://www.w3.org/ns/activitystreams#',
				atlassian: 'https://schema.atlassian.com/ns/vocabulary#',
				schema: 'http://schema.org/',
			},
			'@type': ['atlassian:Task', 'Object'],
			'atlassian:priority': {
				'@type': 'Object',
				name: 'Minor',
			},
			generator: {
				'@id': 'https://www.atlassian.com/#Jira',
				'@type': 'Application',
				name: 'Jira',
			},
			url: resourceUrl,
			name: `(Mock) ${resourceUrl}`,
			summary:
				'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus ullamcorper, orci ac posuere efficitur, diam nisl rutrum ex, eget rutrum lectus risus a dui.',
		},
		meta: {
			access: 'granted',
			auth: [],
			definitionId: 'jira-object-provider',
			key: 'jira-object-provider',
			product: 'jira',
			resourceType: 'issue',
		},
	},
});

fetchMock.post(
	OBJECT_RESOLVER_SERVICE_ENDPOINT,
	(_: any, opts: any) => {
		const reqs = JSON.parse(String(opts?.body) ?? '[]');

		if (!Array.isArray(reqs)) {
			throw new Error('Invalid request');
		}

		return Promise.resolve(reqs.map((req) => generateResolvedLink(req?.resourceUrl ?? 'UNKNOWN')));
	},
	{
		delay: 200,
	},
);

const SOME_CHANNEL = 'atlaskit';

const EditTrigger = forwardRef<HTMLDivElement>((props, ref) => {
	// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
	return <div ref={ref} {...props} style={{ float: 'right' }}></div>;
});

const LinkPickerPopup = ({
	isOpen,
	handleToggle,
	trigger,
	placement = 'bottom-start',
	...props
}: {
	handleToggle: () => void;
	isOpen: boolean;
	placement?: PopupProps['placement'];
	trigger: PopupProps['trigger'];
} & Omit<LinkPickerProps, 'onCancel'>) => {
	return (
		<Popup
			isOpen={isOpen}
			autoFocus={false}
			onClose={handleToggle}
			content={({ update }) => (
				<LinkPicker onContentResize={update} onCancel={handleToggle} {...props} />
			)}
			placement={placement}
			trigger={trigger}
		/>
	);
};

function LifecycleAnalytics() {
	const [isOpen, setIsOpen] = useState(false);
	const [editingLink, setEditLink] = useState<string | null>(null);

	const [links, setLinks] = useState<{ id: string; url: string }[]>([
		{ id: `${Date.now()}`, url: 'https://atlassian.com' },
	]);

	const { createAnalyticsEvent } = useAnalyticsEvents();
	const linkAnalytics = useSmartLinkLifecycleAnalytics();

	const handleToggle = useCallback(() => setIsOpen((prev) => !prev), [setIsOpen]);

	const handleSubmit: LinkPickerProps['onSubmit'] = useCallback(
		(payload, analytic) => {
			setLinks((prev) => [...prev, { id: `${Date.now()}`, url: payload.url }]);
			// Provide link picker payload and event directly from link picker `onSubmit` handler
			linkAnalytics.linkCreated(payload, analytic);
			setIsOpen(false);
		},
		[setLinks, linkAnalytics],
	);

	const handleEdit = useCallback(
		(
			payload: Parameters<LinkPickerProps['onSubmit']>[0],
			analytic: Parameters<LinkPickerProps['onSubmit']>[1],
			id: string,
		) => {
			setLinks((prev) => {
				const cloned = [...prev];
				const index = prev.findIndex((link) => link.id === id);
				const updated = {
					...prev[index],
					url: payload.url,
				};
				// @ts-expect-error - TS2345 - The example fixture supplies the event being cloned.
				cloned.splice(index, 1, updated);
				return cloned;
			});
			linkAnalytics.linkUpdated(payload, analytic);
			setEditLink(null);
		},
		[setLinks, linkAnalytics],
	);

	const handleDelete = useCallback(
		(id: string, url: string) => {
			setLinks((prev) => prev.filter(({ id: _id }) => id !== _id));
			// Fire product event
			const analytic = createAndFireEvent(SOME_CHANNEL)({
				actionSubject: 'shortcutslink',
				action: 'deleted',
			})(createAnalyticsEvent);
			// Provide event to analytics handler to track link deletion
			linkAnalytics.linkDeleted({ url }, analytic);
		},
		[setLinks, createAnalyticsEvent, linkAnalytics],
	);

	const plugins = useRef([
		{
			resolve: () => Promise.resolve({ data: linkPickerResults }),
		},
	]);

	return (
		// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop, @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
		<div className="example" style={{ padding: token('space.600') }}>
			<IntlProvider locale="en">
				{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
				<div style={{ margin: '0 auto', maxWidth: 800 }}>
					{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
					<div style={{ marginBottom: token('space.400') }}>
						{links.map(({ id, url }) => (
							<Fragment key={id}>
								<Card
									appearance="block"
									url={url}
									onClick={(e) => {
										e.preventDefault();
									}}
									ui={{
										clickableContainer: true,
										size: SmartLinkSize.Large,
									}}
								>
									<TitleBlock />
									<FooterBlock
										actions={[
											{
												name: ActionName.EditAction,
												onClick: () => setEditLink(id),
												size: SmartLinkSize.XLarge,
											},
											{
												name: ActionName.DeleteAction,
												onClick: () => handleDelete(id, url),
												size: SmartLinkSize.XLarge,
											},
										]}
									/>
								</Card>
								{editingLink === id && (
									<LinkPickerPopup
										onSubmit={(payload, analytic) => handleEdit(payload, analytic, id)}
										isOpen={true}
										handleToggle={() => setEditLink(id)}
										plugins={plugins.current}
										url={links.find((link) => link.id === id)?.url}
										placement="bottom-end"
										trigger={({ ref, ...triggerProps }) => (
											<EditTrigger ref={ref} {...triggerProps} />
										)}
									/>
								)}
							</Fragment>
						))}
					</div>
					<LinkPickerPopup
						onSubmit={handleSubmit}
						isOpen={isOpen}
						handleToggle={handleToggle}
						plugins={plugins.current}
						trigger={({ ref, ...triggerProps }) => (
							<Button
								{...triggerProps}
								ref={ref}
								appearance="primary"
								isSelected={isOpen}
								onClick={handleToggle}
							>
								Add Link
							</Button>
						)}
					/>
				</div>
			</IntlProvider>
		</div>
	);
}

export default function LifecycleAnalyticsWithProvider(): React.JSX.Element {
	return (
		<SmartCardProvider>
			<LifecycleAnalytics />
		</SmartCardProvider>
	);
}
