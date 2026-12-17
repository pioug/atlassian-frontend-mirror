/* eslint-disable @atlaskit/design-system/use-tokens-typography */
/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import {
	type CSSProperties,
	forwardRef,
	type ForwardRefExoticComponent,
	type MouseEvent,
	type ReactNode,
	type RefAttributes,
	useMemo,
} from 'react';

import { jsx, css } from '@compiled/react';
import { TouchScrollable } from 'react-scrolllock';
import { useMergeRefs } from 'use-callback-ref';

import Heading from '@atlaskit/heading/heading';
import type { MediaType } from '@atlaskit/media-common/main-types';
import ExitingPersistence from '@atlaskit/motion/exiting-persistence';
import SlideIn from '@atlaskit/motion/slide-in';
import { fg } from '@atlaskit/platform-feature-flags/fg';
// eslint-disable-next-line @atlaskit/design-system/no-emotion-primitives -- to be migrated to @atlaskit/primitives/compiled – go/akcss
import { Box } from '@atlaskit/primitives/box';
// eslint-disable-next-line @atlaskit/design-system/no-emotion-primitives -- to be migrated to @atlaskit/primitives/compiled – go/akcss
import { xcss } from '@atlaskit/primitives/xcss/xcss';
import { token } from '@atlaskit/tokens';

import {
	useHasMediaFooterPlayerControls,
	useHasArchiveColumn,
	useIsInsetViewer,
	useSetMediaFooterControls,
} from './insetViewerContext';

const INSET_HEADER_HEIGHT = token('space.800');
// The horizontal gutter of the inset header, footer and fitted media, shared so they can't drift.
// It is `space.300` at the default root font size, hard-coded because the fit maths needs a number
// and resolving the token would mean reading the DOM on every resize.
export const INSET_VIEWER_GUTTER_PX = 24;
const INSET_SIDEBAR_WIDTH = '400px';
// The media footer is the header's height, and taller when it holds player controls.
const INSET_PLAYER_FOOTER_HEIGHT = `calc(${INSET_HEADER_HEIGHT} + ${token('space.050')})`;
// The gap the footer and the next arrow keep from a zip file's list, as they would from the edge.
const INSET_ARCHIVE_COLUMN_OFFSET = `calc(${INSET_SIDEBAR_WIDTH} + ${INSET_VIEWER_GUTTER_PX}px)`;

const insetSidebarWidthTransitionStyles = css({
	transitionProperty: 'width',
	transitionTimingFunction: token('motion.easing.out.bold'),
	'@media (prefers-reduced-motion: reduce)': {
		transitionDuration: token('motion.duration.instant'),
	},
});

const insetSidebarSlotStyles = css({
	display: 'flex',
	// Pins the content to the right edge, so the width change clips it instead of moving it.
	justifyContent: 'flex-end',
	width: token('space.0'),
	minWidth: 0,
	overflow: 'hidden',
	boxSizing: 'border-box',
});

const insetSidebarSlotOpenStyles = css({
	width: INSET_SIDEBAR_WIDTH,
	transitionDuration: token('motion.duration.long'),
});

const insetSidebarSlotClosedStyles = css({
	pointerEvents: 'none',
	transitionDuration: token('motion.duration.medium'),
});

// Keeps the content at full width while the slot's width animates.
const insetSidebarSlotContentStyles = css({
	width: INSET_SIDEBAR_WIDTH,
	minWidth: INSET_SIDEBAR_WIDTH,
	height: '100%',
	minHeight: 0,
	display: 'flex',
	flexDirection: 'column',
	boxSizing: 'border-box',
});

const blanketStyles = css({
	position: 'fixed',
	top: 0,
	left: 0,
	bottom: 0,
	right: 0,
	// eslint-disable-next-line @atlaskit/design-system/ensure-design-token-usage
	backgroundColor: '#22272B',
	// OVERLAY_Z_INDEX = 520;
	zIndex: 520,
	display: 'flex',
});

const insetViewerBlanketStyles = css({
	alignItems: 'center',
	justifyContent: 'center',
	backgroundColor: token('color.blanket'),
	paddingTop: token('space.300'),
	paddingRight: token('space.300'),
	paddingBottom: token('space.300'),
	paddingLeft: token('space.300'),
	boxSizing: 'border-box',
});

const blanketCloseButtonStyles = css({
	position: 'absolute',
	insetBlockStart: 0,
	insetInlineEnd: 0,
	insetBlockEnd: 0,
	insetInlineStart: 0,
	paddingTop: 0,
	paddingRight: 0,
	paddingBottom: 0,
	paddingLeft: 0,
	borderWidth: 0,
	backgroundColor: 'transparent',
	cursor: 'default',
});

const insetViewerShellStyles = css({
	display: 'flex',
	flexDirection: 'column',
	position: 'relative',
	zIndex: 1,
	width: '100%',
	height: '100%',
	minHeight: 0,
	maxHeight: '100%',
	overflow: 'hidden',
	backgroundColor: token('elevation.surface.overlay'),
	borderRadius: token('radius.xlarge'),
	boxShadow: token('elevation.shadow.overlay'),
});

const insetViewerLayoutStyles = css({
	display: 'grid',
	gridTemplateColumns: 'minmax(0, 1fr) auto',
	gridTemplateRows: 'minmax(0, 1fr)',
	width: '100%',
	height: '100%',
	minHeight: 0,
});

const insetViewerSidebarColumnStyles = css({
	gridColumn: 2,
	gridRow: 1,
	minHeight: 0,
	height: '100%',
});

const headerWrapperStyles = css({
	position: 'absolute',
	top: 0,
	left: 0,
	width: '100%',
	height: '98px',
	opacity: 0.85,
	background: `linear-gradient( to bottom, #101214, rgba(14, 22, 36, 0) ) no-repeat`,
	backgroundPosition: '0',
	// eslint-disable-next-line @atlaskit/design-system/ensure-design-token-usage
	color: '#c7d1db',
	fontWeight: token('font.weight.medium'),
	paddingTop: token('space.300'),
	paddingBottom: token('space.300'),
	paddingLeft: token('space.300'),
	paddingRight: token('space.300'),
	boxSizing: 'border-box',
	pointerEvents: 'none',
	// (OVERLAY_Z_INDEX = 520) + 1
	zIndex: 521,
});

const archiveHeaderWrapperStyles = css({
	// ARCHIVE_SIDE_BAR_WIDTH = 300;
	backgroundPosition: `300px 0`,
});

const insetViewerHeaderWrapperStyles = css({
	position: 'relative',
	width: '100%',
	height: INSET_HEADER_HEIGHT,
	flexShrink: 0,
	color: token('color.text'),
	pointerEvents: 'none',
	zIndex: 1,
	display: 'flex',
	alignItems: 'center',
	paddingTop: token('space.200'),
	paddingRight: `${INSET_VIEWER_GUTTER_PX}px`,
	paddingBottom: token('space.200'),
	paddingLeft: `${INSET_VIEWER_GUTTER_PX}px`,
	boxSizing: 'border-box',
});

const insetViewerMediaColumnStyles = css({
	gridColumn: 1,
	gridRow: 1,
	display: 'flex',
	flexDirection: 'column',
	height: '100%',
	minWidth: 0,
	minHeight: 0,
	overflow: 'hidden',
});

const insetViewerSidebarHeaderStyles = css({
	flexShrink: 0,
	height: INSET_HEADER_HEIGHT,
	backgroundColor: token('elevation.surface.overlay'),
	borderLeftWidth: token('border.width'),
	borderLeftStyle: 'solid',
	borderLeftColor: token('color.border'),
	borderBottomWidth: token('border.width'),
	borderBottomStyle: 'solid',
	borderBottomColor: token('color.border'),
});

const insetViewerSidebarHeaderContentStyles = css({
	height: '100%',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'space-between',
	gap: token('space.100'),
	paddingTop: token('space.200'),
	paddingRight: token('space.300'),
	paddingBottom: token('space.200'),
	paddingLeft: token('space.300'),
	boxSizing: 'border-box',
});

const insetViewerSidebarHeaderTitleStyles = css({
	flex: 1,
	minWidth: 0,
	overflow: 'hidden',
});

const insetViewerMediaStageStyles = css({
	flex: 1,
	minWidth: 0,
	minHeight: 0,
	position: 'relative',
	overflow: 'hidden',
});

const insetViewerMediaFooterBarStyles = css({
	flexShrink: 0,
	height: INSET_HEADER_HEIGHT,
	boxSizing: 'border-box',
	width: '100%',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	paddingTop: token('space.200'),
	paddingRight: `${INSET_VIEWER_GUTTER_PX}px`,
	paddingBottom: token('space.200'),
	paddingLeft: `${INSET_VIEWER_GUTTER_PX}px`,
	position: 'relative',
	overflow: 'visible',
	pointerEvents: 'all',
});

// Continues the zip file list's left border through the header and footer rows.
const insetViewerArchiveColumnLineStyles = css({
	position: 'absolute',
	top: 0,
	bottom: 0,
	// Sits on the list's own left border, which is the first pixel inside its width.
	right: `calc(${INSET_SIDEBAR_WIDTH} - ${token('border.width')})`,
	width: token('border.width'),
	backgroundColor: token('color.border'),
});

// Centers the footer controls under the preview, not under the preview and the zip file list.
const insetViewerArchiveColumnFooterStyles = css({
	paddingRight: INSET_ARCHIVE_COLUMN_OFFSET,
});

const insetViewerPlayerMediaFooterBarStyles = css({
	height: INSET_PLAYER_FOOTER_HEIGHT,
	paddingTop: token('space.250'),
});

const listWrapperStyles = css({
	width: '100%',
	height: '100%',
	position: 'relative',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
});

const insetViewerListWrapperStyles = css({
	flexDirection: 'column',
	alignItems: 'stretch',
	justifyContent: 'flex-start',
	overflow: 'hidden',
});

const itemStageStyles = css({
	position: 'relative',
	flex: 1,
	width: '100%',
	minWidth: 0,
	minHeight: 0,
	overflow: 'hidden',
});

const insetViewerItemStageStyles = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
});

const closeButtonWrapperStyles = css({
	position: 'absolute',
	top: token('space.300'),
	right: token('space.250'),
	// (OVERLAY_Z_INDEX = 520) + 2
	zIndex: 522,
});

const contentWrapperStyles = css({
	width: '100%',
});

const contentWrapperStyleWithSideBar = css({
	// SideBarWidth = 416px
	width: `calc(100% - 416px)`,
});

const insetViewerContentWrapperStyles = css({
	flex: 'none',
	width: '100%',
	minWidth: 0,
	minHeight: 0,
	height: '100%',
	position: 'relative',
	overflow: 'hidden',
});

const zoomWrapperStyles = css({
	width: '100%',
	position: 'absolute',
	bottom: '0px',
	height: '98px',
	backgroundImage: `linear-gradient( to top, #101214, rgba(14, 22, 36, 0) )`,
	opacity: 0.85,
	pointerEvents: 'none',
	boxSizing: 'border-box',
	display: 'flex',
	alignItems: 'flex-end',
	paddingTop: `${token('space.100')} ${token('space.300')}`,
	paddingBottom: `${token('space.100')}`,
	paddingRight: `${token('space.300')}`,
	paddingLeft: `${token('space.300')}`,
});

const insetViewerZoomWrapperStyles = css({
	width: '100%',
	height: '100%',
	position: 'relative',
	boxSizing: 'border-box',
	display: 'flex',
	alignItems: 'center',
	color: token('color.text'),
	pointerEvents: 'all',
});

const zoomCenterControlsStyles = css({
	width: '100%',
	display: 'flex',
	justifyContent: 'center',
	gap: token('space.100'),
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	'> *': {
		pointerEvents: 'all',
	},
});

const zoomRightControlsStyles = css({
	position: 'absolute',
	right: token('space.300'),
	// eslint-disable-next-line @atlaskit/design-system/ensure-design-token-usage
	color: '#c7d1db',
	pointerEvents: 'all',
	display: 'flex',
	justifyContent: 'right',
	gap: token('space.100'),
});

const insetViewerZoomCenterControlsStyles = css({
	gap: token('space.050'),
	alignItems: 'center',
	height: token('space.400'),
});

const insetViewerZoomRightControlsStyles = css({
	color: token('color.text'),
	right: 0,
	top: '50%',
	transform: 'translateY(-50%)',
});

const zoomLevelIndicatorStyles = css({
	lineHeight: '32px',
	height: '32px',
	verticalAlign: 'middle',
});

const hdIconGroupWrapperStyles = css({
	display: 'flex',
	alignItems: 'center',
	gap: token('space.100'),
	position: 'relative',
	width: '24px',
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	'> *': {
		position: 'absolute',
	},
});

const errorMessageWrapperStyles = css({
	textAlign: 'center',
	// eslint-disable-next-line @atlaskit/design-system/ensure-design-token-usage
	color: '#c7d1db',
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	p: {
		lineHeight: '100%',
	},
});

const errorImageStyles = css({
	marginBottom: token('space.100'),
	userSelect: 'none',
});

const videoStyles = css({
	width: '100vw',
	height: '100vh',
});

const insetViewerVideoStyles = css({
	display: 'block',
	flex: 'none',
	width: '100%',
	height: '100%',
	maxWidth: '100%',
	maxHeight: '100%',
	minWidth: 0,
	minHeight: 0,
	objectFit: 'contain',
	borderRadius: token('radius.large', '8px'),
	overflow: 'hidden',
});

const pdfWrapperStyles = css({
	overflow: 'auto',
	position: 'absolute',
	top: 0,
	left: 0,
	bottom: 0,
	right: 0,
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors,  @atlaskit/ui-styling-standard/no-imported-style-values -- Ignored via go/DSP-18766
	'.mvng-hide-controls': {
		position: 'fixed',
	},
});

const arrowStyles = css({
	cursor: 'pointer',
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	svg: {
		filter:
			'drop-shadow(0px 1px 1px rgb(9 30 66 / 25%)) drop-shadow(0px 0px 1px rgb(9 30 66 / 31%))',
	},
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
	'&& button': {
		'&:hover': {
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
			svg: {
				// eslint-disable-next-line @atlaskit/design-system/ensure-design-token-usage
				color: '#b6c2cf',
			},
		},
		'&:active': {
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
			svg: {
				// eslint-disable-next-line @atlaskit/design-system/ensure-design-token-usage
				color: '#c7d1db',
			},
		},
	},
});

const arrowWrapperStyles = css({
	position: 'absolute',
	top: '50%',
	transform: 'translateY(-50%)',
	paddingTop: token('space.250'),
	paddingBottom: token('space.250'),
	paddingLeft: token('space.250'),
	paddingRight: token('space.250'),
});

const insetViewerArrowStyles = css({
	cursor: 'pointer',
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- IconButton does not expose custom background styles.
	button: {
		backgroundColor: token('color.background.input'),
		'&:hover': {
			backgroundColor: token('color.background.input.hovered'),
		},
	},
});

// The arrows' container is the stage above the footer, so half the footer is added to centre them on
// the whole media column, wherever the footer's height changes.
const insetViewerArrowWrapperStyles = css({
	top: `calc(50% + ${INSET_HEADER_HEIGHT} / 2)`,
	paddingTop: token('space.0'),
	paddingBottom: token('space.0'),
	paddingLeft: token('space.0'),
	paddingRight: token('space.0'),
});

const insetViewerPlayerArrowWrapperStyles = css({
	top: `calc(50% + ${INSET_PLAYER_FOOTER_HEIGHT} / 2)`,
});

// The arrows sit `space.150` inside the media's grey box, so they don't touch its edge.
const insetViewerLeftWrapperStyles = css({
	left: `calc(${token('space.300')} + ${token('space.150')})`,
});

const insetViewerRightWrapperStyles = css({
	right: `calc(${token('space.300')} + ${token('space.150')})`,
});

// Keeps the next arrow in the preview area, left of a zip file's list.
const insetViewerArchiveColumnRightWrapperStyles = css({
	right: `calc(${INSET_ARCHIVE_COLUMN_OFFSET} + ${token('space.150')})`,
});

const arrowsWrapperStyles = css({
	display: 'flex',
	position: 'absolute',
	top: '50%',
	transform: 'translateY(-50%)',
	left: 0,
	width: '100%',
});

const leftWrapperStyles = css({
	textAlign: 'left',
	left: '0',
});

const leftWrapperStylesWithSideBar = css({
	// ARCHIVE_SIDE_BAR_WIDTH = 300;
	left: `300px`,
});

const rightWrapperStyles = css({
	textAlign: 'right',
	right: 0,
});

const headerStyles = css({
	display: 'flex',
	paddingLeft: '0',
});

const insetViewerHeaderStyles = css({
	width: '100%',
	alignItems: 'center',
	justifyContent: 'space-between',
	gap: token('space.100'),
	minHeight: token('space.400'),
	height: token('space.400'),
});

const headerStyleWithSideBar = css({
	// ARCHIVE_SIDE_BAR_WIDTH = 300;
	paddingLeft: `300px`,
});

const leftHeaderStyles = css({
	flex: 1,
	overflow: 'hidden',
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	'> *': {
		pointerEvents: 'all',
	},
});

const imageWrapperStyles = css({
	width: '100vw',
	height: '100vh',
	overflow: 'auto',
	textAlign: 'center',
	verticalAlign: 'middle',
	whiteSpace: 'nowrap',
});

const insetViewerImageWrapperStyles = css({
	width: '100%',
	height: '100%',
	maxWidth: '100%',
	maxHeight: '100%',
});

const preventScrollbarsStyles = css({
	overflow: 'hidden',
});

const baselineExtendStyles = css({
	height: '100%',
	display: 'inline-block',
	verticalAlign: 'middle',
});

const imgStyles = css({
	display: 'inline-block',
	verticalAlign: 'middle',
	position: 'relative',
});

const insetViewerImgStyles = css({
	borderRadius: token('radius.large', '8px'),
	overflow: 'hidden',
});

const pixelatedImgStyles = css({
	imageRendering: 'pixelated',
});

const whiteBackgroundImgStyles = css({
	// eslint-disable-next-line @atlaskit/design-system/ensure-design-token-usage
	backgroundColor: 'white', // Masks transparency so the dark blanket doesn't show through
});

const medatadataTextWrapperStyles = css({
	overflow: 'hidden',
});

const metadataWrapperStyles = css({
	display: 'flex',
});

const metadataFileNameStyles = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- increased specificity to override Heading component
	'&& h1': {
		maxWidth: '100%',
		overflow: 'hidden',
		textOverflow: 'ellipsis',
		whiteSpace: 'nowrap',
		font: token('font.body'),
		fontWeight: token('font.weight.medium'),
		// eslint-disable-next-line @atlaskit/design-system/ensure-design-token-usage
		color: '#c7d1db',
	},
});

const insetViewerMetadataFileNameStyles = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Heading does not support color.text.subtle.
	'&& h1': {
		color: token('color.text.subtle'),
	},
});

const metadataSubTextStyles = css({
	maxWidth: '100%',
	overflow: 'hidden',
	textOverflow: 'ellipsis',
	whiteSpace: 'nowrap',
	// eslint-disable-next-line @atlaskit/design-system/ensure-design-token-usage
	color: '#c7d1db',
});

const metadataIconWrapperStyles = xcss({
	paddingTop: 'space.050',
	paddingRight: 'space.150',
});

// oxlint-disable-next-line eslint/no-redeclare
export interface IconWrapperProps {
	type: MediaType;
}

const rightHeaderStyles = css({
	textAlign: 'right',
	marginRight: token('space.500'),
	minWidth: '200px',
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	'> *': {
		pointerEvents: 'all',
	},
});

const insetViewerRightHeaderStyles = css({
	marginRight: 0,
	marginLeft: 'auto',
	minWidth: 0,
	flexShrink: 0,
	display: 'flex',
	justifyContent: 'flex-end',
	alignItems: 'center',
	gap: token('space.050'),
});

const customAudioPlayerWrapperStyles = css({
	position: 'absolute',
	bottom: 0,
	left: 0,
	width: '100%',
});

// The controls are in the footer, so the player's play/pause blanket covers the whole stage.
const insetViewerCustomAudioPlayerWrapperStyles = css({
	top: 0,
	height: '100%',
});

const audioPlayerStyles = css({
	// eslint-disable-next-line @atlaskit/design-system/ensure-design-token-usage
	backgroundColor: '#22272B',
	// eslint-disable-next-line @atlaskit/design-system/no-unsafe-design-token-usage
	borderRadius: token('radius.small', '3px'),
	alignItems: 'center',
	justifyContent: 'center',
	width: '400px',
	height: '400px',
	overflow: 'hidden',
	display: 'flex',
	flexDirection: 'column',
	position: 'relative',
});

// Fills the inset media frame, which owns the gutter, corners and surface.
const insetViewerAudioPlayerStyles = css({
	backgroundColor: 'transparent',
	width: '100%',
	height: '100%',
});

// The inset viewer's frame for media in the stage: the same side gutter the video is fitted to, and
// the same corners.
const insetMediaFrameStyles = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	width: `calc(100% - ${INSET_VIEWER_GUTTER_PX * 2}px)`,
	height: '100%',
	marginLeft: 'auto',
	marginRight: 'auto',
	borderRadius: token('radius.large', '8px'),
	overflow: 'hidden',
	boxSizing: 'border-box',
});

const insetMediaFrameNeutralStyles = css({
	backgroundColor: token('color.background.neutral'),
});

const insetViewerAudioCoverStyles = css({
	backgroundColor: token('color.background.neutral'),
});

const audioStyles = css({
	width: '100%',
	position: 'absolute',
	bottom: 0,
	left: 0,
});

const audioCoverStyles = css({
	width: '100%',
	height: '100%',
	objectFit: 'scale-down',
	// eslint-disable-next-line @atlaskit/design-system/ensure-design-token-usage
	backgroundColor: '#000',
});

const defaultCoverWrapperStyles = css({
	width: '100%',
	height: '100%',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	color: token('color.text'),
});

const defaultCoverScaleStyles = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	'> *': {
		transform: 'scale(2)',
	},
});

const downloadButtonWrapperStyles = css({
	marginTop: token('space.300'),
	textAlign: 'center',
});

// The media button's text is fixed dark on its light blue, so it stays dark on hover. The inset
// viewer's themed button sets its own hover colors.
const downloadButtonWrapperHoverStyles = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	button: {
		'&:hover, &:active': {
			// eslint-disable-next-line @atlaskit/design-system/ensure-design-token-usage, @atlaskit/ui-styling-standard/no-important-styles -- Ignored via go/DSP-18766
			color: '#161a1d !important',
		},
	},
});

const customVideoPlayerWrapperStyles = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	video: {
		flex: 1,
		width: '100vw',
		height: '100vh',
		maxHeight: '100vh',
	},
});

const insetViewerCustomMediaPlayerWrapperStyles = css({
	width: '100%',
	height: '100%',
	maxWidth: '100%',
	maxHeight: '100%',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	overflow: 'hidden',
	boxSizing: 'border-box',
});

const insetViewerFittedVideoFrameStyles = css({
	width: '100%',
	height: '100%',
	maxWidth: '100%',
	maxHeight: '100%',
	minWidth: 0,
	minHeight: 0,
	flex: 'none',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	overflow: 'hidden',
	borderRadius: token('radius.large', '8px'),
});

const sidebarWrapperStyles = css({
	top: 0,
	right: 0,
	// SIDEBAR_WIDTH = 416;
	width: `416px`,
	height: '100vh',
	overflow: 'hidden auto',
	backgroundColor: token('elevation.surface'),
	color: token('color.text'),
});

const insetViewerSidebarWrapperStyles = css({
	position: 'relative',
	top: 'auto',
	right: 'auto',
	width: INSET_SIDEBAR_WIDTH,
	minWidth: INSET_SIDEBAR_WIDTH,
	flex: 1,
	minHeight: 0,
	overflow: 'hidden auto',
	boxSizing: 'border-box',
	backgroundColor: token('elevation.surface.overlay'),
	borderLeftWidth: token('border.width'),
	borderLeftStyle: 'solid',
	borderLeftColor: token('color.border'),
});

const spinnerWrapperStyles = css({
	display: 'flex',
	justifyContent: 'center',
	alignItems: 'center',
	height: '100%',
});

const formattedMessageWrapperStyles = css({});

type Children = {
	children: ReactNode;
};
type ClassName = {
	className?: string;
};

type DataTestID = {
	'data-testid'?: string | undefined;
};

type BlanketProps = DataTestID & Children & ClassName;
// We are keeping this data-testid since JIRA is still using it in their codebase to perform checks. Before removing this, we need to ensure this 'media-viewer-popup' test id is not being used anywhere else in other codebases
export const Blanket = ({
	'data-testid': datatestId,
	className,
	children,
}: BlanketProps): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	return (
		<div
			css={[blanketStyles, isInsetViewer && insetViewerBlanketStyles]}
			data-testid={datatestId}
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
			className={className}
			role="dialog"
			aria-modal="true"
			aria-labelledby="media.media-viewer.file.name"
		>
			{children}
		</div>
	);
};

// Mouse-only: keyboard and screen reader users close with Escape or the visible close button.
export const BlanketCloseButton = ({ onClick }: { onClick: () => void }): JSX.Element => (
	<button
		type="button"
		css={blanketCloseButtonStyles}
		aria-hidden
		tabIndex={-1}
		onClick={onClick}
	/>
);

export const InsetViewerShell = ({ children }: Children): JSX.Element => (
	<div css={insetViewerShellStyles}>{children}</div>
);

export const InsetViewerLayout = ({ children }: Children): JSX.Element => (
	<div css={insetViewerLayoutStyles}>{children}</div>
);

type SidebarColumnProps = Children & {
	isOpen: boolean;
};

// The sidebar's header row and body open and close as one element, so they share one width
// animation and one slide.
export const SidebarColumn = ({ children, isOpen }: SidebarColumnProps): JSX.Element => (
	<div
		css={[
			insetSidebarSlotStyles,
			insetViewerSidebarColumnStyles,
			insetSidebarWidthTransitionStyles,
			isOpen && insetSidebarSlotOpenStyles,
			!isOpen && insetSidebarSlotClosedStyles,
		]}
		aria-hidden={!isOpen}
		data-testid="media-viewer-sidebar-column"
	>
		{/* No `appear`: a sidebar that's already open when the viewer mounts shouldn't animate in. */}
		<ExitingPersistence>
			{isOpen ? (
				<SlideIn enterFrom="right">
					{(slideInProps) => (
						<div {...slideInProps} css={insetSidebarSlotContentStyles}>
							{children}
						</div>
					)}
				</SlideIn>
			) : null}
		</ExitingPersistence>
	</div>
);

type InsetSidebarHeaderRowProps = Children & {
	title?: ReactNode;
};

export const InsetSidebarHeaderRow = ({
	children,
	title,
}: InsetSidebarHeaderRowProps): JSX.Element => (
	<div css={insetViewerSidebarHeaderStyles} data-testid="media-viewer-sidebar-header">
		<div css={insetViewerSidebarHeaderContentStyles}>
			<div css={insetViewerSidebarHeaderTitleStyles}>
				{title ? (
					<Heading as="h2" size="small">
						{title}
					</Heading>
				) : null}
			</div>
			{children}
		</div>
	</div>
);

type HeaderWrapperProps = {
	isArchiveSideBarVisible: boolean;
};

export const HeaderWrapper: {
	({
		className,
		children,
		isArchiveSideBarVisible,
	}: ClassName & Children & HeaderWrapperProps): JSX.Element;
	displayName: string;
} = ({
	className,
	children,
	isArchiveSideBarVisible,
}: ClassName & Children & HeaderWrapperProps): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	const hasArchiveColumn = useHasArchiveColumn();
	return (
		<div
			css={[
				!isInsetViewer && headerWrapperStyles,
				!isInsetViewer && isArchiveSideBarVisible && archiveHeaderWrapperStyles,
				isInsetViewer && insetViewerHeaderWrapperStyles,
			]}
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
			className={className}
		>
			{children}
			{isInsetViewer && hasArchiveColumn ? (
				<div
					css={insetViewerArchiveColumnLineStyles}
					data-testid="media-viewer-header-archive-column-line"
				/>
			) : null}
		</div>
	);
};

HeaderWrapper.displayName = 'HeaderWrapper';

export const MediaColumn = ({ children }: Children): JSX.Element => (
	<div css={insetViewerMediaColumnStyles}>{children}</div>
);

export const MediaStage = ({ children }: Children): JSX.Element => (
	<div css={insetViewerMediaStageStyles}>{children}</div>
);

export const MediaFooterBar = (): JSX.Element => {
	const setMediaFooterControls = useSetMediaFooterControls();
	const hasPlayerControls = useHasMediaFooterPlayerControls();
	const isInsetViewer = useIsInsetViewer();
	const hasArchiveColumn = useHasArchiveColumn();
	return (
		<div
			ref={setMediaFooterControls}
			css={[
				insetViewerMediaFooterBarStyles,
				hasPlayerControls && insetViewerPlayerMediaFooterBarStyles,
				isInsetViewer && hasArchiveColumn && insetViewerArchiveColumnFooterStyles,
			]}
			data-testid="media-viewer-media-footer"
		>
			{isInsetViewer && hasArchiveColumn ? (
				<div
					css={insetViewerArchiveColumnLineStyles}
					data-testid="media-viewer-footer-archive-column-line"
				/>
			) : null}
		</div>
	);
};

export const ListWrapper: {
	({ children }: Children): JSX.Element;
	displayName: string;
} = ({ children }: Children): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	return (
		<div css={[listWrapperStyles, isInsetViewer && insetViewerListWrapperStyles]}>{children}</div>
	);
};
ListWrapper.displayName = 'ListWrapper';

export const ItemStage = ({ children }: Children): JSX.Element => (
	<div css={[itemStageStyles, insetViewerItemStageStyles]}>{children}</div>
);

export const ArrowsWrapper = ({ children }: Children): JSX.Element => (
	<div id="media-viewer-navigation" css={arrowsWrapperStyles}>
		{children}
	</div>
);

export const CloseButtonWrapper = ({ className, children }: ClassName & Children): JSX.Element => (
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
	<div css={closeButtonWrapperStyles} className={className}>
		{children}
	</div>
);

type ContentWrapperProps = {
	isSidebarVisible: boolean | undefined;
} & Children;

export const ContentWrapper = ({
	isSidebarVisible,
	children,
}: ContentWrapperProps): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	return (
		<div
			css={[
				!isInsetViewer && contentWrapperStyles,
				isInsetViewer && insetViewerContentWrapperStyles,
				isSidebarVisible && !isInsetViewer && contentWrapperStyleWithSideBar,
			]}
		>
			{children}
		</div>
	);
};

export const ZoomWrapper = ({ className, children }: ClassName & Children): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	return (
		<div
			css={[!isInsetViewer && zoomWrapperStyles, isInsetViewer && insetViewerZoomWrapperStyles]}
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
			className={className}
		>
			{children}
		</div>
	);
};

export const ZoomCenterControls = ({ children }: Children): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	return (
		<div css={[zoomCenterControlsStyles, isInsetViewer && insetViewerZoomCenterControlsStyles]}>
			{children}
		</div>
	);
};

export const ZoomRightControls = ({ children }: Children): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	return (
		<div css={[zoomRightControlsStyles, isInsetViewer && insetViewerZoomRightControlsStyles]}>
			{children}
		</div>
	);
};

export const ZoomLevelIndicator = ({ children }: Children): JSX.Element => (
	<span css={zoomLevelIndicatorStyles} data-testid="zoom-level-indicator">
		{children}
	</span>
);

export const HDIconGroupWrapper = ({ className, children }: ClassName & Children): JSX.Element => (
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
	<div css={hdIconGroupWrapperStyles} className={className}>
		{children}
	</div>
);

type ErrorMessageWrapperProps = DataTestID & Children;

export const ErrorMessageWrapper = ({
	'data-testid': datatestId,
	children,
}: ErrorMessageWrapperProps): JSX.Element => (
	<div css={errorMessageWrapperStyles} data-testid={datatestId}>
		{children}
	</div>
);

type ErrorImageProps = {
	alt: string | undefined;
	src: string;
};

export const ErrorImage = ({ src, alt }: ErrorImageProps): JSX.Element => (
	<img css={errorImageStyles} alt={alt} src={src} />
);

type VideoProps = {
	controls: boolean;
	src: string;
	autoPlay: boolean;
	onVideoElementChange?: (video: HTMLVideoElement | null) => void;
};

export const Video = ({
	autoPlay,
	controls,
	src,
	onVideoElementChange,
}: VideoProps): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	return (
		// eslint-disable-next-line @atlassian/a11y/media-has-caption
		<video
			ref={onVideoElementChange}
			css={[!isInsetViewer && videoStyles, isInsetViewer && insetViewerVideoStyles]}
			autoPlay={autoPlay}
			controls={controls}
			src={src}
		/>
	);
};

const PDFWrapperBody = forwardRef<
	HTMLDivElement,
	{ innerRef: React.Ref<HTMLDivElement> } & PDFWrapperProps
>(({ innerRef, 'data-testid': datatestId, children }, ref) => {
	const bodyRef = useMergeRefs([ref, innerRef]);
	return (
		<div css={pdfWrapperStyles} ref={bodyRef} data-testid={datatestId}>
			{children}
		</div>
	);
});

type PDFWrapperProps = DataTestID & Children;
export const PDFWrapper: ForwardRefExoticComponent<
	DataTestID & Children & RefAttributes<HTMLDivElement>
> = forwardRef<HTMLDivElement, PDFWrapperProps>((props, ref) => {
	return (
		<TouchScrollable>
			<PDFWrapperBody innerRef={ref} {...props} />
		</TouchScrollable>
	);
});

export const Arrow = ({ className, children }: ClassName & Children): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	return (
		<span
			css={[!isInsetViewer && arrowStyles, isInsetViewer && insetViewerArrowStyles]}
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
			className={className}
		>
			{children}
		</span>
	);
};

export type LeftWrapperProps = {
	isArchiveSideBarVisible: boolean;
};

export const LeftWrapper = ({
	children,
	isArchiveSideBarVisible,
}: Children & LeftWrapperProps): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	const hasPlayerControls = useHasMediaFooterPlayerControls();
	return (
		<div
			css={[
				arrowWrapperStyles,
				leftWrapperStyles,
				!isInsetViewer && isArchiveSideBarVisible && leftWrapperStylesWithSideBar,
				isInsetViewer && insetViewerArrowWrapperStyles,
				isInsetViewer && hasPlayerControls && insetViewerPlayerArrowWrapperStyles,
				isInsetViewer && insetViewerLeftWrapperStyles,
			]}
		>
			{children}
		</div>
	);
};

export const RightWrapper = ({ children }: Children): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	const hasArchiveColumn = useHasArchiveColumn();
	const hasPlayerControls = useHasMediaFooterPlayerControls();
	return (
		<div
			css={[
				arrowWrapperStyles,
				rightWrapperStyles,
				isInsetViewer && insetViewerArrowWrapperStyles,
				isInsetViewer && hasPlayerControls && insetViewerPlayerArrowWrapperStyles,
				isInsetViewer && insetViewerRightWrapperStyles,
				isInsetViewer && hasArchiveColumn && insetViewerArchiveColumnRightWrapperStyles,
			]}
		>
			{children}
		</div>
	);
};

// header.tsx
export type HeaderProps = {
	isArchiveSideBarVisible: boolean;
};

export const Header = ({
	children,
	isArchiveSideBarVisible,
	className,
}: Children & HeaderProps & ClassName): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	return (
		<div
			css={[
				headerStyles,
				!isInsetViewer && isArchiveSideBarVisible && headerStyleWithSideBar,
				isInsetViewer && insetViewerHeaderStyles,
			]}
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop
			className={className}
		>
			{children}
		</div>
	);
};

export const LeftHeader = ({ children }: Children): JSX.Element => (
	<div css={leftHeaderStyles}>{children}</div>
);

export type ImageWrapperProps = {
	preventScrollbars?: boolean;
	onClick: (event: MouseEvent<HTMLDivElement>) => void;
	style: CSSProperties;
} & Children &
	DataTestID;

export const ImageWrapper: ForwardRefExoticComponent<
	ImageWrapperProps & ClassName & RefAttributes<unknown>
> = forwardRef(
	(
		{
			children,
			'data-testid': datatestId,
			preventScrollbars,
			onClick,
			style,
			className,
		}: ImageWrapperProps & ClassName,
		ref,
	) => {
		const isInsetViewer = useIsInsetViewer();
		return (
			<div
				role="none"
				data-testid={datatestId}
				onClick={onClick}
				ref={ref as React.RefObject<HTMLDivElement>}
				css={[
					imageWrapperStyles,
					isInsetViewer && insetViewerImageWrapperStyles,
					preventScrollbars && preventScrollbarsStyles,
				]}
				// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
				style={style}
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
				className={className}
			>
				{children}
			</div>
		);
	},
);

export const BaselineExtend = (): JSX.Element => <div css={baselineExtendStyles} />;

export type ImgProps = {
	canDrag: boolean;
	isDragging: boolean;
	shouldPixelate: boolean;
	src: string;
	style: CSSProperties;
	onLoad: (ev: React.SyntheticEvent<HTMLImageElement>) => void;
	onMouseDown: (ev: MouseEvent<{}>) => void;
	onError: (() => void) | undefined;
	alt?: string;
} & DataTestID &
	ClassName;

export const Img: ForwardRefExoticComponent<ImgProps & RefAttributes<HTMLImageElement>> =
	forwardRef<HTMLImageElement, ImgProps>(
		(
			{
				canDrag,
				isDragging,
				shouldPixelate,
				'data-testid': datatestId,
				src,
				style,
				onLoad,
				onError,
				alt,
				className,
				...rest
			}: ImgProps,
			ref,
		) => {
			const isInsetViewer = useIsInsetViewer();
			const cursor = useMemo(() => {
				if (canDrag && isDragging) {
					return 'grabbing';
				} else if (canDrag) {
					return 'grab';
				} else {
					return 'auto';
				}
			}, [canDrag, isDragging]);
			return (
				<img
					{...rest}
					ref={ref}
					// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
					className={className}
					css={[
						imgStyles,
						shouldPixelate && pixelatedImgStyles,
						isInsetViewer && insetViewerImgStyles,
						fg('platform_media_white_bg_transparent_images') && whiteBackgroundImgStyles,
					]}
					alt={alt}
					data-testid={datatestId}
					src={src}
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
					style={{ cursor, ...style }}
					onLoad={onLoad}
					onError={onError}
				/>
			);
		},
	);

export const MedatadataTextWrapper = ({ children }: Children): JSX.Element => (
	<div css={medatadataTextWrapperStyles}>{children}</div>
);

export const MetadataWrapper = ({ children }: Children): JSX.Element => (
	<div css={metadataWrapperStyles}>{children}</div>
);

type MetadataFileNameProps = DataTestID & Children;

export const MetadataFileName = ({
	'data-testid': datatestId,
	children,
}: MetadataFileNameProps): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	return (
		<div css={[metadataFileNameStyles, isInsetViewer && insetViewerMetadataFileNameStyles]}>
			<Heading as="h1" size="medium" id="media.media-viewer.file.name" testId={datatestId}>
				{children}
			</Heading>
		</div>
	);
};

type MetadataSubTextProps = DataTestID & Children;

export const MetadataSubText = ({
	'data-testid': datatestId,
	children,
}: MetadataSubTextProps): JSX.Element => (
	<div css={metadataSubTextStyles} data-testid={datatestId}>
		{children}
	</div>
);

export const MetadataIconWrapper = ({ children }: Children): JSX.Element => (
	<Box
		xcss={metadataIconWrapperStyles}
		aria-hidden={fg('platform_media_a11y_header_decorative_icon') || undefined}
	>
		{children}
	</Box>
);

export interface IconWrapperProps {
	type: MediaType;
}

export const RightHeader = ({ children }: Children): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	return (
		<div css={[rightHeaderStyles, isInsetViewer && insetViewerRightHeaderStyles]}>{children}</div>
	);
};

export const CustomAudioPlayerWrapper = ({ children }: Children): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	return (
		<div
			css={[
				customAudioPlayerWrapperStyles,
				isInsetViewer && insetViewerCustomAudioPlayerWrapperStyles,
			]}
		>
			{children}
		</div>
	);
};

type InsetMediaFrameProps = DataTestID &
	Children & {
		// Gives the frame the neutral surface, for media with nothing of its own to fill it.
		isNeutral?: boolean;
	};

export const InsetMediaFrame = ({
	'data-testid': datatestId,
	children,
	isNeutral,
}: InsetMediaFrameProps): JSX.Element => (
	<div
		css={[insetMediaFrameStyles, isNeutral && insetMediaFrameNeutralStyles]}
		data-testid={datatestId}
	>
		{children}
	</div>
);

type AudioPlayerProps = DataTestID & Children;

export const AudioPlayer: {
	(props: AudioPlayerProps): JSX.Element;
	displayName: string;
} = ({ 'data-testid': datatestId, children }: AudioPlayerProps): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	return (
		<div
			css={[audioPlayerStyles, isInsetViewer && insetViewerAudioPlayerStyles]}
			data-testid={datatestId}
		>
			{children}
		</div>
	);
};

AudioPlayer.displayName = 'AudioPlayer';

type AudioProps = {
	autoPlay: boolean;
	controls: boolean;
	src: string | undefined;
	preload: string;
};

export const Audio: ForwardRefExoticComponent<AudioProps & RefAttributes<HTMLAudioElement>> =
	forwardRef<HTMLAudioElement, AudioProps>(({ autoPlay, controls, src, preload }, ref) => (
		// eslint-disable-next-line @atlassian/a11y/media-has-caption
		<audio
			css={audioStyles}
			ref={ref}
			autoPlay={autoPlay}
			controls={controls}
			src={src}
			preload={preload}
		/>
	));

type AudioCoverProps = {
	alt: string | undefined;
	src: string;
};

export const AudioCover = ({ src, alt }: AudioCoverProps): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	return (
		<img
			css={[audioCoverStyles, isInsetViewer && insetViewerAudioCoverStyles]}
			alt={alt}
			src={src}
		/>
	);
};

export const DefaultCoverWrapper = ({ children }: Children): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	return (
		<div css={[defaultCoverWrapperStyles, !isInsetViewer && defaultCoverScaleStyles]}>
			{children}
		</div>
	);
};

export const DownloadButtonWrapper = ({ children }: Children): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	return (
		<div css={[downloadButtonWrapperStyles, !isInsetViewer && downloadButtonWrapperHoverStyles]}>
			{children}
		</div>
	);
};

type CustomMediaPlayerWrapperProps = DataTestID & Children;

export const CustomMediaPlayerWrapper: ForwardRefExoticComponent<
	CustomMediaPlayerWrapperProps & RefAttributes<HTMLDivElement>
> = forwardRef<HTMLDivElement, CustomMediaPlayerWrapperProps>(
	({ 'data-testid': datatestId, children }, ref) => {
		const isInsetViewer = useIsInsetViewer();
		return (
			<div
				ref={ref}
				css={[
					!isInsetViewer && customVideoPlayerWrapperStyles,
					isInsetViewer && insetViewerCustomMediaPlayerWrapperStyles,
				]}
				data-testid={datatestId}
			>
				{children}
			</div>
		);
	},
);

export const FittedVideoFrame: ForwardRefExoticComponent<Children & RefAttributes<HTMLDivElement>> =
	forwardRef<HTMLDivElement, Children>(({ children }, ref) => (
		<div ref={ref} css={insetViewerFittedVideoFrameStyles}>
			{children}
		</div>
	));

type SidebarWrapperProps = DataTestID & Children;

export const SidebarWrapper = ({
	'data-testid': datatestId,
	children,
}: SidebarWrapperProps): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	return (
		<div
			css={[sidebarWrapperStyles, isInsetViewer && insetViewerSidebarWrapperStyles]}
			data-testid={datatestId}
		>
			{children}
		</div>
	);
};

export const SpinnerWrapper = ({ children }: Children): JSX.Element => (
	<div css={spinnerWrapperStyles}>{children}</div>
);

export const FormattedMessageWrapper = ({ children }: Children): JSX.Element => (
	<span css={formattedMessageWrapperStyles}>{children}</span>
);
