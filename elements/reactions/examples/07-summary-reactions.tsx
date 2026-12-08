import React from 'react';

import type { EmojiProvider } from '@atlaskit/emoji/types';
import { getEmojiResource } from '@atlaskit/util-data-test/get-emoji-resource';

import { ConnectedReactionsView, type StorePropInput } from '../src';
import { Example, Constants as ExampleConstants, ExampleWrapper } from './utils';

export default (): React.JSX.Element => {
	return (
		<ExampleWrapper>
			{(store: StorePropInput) => (
				<>
					<Example
						testId="reaction-summary-populated-example"
						title={'Summary mode - lots of reactions'}
						body={
							<ConnectedReactionsView
								store={store}
								containerAri={`${ExampleConstants.ContainerAriPrefix}1`}
								ari={`${ExampleConstants.AriPrefix}1`}
								emojiProvider={getEmojiResource() as Promise<EmojiProvider>}
								allowAllEmojis
								summaryViewEnabled
							/>
						}
					/>

					<hr role="presentation" />

					<Example
						title={'Summary mode - empty state'}
						body={
							<ConnectedReactionsView
								store={store}
								containerAri={`${ExampleConstants.ContainerAriPrefix}2`}
								ari={`${ExampleConstants.AriPrefix}2`}
								emojiProvider={getEmojiResource() as Promise<EmojiProvider>}
								allowAllEmojis
								summaryViewEnabled
							/>
						}
					/>
					<hr role="presentation" />

					<Example
						title={'Summary mode with subtle styling'}
						body={
							<ConnectedReactionsView
								store={store}
								containerAri={`${ExampleConstants.ContainerAriPrefix}1`}
								ari={`${ExampleConstants.AriPrefix}1`}
								emojiProvider={getEmojiResource() as Promise<EmojiProvider>}
								allowAllEmojis
								summaryViewEnabled
								subtleReactionsSummaryAndPicker
							/>
						}
					/>
					<hr role="presentation" />

					<Example
						testId="reaction-summary-read-only-example"
						title={'Summary mode with subtle styling in view only mode, disabling the picker'}
						body={
							<ConnectedReactionsView
								store={store}
								containerAri={`${ExampleConstants.ContainerAriPrefix}1`}
								ari={`${ExampleConstants.AriPrefix}1`}
								emojiProvider={getEmojiResource() as Promise<EmojiProvider>}
								allowAllEmojis
								summaryViewEnabled
								subtleReactionsSummaryAndPicker
								isViewOnly
							/>
						}
					/>
					<hr role="presentation" />

					<Example
						testId="reaction-summary-editable-example"
						title={'Summary mode allowing selection from emoji picker'}
						body={
							<ConnectedReactionsView
								store={store}
								containerAri={`${ExampleConstants.ContainerAriPrefix}1`}
								ari={`${ExampleConstants.AriPrefix}1`}
								emojiProvider={getEmojiResource() as Promise<EmojiProvider>}
								allowAllEmojis
								summaryViewEnabled
								subtleReactionsSummaryAndPicker
								allowSelectFromSummaryView
							/>
						}
					/>
					<hr role="presentation" />
				</>
			)}
		</ExampleWrapper>
	);
};
