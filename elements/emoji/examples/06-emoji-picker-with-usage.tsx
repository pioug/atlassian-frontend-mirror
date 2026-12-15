import React from 'react';

import { IntlProvider } from 'react-intl';

import {
	UsageShowAndClearComponent,
	type UsagingShowingProps,
} from '../example-helpers/demo-emoji-usage-components';
import { EmojiResource } from '../src/api/EmojiResource';
import { EmojiPicker } from '../src/picker';
import type { EmojiProvider } from '../src/resource';

const config = {
	providers: [{ url: 'https://api-private.stg.atlassian.com/emoji/standard' }],
};

function UsageShowingEmojiPickerTextInput({ emojiResource }: UsagingShowingProps) {
	return (
		<UsageShowAndClearComponent
			emojiResource={emojiResource}
			renderWrappedComponent={(onSelection) => (
				<EmojiPicker
					onSelection={onSelection}
					emojiProvider={Promise.resolve(emojiResource as EmojiProvider)}
				/>
			)}
		/>
	);
}

export default function Example(): React.JSX.Element {
	return (
		<IntlProvider locale="en">
			<UsageShowingEmojiPickerTextInput emojiResource={new EmojiResource(config)} />
		</IntlProvider>
	);
}
