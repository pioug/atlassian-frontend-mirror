/**
 * @jsxRuntime classic
 * @jsx jsx
 * @jsxFrag React.Fragment
 */
import React from 'react';

import { IntlProvider } from 'react-intl';

import { css, jsx } from '@atlaskit/css';
import { token } from '@atlaskit/tokens';

import { getEmojiConfig } from '../example-helpers/get-emoji-config';
import { getRealEmojiProvider } from '../example-helpers/get-real-emoji-provider';
import { ResourcedEmojiControl } from '../example-helpers/resourced-emoji-control';
import { type EmojiProvider, ResourcedEmoji } from '../src';
import { emojiPickerHeight } from '../src/util/constants';

const fallbackBadgeStyles = css({
	display: 'inline-block',
	borderRadius: token('radius.full'),
	height: '50px',
	width: '50px',
	backgroundColor: token('color.background.accent.blue.bolder'),
});

const fallbackContentStyles = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	height: '100%',
	width: '100%',
	color: token('color.text.inverse'),
});

interface RenderRealEmojisProps {
	emailProvider: Promise<EmojiProvider>;
}

const CustomFallbackElement = ({ children }: React.PropsWithChildren<unknown>) => {
	return (
		<span css={fallbackBadgeStyles}>
			<div css={fallbackContentStyles}>{children}</div>
		</span>
	);
};

export const RenderRealResourcedEmojis = (props: RenderRealEmojisProps): React.JSX.Element => {
	const emojiTest = {
		id: '64ca858e-6ee7-40e2-832a-432a7422f144',
		fallback: ':emoji-test:',
		shortName: ':emoji-test:',
	};
	const grinEmoji = {
		id: '1f600',
		fallback: ':grinning:',
		shortName: ':grinning:',
	};
	const wrongEmoji = {
		id: 'wrong-emoji',
		fallback: ':wrong-emoji:',
		shortName: ':wrong-emoji:',
	};

	return (
		<>
			<p>A resource emoji with a standard emoji</p>
			<ResourcedEmoji
				emojiId={{
					id: grinEmoji.id,
					fallback: grinEmoji.fallback,
					shortName: grinEmoji.shortName,
				}}
				showTooltip={true}
				emojiProvider={props.emailProvider}
				fitToHeight={24}
			/>
			<p>A resource emoji with a custom emoji</p>
			<ResourcedEmoji
				emojiId={{
					id: emojiTest.id,
					fallback: emojiTest.fallback,
					shortName: emojiTest.shortName,
				}}
				showTooltip={true}
				emojiProvider={props.emailProvider}
				fitToHeight={24}
			/>
			<p>A resource emoji with a large fitToHeight rendering altRepresentation</p>
			<ResourcedEmoji
				emojiId={{
					id: emojiTest.id,
					fallback: emojiTest.fallback,
					shortName: emojiTest.shortName,
				}}
				showTooltip={true}
				emojiProvider={props.emailProvider}
				fitToHeight={80}
			/>
			<p>A resource emoji with a default fallback</p>
			<ResourcedEmoji
				emojiId={{
					id: wrongEmoji.id,
					fallback: wrongEmoji.fallback,
					shortName: wrongEmoji.shortName,
				}}
				showTooltip={true}
				emojiProvider={props.emailProvider}
				fitToHeight={24}
			/>
			<p>A resource emoji with a custom fallback element.</p>
			<ResourcedEmoji
				emojiId={{
					id: wrongEmoji.id,
					fallback: wrongEmoji.fallback,
					shortName: wrongEmoji.shortName,
				}}
				showTooltip={true}
				emojiProvider={props.emailProvider}
				fitToHeight={50}
				customFallback={<CustomFallbackElement>FB</CustomFallbackElement>}
			/>
		</>
	);
};

export default function Example(): React.JSX.Element {
	const provider = getRealEmojiProvider();
	return (
		<IntlProvider locale="en">
			<ResourcedEmojiControl
				emojiConfig={getEmojiConfig()}
				customEmojiProvider={provider}
				customPadding={emojiPickerHeight}
			>
				<RenderRealResourcedEmojis emailProvider={provider} />
			</ResourcedEmojiControl>
		</IntlProvider>
	);
}
