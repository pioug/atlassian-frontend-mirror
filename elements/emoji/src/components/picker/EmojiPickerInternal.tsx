/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import React from 'react';
import type { ComponentClass } from 'react';

import { css, jsx } from '@compiled/react';

import type { WithAnalyticsEventsProps } from '@atlaskit/analytics-next/withAnalyticsEvents';
import { getDocument } from '@atlaskit/browser-apis';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

import type { EmojiProvider } from '../../api/EmojiResource';
import { EmojiCommonProvider } from '../../context/EmojiCommonProvider';
import type { PickerSize } from '../../types';
import { ufoExperiences } from '../../util/analytics/ufoExperiences';
import { defaultEmojiPickerSize } from '../../util/constants';
import LoadingEmojiComponent, { type State as LoadingState } from '../common/LoadingEmojiComponent';
import { UfoErrorBoundary } from '../common/UfoErrorBoundary';
import type { Props } from './EmojiPicker';
import type { Props as ComponentProps } from './EmojiPickerComponent';
import { emojiPickerLoader } from './emojiPickerLoader';
import { LoadingItem } from './LoadingItem';

const emojiPickerNew = css({
	display: 'flex',
	flexDirection: 'column',
	justifyContent: 'space-between',
	backgroundColor: token('elevation.surface.overlay'),
	border: `${token('color.border')} ${token('border.width')} solid`,
	borderRadius: token('radius.large', '8px'),
	boxShadow: token('elevation.shadow.overlay'),
	height: '375px',
	width: '350px',
	minWidth: '350px',
	minHeight: '340px',
	maxHeight: 'calc(80vh - 86px)', // ensure showing full picker in small device: mobile header is 40px (Jira) - 56px(Confluence and Atlas), reaction picker height is 24px with margin 6px,
});

// A11Y-54951 / WCAG 1.4.10 Reflow. The loading shell is the first thing a narrow viewport sees, so
// it has to be clamped the same way as the loaded picker in EmojiPickerComponent: never wider than
// the viewport (min-width beats max-width in CSS, so it is clamped too), never squeezed below the
// height the 86px chrome allowance leaves at the 256 CSS px test height, and scrolled rather than
// clipped. `minHeight` is released because a min-height always beats a max-height.
const emojiPickerLoadingReflow = css({
	// 2px is the shell's 1px border on each side, which is outside its content-box width
	width: 'min(350px, calc(100vw - 2px))',
	minWidth: 'min(350px, calc(100vw - 2px))',
	maxWidth: 'calc(100vw - 2px)',
	minHeight: 0,
	maxHeight: 'max(calc(80vh - 86px), 170px)',
	overflowX: 'auto',
	overflowY: 'auto',
});

export class EmojiPickerInternal extends LoadingEmojiComponent<
	Props & WithAnalyticsEventsProps,
	LoadingState
> {
	// state initialised with static component to prevent
	// rerender when the module has already been loaded
	static AsyncLoadedComponent?: React.ComponentType<React.PropsWithChildren<ComponentProps>>;

	static defaultProps: {
		size: PickerSize;
	} = {
		size: defaultEmojiPickerSize,
	};

	state: {
		asyncLoadedComponent: React.ComponentType<React.PropsWithChildren<ComponentProps>> | undefined;
	} = {
		asyncLoadedComponent: EmojiPickerInternal.AsyncLoadedComponent,
	};

	private initialActiveElement: Element | null | undefined = undefined;

	constructor(props: Props) {
		super(props, {});
		ufoExperiences['emoji-picker-opened'].start();
	}

	componentDidMount(): void {
		super.componentDidMount();
		if (this.props.hasOwningPopup) {
			this.initialActiveElement = getDocument()?.activeElement ?? null;
		}
	}

	asyncLoadComponent(): void {
		emojiPickerLoader().then((component) => {
			EmojiPickerInternal.AsyncLoadedComponent = component;
			this.setAsyncState(component);
		});
	}

	renderLoading(): JSX.Element | null {
		const item = new LoadingItem();
		const handlePickerRef = (ref: HTMLDivElement | null) => {
			if (this.props.onPickerRef) {
				this.props.onPickerRef(ref);
			}
		};
		ufoExperiences['emoji-picker-opened'].markFMP();

		return (
			<div
				css={[
					emojiPickerNew,
					fg('platform_ally_emoji_fixes_various_2') && emojiPickerLoadingReflow,
				]}
				ref={handlePickerRef}
			>
				{item.renderItem()}
			</div>
		);
	}

	renderLoaded(
		loadedEmojiProvider: EmojiProvider,
		EmojiPickerComponent: ComponentClass<ComponentProps>,
	): JSX.Element {
		const { emojiProvider, getAICreditStatus, ...otherProps } = this.props;
		return (
			<UfoErrorBoundary experiences={[ufoExperiences['emoji-picker-opened']]}>
				<EmojiCommonProvider
					emojiProvider={loadedEmojiProvider}
					getAICreditStatus={getAICreditStatus}
				>
					<EmojiPickerComponent {...otherProps} initialActiveElement={this.initialActiveElement} />
				</EmojiCommonProvider>
			</UfoErrorBoundary>
		);
	}
}
