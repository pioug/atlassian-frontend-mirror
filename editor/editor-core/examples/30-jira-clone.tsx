/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import type { JSX } from 'react';
import { Fragment, useRef, useState } from 'react';

// Preserve the Jira fixture's custom borders, sticky-header shadows and backgrounds.
// These styles require selectors or values outside @atlaskit/css.
import { css, jsx } from '@compiled/react';

import Breadcrumbs from '@atlaskit/breadcrumbs/breadcrumbs';
import { BreadcrumbsItem } from '@atlaskit/breadcrumbs/breadcrumbs-item';
import ButtonGroup from '@atlaskit/button/button-group';
import Button from '@atlaskit/button/default/button';
import IconButton from '@atlaskit/button/icon/button';
import { cssMap } from '@atlaskit/css';
import ChevronDown from '@atlaskit/icon/core/chevron-down';
import WatchFilledIcon from '@atlaskit/icon/core/eye-open-filled';
import FeedbackIcon from '@atlaskit/icon/core/feedback';
import ShareIcon from '@atlaskit/icon/core/share';
import MoreIcon from '@atlaskit/icon/core/show-more-horizontal';
import LikeIcon from '@atlaskit/icon/core/thumbs-up';
import { Main } from '@atlaskit/navigation-system/layout/main';
import { Panel } from '@atlaskit/navigation-system/layout/panel';
import { Root } from '@atlaskit/navigation-system/layout/root';
import { SideNav, SideNavBody } from '@atlaskit/navigation-system/layout/side-nav';
import { TopNav } from '@atlaskit/navigation-system/layout/top-nav';
import { Box } from '@atlaskit/primitives/compiled/box';
import { token } from '@atlaskit/tokens';

import { Editor } from '../src';
import type { EditorProps } from '../src';
import EditorContext from '../src/ui/EditorContext';

type Layout = 'main' | 'right-panel';

const layoutOptions: { label: string; value: Layout }[] = [
	{ label: 'Main layout', value: 'main' },
	{ label: 'Right-panel layout', value: 'right-panel' },
];

// `?layout=right-panel` opens the issue in the right panel at load. The examples website
// renders each example in an iframe, so the parent window's URL is read too, when it can be.
const getLayout = (): Layout => {
	const searches = [window.location.search];
	try {
		searches.push(window.parent.location.search);
	} catch {
		// A cross-origin parent cannot be read.
	}
	return searches.some((search) => new URLSearchParams(search).get('layout') === 'right-panel')
		? 'right-panel'
		: 'main';
};

const stickyHeader = css({
	position: 'sticky',
	background: 'white none repeat scroll 0% 0%',
	zIndex: 99,
	paddingLeft: token('space.100'),
	marginLeft: token('space.negative.100'),
	paddingTop: token('space.025'),
	top: '-1px',
	boxShadow: 'rgb(235, 236, 240) 0px 2px',
});

const editorSide = css({
	flexGrow: 1,
	overflow: 'hidden auto',
	paddingTop: '0px',
	paddingRight: token('space.400'),
	paddingBottom: token('space.400'),
	paddingLeft: 'max(50% - 700px, 0px)',
	width: 'calc(-12px + min(840px, 60%))',
	height: 'calc(100vh - 100px)',
});

const portalContainer = css({
	display: 'flex',
});

const rightSideContainer = css({
	overflow: 'hidden auto',
	height: 'calc(100vh - 50px)',
});

const styles = cssMap({
	rightSidebarContainer: {
		paddingRight: token('space.250'),
		paddingLeft: token('space.250'),
	},
});

const headerActionContainer = css({
	display: 'flex',
	justifyContent: 'flex-end',
	gap: token('space.200'),
	paddingRight: token('space.100'),
	position: 'sticky',
	top: '0px',
	background: 'white none repeat scroll 0% 0%',
	zIndex: 99,
});

const statusContainer = css({
	marginTop: token('space.150'),
	display: 'flex',
	justifyContent: 'flex-start',
	gap: token('space.200'),
	height: '52px',
});

const detailsHeaderContainer = css({
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'center',
	width: '100%',
	paddingTop: '11px',
	paddingRight: token('space.150'),
	paddingBottom: '11px',
	paddingLeft: token('space.150'),
	border: `solid ${token('border.width')} rgb(235, 236, 240)`,
	borderRadius: `${token('radius.small')} ${token('radius.small')} 0px 0px`,
	position: 'sticky',
	top: token('space.400'),
	background: 'white none repeat scroll 0% 0%',
	zIndex: 99,
	cursor: 'pointer',
	font: 'inherit',
});

const detailsContentContainer = css({
	paddingTop: '11px',
	paddingRight: token('space.150'),
	paddingBottom: '11px',
	paddingLeft: token('space.150'),
	border: `solid ${token('border.width')} rgb(235, 236, 240)`,
	borderRadius: `0px 0px ${token('radius.small', '4px')} ${token('radius.small', '4px')}`,
	borderTop: '0px',
});

type DescriptionEditorProps = {
	assistiveLabel: string;
	popupsMountPoint?: HTMLElement;
	useStickyToolbar: EditorProps['useStickyToolbar'];
};

function DescriptionEditor({
	assistiveLabel,
	popupsMountPoint,
	useStickyToolbar,
}: DescriptionEditorProps): JSX.Element {
	return (
		<Editor
			appearance="comment"
			assistiveLabel={assistiveLabel}
			placeholder="What do you want to say?"
			shouldFocus={true}
			quickInsert={true}
			allowTextColor={true}
			allowRule={true}
			allowTables={{ advanced: true }}
			allowHelpDialog={true}
			allowPanel
			allowStatus
			popupsMountPoint={popupsMountPoint}
			useStickyToolbar={useStickyToolbar}
			defaultValue={exampleDocument}
		/>
	);
}

type LayoutSwitchProps = {
	layout: Layout;
	onChange: (layout: Layout) => void;
};

// Not a part of the Jira issue view. It is in the top bar, which has a fixed height, so that
// the layout below it stays the same.
function LayoutSwitch({ layout, onChange }: LayoutSwitchProps): JSX.Element {
	return (
		<ButtonGroup label="Layout">
			{layoutOptions.map(({ label, value }) => (
				<Button
					key={value}
					isSelected={layout === value}
					aria-pressed={layout === value}
					onClick={() => onChange(value)}
				>
					{label}
				</Button>
			))}
		</ButtonGroup>
	);
}

type LayoutProps = {
	layoutSwitch: JSX.Element;
	popupsMountPoint?: HTMLElement;
};

function MainLayout({ layoutSwitch, popupsMountPoint }: LayoutProps): JSX.Element {
	const jiraToolbarRef = useRef(null);
	return (
		<Root>
			<TopNav>
				Jira
				{layoutSwitch}
			</TopNav>
			<SideNav>
				<SideNavBody>
					<ul>
						<li>Menu item</li>
						<li>Menu item</li>
						<li>Menu item</li>
					</ul>
				</SideNavBody>
			</SideNav>
			<Main>
				{/* eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766 */}
				<div css={editorSide} className="the-editor-side">
					<h2>Some content</h2>
					<p>Toast is fun</p>
					<section
						css={stickyHeader}
						// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
						className="external-sticky-toolbar"
						ref={jiraToolbarRef}
					>
						<Breadcrumbs maxItems={5}>
							<BreadcrumbsItem text={'Projects'} />
							<BreadcrumbsItem text={'ED-11516'} />
							<BreadcrumbsItem text={'ED-2942'} />
						</Breadcrumbs>
					</section>
					<h1>ED-1234 Add a sticky toolbar to the comment editor</h1>

					<EditorContext>
						<h3>Description</h3>
						<DescriptionEditor
							assistiveLabel="Environment field"
							popupsMountPoint={popupsMountPoint}
							useStickyToolbar={jiraToolbarRef}
						/>
					</EditorContext>
				</div>
			</Main>
		</Root>
	);
}

function RightPanelLayout({ layoutSwitch, popupsMountPoint }: LayoutProps): JSX.Element {
	const [isOpen, setIsOpen] = useState(true);

	return (
		<Root>
			<TopNav>
				Jira
				{layoutSwitch}
			</TopNav>
			<Main>Main content</Main>
			<Panel defaultWidth={600}>
				<div css={rightSideContainer}>
					<Box xcss={styles.rightSidebarContainer}>
						<div id="jira-issue-header-actions" css={headerActionContainer}>
							<IconButton appearance="subtle" icon={FeedbackIcon} label="feedback" />
							<IconButton appearance="subtle" icon={WatchFilledIcon} label="watch" />
							<IconButton appearance="subtle" icon={LikeIcon} label="like" />
							<IconButton appearance="subtle" icon={ShareIcon} label="share" />
							<IconButton appearance="subtle" icon={MoreIcon} label="more" />
						</div>
						<div css={statusContainer}>
							<Button iconAfter={(iconProps) => <ChevronDown {...iconProps} size="small" />}>
								To Do
							</Button>
							<Button iconAfter={(iconProps) => <ChevronDown {...iconProps} size="small" />}>
								Action
							</Button>
						</div>

						<button
							type="button"
							css={detailsHeaderContainer}
							// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
							style={isOpen ? {} : { borderRadius: 4 }}
							onClick={() => setIsOpen(!isOpen)}
						>
							<strong>Details</strong>
							<ChevronDown label="" size="small" />
						</button>
						{isOpen && (
							<div css={detailsContentContainer}>
								<EditorContext>
									<h5>Description</h5>
									<DescriptionEditor
										assistiveLabel="Description field: Main content area, start typing to enter text."
										popupsMountPoint={popupsMountPoint}
										// Keeps the toolbar below the sticky header actions and Details header.
										useStickyToolbar={{ offsetTop: 80 }}
									/>
								</EditorContext>
							</div>
						)}
					</Box>
				</div>
			</Panel>
		</Root>
	);
}

/**
 * Jira issue view. The switch in the top bar changes the layout. `?layout=right-panel` in the
 * URL opens the issue in the right panel at load.
 */
export default function JiraCloneExample(): JSX.Element {
	const [layout, setLayout] = useState(getLayout);
	const [portalElement, setPortalElement] = useState<HTMLDivElement>();
	const layoutSwitch = <LayoutSwitch layout={layout} onChange={setLayout} />;

	const handlePortalRef = (portal: HTMLDivElement) => {
		setPortalElement(portal);
	};
	return (
		<Fragment>
			{layout === 'right-panel' ? (
				<RightPanelLayout layoutSwitch={layoutSwitch} popupsMountPoint={portalElement} />
			) : (
				<MainLayout layoutSwitch={layoutSwitch} popupsMountPoint={portalElement} />
			)}
			<div css={portalContainer}>
				{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
				<div ref={handlePortalRef} style={{ zIndex: 511 }} />
			</div>
		</Fragment>
	);
}

const exampleDocument = {
	version: 1,
	type: 'doc',
	content: [
		...new Array(10).fill({
			type: 'paragraph',
			content: [
				{
					type: 'text',
					text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean mi nisl, venenatis eget auctor vitae, venenatis quis lorem. Suspendisse maximus tortor vel dui tincidunt cursus. Vestibulum magna nibh, auctor non auctor id, finibus vitae orci. Nulla viverra ipsum et nunc fringilla ultricies. Pellentesque vitae felis molestie justo finibus accumsan. Suspendisse potenti. Nulla facilisi. Integer dignissim quis velit quis elementum. Sed sit amet varius ante. Duis vestibulum porta augue eu laoreet. Morbi id risus et augue sollicitudin aliquam. In et ligula dolor. Nam ac aliquet diam.',
				},
			],
		}),
	],
};
