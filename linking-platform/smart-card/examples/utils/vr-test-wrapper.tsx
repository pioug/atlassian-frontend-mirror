/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import type { PropsWithChildren } from 'react';

import { css, jsx } from '@compiled/react';
import { IntlProvider } from 'react-intl';
import { DiProvider, injectable, type Injectable } from 'react-magnetic-di';

import { cssMap } from '@atlaskit/css';
import { token } from '@atlaskit/tokens';

import { IFrame } from '../../src/view/EmbedCard/components/IFrame';
import HoverCardControl from '../../src/view/FlexibleCard/components/container/hover-card-control';
import { HoverCardComponent } from '../../src/view/HoverCard/components/HoverCardComponent';

// Keep the existing fixture padding until a design review approves a replacement.
const defaultPadding = css({
	paddingBlock: '10px',
	paddingInline: '10px',
});

const iframeContent = `
<html>
  <body style="font-family:sans-serif;text-align:center;background-color:#091E4208">
    VR TEST: EMBED CONTENT
  </body>
</html>
`;

const MockIFrame = injectable(IFrame, ({ childRef, ...props }) => (
	<iframe ref={childRef} {...props} srcDoc={iframeContent} title={props.title} />
));

const mockHoverCardControl = injectable(HoverCardControl, (props) => (
	<HoverCardControl {...props} delay={0} />
));

const mockHoverCardComponent = injectable(HoverCardComponent, (props) => (
	<HoverCardComponent {...props} noFadeDelay={true} />
));

const dependencies = [MockIFrame, mockHoverCardControl, mockHoverCardComponent];

type VRViewport = 'modal' | 'wideBlockCard' | 'providerList' | 'clippedEmbed';

export type VRTestWrapperProps = PropsWithChildren<{
	/**
	 * Additional react-magnetic-di overrides for focused VR scenarios.
	 */
	dependencyOverrides?: Injectable[];

	/** Use the embed frame's tokenized padding. */
	framePadding?: boolean;
	/** Select fixed dimensions for this fixture. */
	viewport?: VRViewport;
}>;

const globalStyles = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors
	'*': {
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-important-styles -- Ignored via go/DSP-18766
		animationTimingFunction: 'step-end !important',
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-important-styles -- Ignored via go/DSP-18766
		animationDuration: '0s !important',
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-important-styles -- Ignored via go/DSP-18766
		transitionTimingFunction: 'step-end !important',
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-important-styles -- Ignored via go/DSP-18766
		transitionDuration: '0s !important',
	},
});

const styles = cssMap({
	framePadding: {
		paddingBlock: token('space.250'),
		paddingInline: token('space.250'),
	},
});

const viewports = cssMap({
	modal: { height: '700px' },
	wideBlockCard: { width: '760px' },
	providerList: { width: '600px' },
	clippedEmbed: { width: '300px', height: '200px' },
});

const VRTestWrapper = ({
	children,
	framePadding = false,
	viewport,
	dependencyOverrides = [] as Injectable[],
}: VRTestWrapperProps): JSX.Element => {
	return (
		<DiProvider use={[...dependencies, ...dependencyOverrides]}>
			<IntlProvider locale="en">
				<div
					// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop
					className="vr-test-wrapper"
					css={[
						globalStyles,
						framePadding ? styles.framePadding : defaultPadding,
						viewport && viewports[viewport],
					]}
				>
					{children}
				</div>
			</IntlProvider>
		</DiProvider>
	);
};

export default VRTestWrapper;
