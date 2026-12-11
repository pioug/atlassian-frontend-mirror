/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { type ChangeEvent, type FC, type FormEvent, useState } from 'react';

import Avatar from '@atlaskit/avatar/avatar';
import Button from '@atlaskit/button/default/button';
import { cssMap, jsx } from '@atlaskit/css';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Text } from '@atlaskit/primitives/compiled/text';
import Textfield from '@atlaskit/textfield/text-field';
import { token } from '@atlaskit/tokens';

const staticStyles = cssMap({
	root: {
		flexGrow: 1,
	},
});

const styles = cssMap({
	root: {
		display: 'flex',
		gap: token('space.100'),
		marginBlockEnd: token('space.100'),
		marginBlockStart: token('space.100'),
		alignItems: 'end',
		justifyContent: 'center',
	},
});

type State = {
	inputValue: string;
	imageUrl: string;
};

const initialState = {
	inputValue: 'https://pbs.twimg.com/profile_images/568401563538841600/2eTVtXXO_400x400.jpeg',
	imageUrl: '',
};

const ExternalSrcAvatar: FC = () => {
	const [{ inputValue, imageUrl }, setState] = useState<State>(initialState);
	const [avatarKey, setAvatarKey] = useState(0);

	const changeUrl = (event: ChangeEvent<HTMLInputElement>) =>
		setState({ imageUrl, inputValue: event.target.value });

	const loadImage = (event: FormEvent) => {
		event.preventDefault();
		setState({ imageUrl: inputValue, inputValue });
	};

	const resetState = () => setState(initialState);
	const forceRemount = () => setAvatarKey((k) => k + 1);

	let avatarName = 'Default Avatar';
	if (imageUrl === initialState.inputValue) {
		avatarName = 'Mike Cannon-Brookes';
	} else if (imageUrl.length) {
		avatarName = 'Custom Avatar';
	}

	return (
		<form onSubmit={loadImage}>
			<Text size="large" color="color.text.subtle">
				Try pasting a URL to see the loading behavior:
			</Text>
			<div css={styles.root}>
				<label htmlFor="image-url" css={staticStyles.root}>
					Image URL
					<Textfield
						id="image-url"
						onChange={changeUrl}
						// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Textfield owns the styled element and does not expose a css or xcss prop.
						style={{ flex: 1 }}
						value={inputValue}
					/>
				</label>
				<Box paddingBlockEnd="space.050">
					<Inline space="space.100">
						<Button type="submit" appearance="primary">
							Load Image
						</Button>
						<Button onClick={resetState}>Reset</Button>
						<Button onClick={forceRemount}>Remount</Button>
					</Inline>
				</Box>
			</div>
			<Avatar key={avatarKey} name={avatarName} size="xlarge" src={imageUrl} />
		</form>
	);
};

export default ExternalSrcAvatar;
