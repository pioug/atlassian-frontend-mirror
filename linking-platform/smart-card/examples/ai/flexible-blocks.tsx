import React from 'react';

import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import type { CardProviderStoreOpts } from '@atlaskit/link-provider/types';
import { Block } from '@atlaskit/smart-card/block';
import { Card } from '@atlaskit/smart-card/card/lazy';
import { ActionName, ElementName } from '@atlaskit/smart-card/enums';
import { FooterBlock } from '@atlaskit/smart-card/footer-block';
import { MetadataBlock } from '@atlaskit/smart-card/metadata-block';
import { PreviewBlock } from '@atlaskit/smart-card/preview-block';
import { SnippetBlock } from '@atlaskit/smart-card/snippet-block';
import { TitleBlock } from '@atlaskit/smart-card/title-block';

const issueUrl = 'https://example.atlassian.net/browse/ENG-1';

const rolloutPreview = `data:image/svg+xml,${encodeURIComponent(
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 100"><rect width="320" height="100" fill="white"/><path d="M24 30h120M80 50h136M156 70h140" stroke="#1868db" stroke-width="8" stroke-linecap="round"/></svg>',
)}`;

const storeOptions: CardProviderStoreOpts = {
	initialState: {
		[issueUrl]: {
			status: 'resolved',
			metadataStatus: 'resolved',
			details: {
				meta: {
					access: 'granted',
					visibility: 'restricted',
					key: 'jira-object-provider',
					resourceType: 'issue',
				},
				data: {
					'@context': {
						'@vocab': 'https://www.w3.org/ns/activitystreams#',
						atlassian: 'https://schema.atlassian.com/ns/vocabulary#',
						schema: 'http://schema.org/',
					},
					'@type': 'atlassian:Task',
					url: issueUrl,
					name: 'ENG-1: Roll out the new issue view',
					summary: 'Validate the pilot before increasing the rollout to all projects.',
					'atlassian:updatedBy': { '@type': 'Person', name: 'Alex Example' },
					updated: '2026-12-10T10:30:00Z',
					image: { '@type': 'Link', href: rolloutPreview },
				},
			},
		},
	},
};

export default function FlexibleBlocksExample(): React.JSX.Element {
	return (
		<SmartCardProvider storeOptions={storeOptions}>
			<Card appearance="block" url={issueUrl}>
				<TitleBlock />
				<MetadataBlock
					primary={[{ name: ElementName.CollaboratorGroup }, { name: ElementName.ModifiedOn }]}
				/>
				<PreviewBlock />
				<SnippetBlock />
				<Block>Rollout starts with the Engineering project.</Block>
				<FooterBlock actions={[{ name: ActionName.CopyLinkAction }]} />
			</Card>
		</SmartCardProvider>
	);
}
