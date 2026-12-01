/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { Fragment, useEffect, useRef, useState } from 'react';

import { jsx } from '@compiled/react';

import Avatar from '@atlaskit/avatar/avatar';
import Badge from '@atlaskit/badge/badge';
import Breadcrumbs from '@atlaskit/breadcrumbs/breadcrumbs';
import { BreadcrumbsItem } from '@atlaskit/breadcrumbs/breadcrumbs-item';
import Button from '@atlaskit/button/default/button';
import IconButton from '@atlaskit/button/icon/button';
import { cssMap } from '@atlaskit/css';
import { DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
import { DropdownItemGroup } from '@atlaskit/dropdown-menu/dropdown-item-group';
import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';
import Heading from '@atlaskit/heading/heading';
import AddIcon from '@atlaskit/icon/core/add';
import AlignTextLeftIcon from '@atlaskit/icon/core/align-text-left';
import AppsIcon from '@atlaskit/icon/core/apps';
import BoardIcon from '@atlaskit/icon/core/board';
import ChevronRightIcon from '@atlaskit/icon/core/chevron-right';
import ClockIcon from '@atlaskit/icon/core/clock';
import CommentIcon from '@atlaskit/icon/core/comment';
import CrossIcon from '@atlaskit/icon/core/cross';
import GrowDiagonalIcon from '@atlaskit/icon/core/grow-diagonal';
import InboxIcon from '@atlaskit/icon/core/inbox';
import LinkExternalIcon from '@atlaskit/icon/core/link-external';
import LockUnlockedIcon from '@atlaskit/icon/core/lock-unlocked';
import PremiumIcon from '@atlaskit/icon/core/premium';
import ProjectIcon from '@atlaskit/icon/core/project';
import ShowMoreHorizontalIcon from '@atlaskit/icon/core/show-more-horizontal';
import IconTile from '@atlaskit/icon/icon-tile';
import Image from '@atlaskit/image';
import { ConfluenceIcon } from '@atlaskit/logo/confluence-icon';
import { RovoIcon } from '@atlaskit/logo/rovo/icon';
import Lozenge from '@atlaskit/lozenge/new/lozenge';
import ExitingPersistence from '@atlaskit/motion/exiting-persistence';
import { ChatPanel } from '@atlaskit/navigation-system/layout/chat-panel';
import { Main } from '@atlaskit/navigation-system/layout/main';
import { PanelLayout } from '@atlaskit/navigation-system/layout/panel-layout';
import { PanelSplitter } from '@atlaskit/navigation-system/layout/panel-splitter';
import { Root } from '@atlaskit/navigation-system/layout/root';
import {
	SideNav,
	SideNavBody,
	SideNavToggleButton,
} from '@atlaskit/navigation-system/layout/side-nav';
import {
	TopNav,
	TopNavEnd,
	TopNavMiddle,
	TopNavStart,
} from '@atlaskit/navigation-system/layout/top-nav';
import { TopNavButton } from '@atlaskit/navigation-system/theming/top-nav-button';
import { AppLogo, AppSwitcher } from '@atlaskit/navigation-system/top-nav-items';
import { Notifications } from '@atlaskit/navigation-system/top-nav-items/notifications';
import { Profile } from '@atlaskit/navigation-system/top-nav-items/profile';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { Flex } from '@atlaskit/primitives/compiled/flex';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { Text } from '@atlaskit/primitives/compiled/text';
import { ButtonMenuItem } from '@atlaskit/side-nav-items/button-menu-item';
import {
	ExpandableMenuItem,
	ExpandableMenuItemContent,
	ExpandableMenuItemTrigger,
} from '@atlaskit/side-nav-items/expandable-menu-item';
import {
	FlyoutMenuItem,
	FlyoutMenuItemContent,
	FlyoutMenuItemTrigger,
} from '@atlaskit/side-nav-items/flyout-menu-item';
import { LinkMenuItem } from '@atlaskit/side-nav-items/link-menu-item';
import { MenuList } from '@atlaskit/side-nav-items/menu-list';
import { MenuListItem } from '@atlaskit/side-nav-items/menu-list-item';
import { Divider } from '@atlaskit/side-nav-items/menu-section';
import Tab from '@atlaskit/tabs/tab';
import TabList from '@atlaskit/tabs/tab-list';
import TabPanel from '@atlaskit/tabs/tab-panel';
import Tabs from '@atlaskit/tabs/tabs';
import Tag from '@atlaskit/tag/tag/simple';
import { token } from '@atlaskit/tokens';

import dstLogo from './images/dst.png';
import { enableChatPanelLayout } from './utils/enable-chat-panel-layout';
import { WithResponsiveViewport } from './utils/example-utils';
import { MockConfluenceFloatingControls } from './utils/mock-confluence-floating-controls';
import { MockSearch } from './utils/mock-search';

const iconSpacingStyles = cssMap({
	space050: {
		paddingBlock: token('space.050'),
		paddingInline: token('space.050'),
	},
});

const panelStyles = cssMap({
	header: {
		paddingInline: token('space.300'),
		paddingBlock: token('space.150'),
		justifyContent: 'space-between',
		border: `0 solid ${token('color.border')}`,
		borderBlockEndWidth: token('border.width'),
		alignItems: 'center',
		position: 'sticky',
		insetBlockStart: token('space.0'),
		backgroundColor: token('elevation.surface'),
		zIndex: 1,
		overflow: 'hidden',
		height: '57px',
	},
	body: {
		paddingInline: token('space.300'),
		paddingBlock: token('space.300'),
		gap: token('space.250'),
	},
	metadataItem: {
		display: 'grid',
		gridTemplateColumns: '100px 1fr auto',
		gap: token('space.100'),
		justifyItems: 'start',
		paddingBlock: token('space.075'),
		alignItems: 'center',
	},
	metadataShowMoreText: {
		gridColumn: 'span 2',
	},
	tabPanel: {
		paddingBlockStart: token('space.250'),
	},
});

const contentStyles = cssMap({
	root: {
		alignItems: 'center',
		width: '100%',
		minWidth: 0,
	},
	header: {
		paddingInline: token('space.250'),
		paddingBlock: token('space.150'),
		justifyContent: 'space-between',
		border: `0 solid ${token('color.border')}`,
		borderBlockEndWidth: token('border.width'),
		alignItems: 'center',
		width: '100%',
		height: '57px',
	},
	breadcrumbs: {
		overflow: 'hidden',
		height: '24px',
	},
	body: {
		paddingInline: token('space.500'),
		paddingBlock: token('space.400'),
		maxWidth: '760px',
	},
});

const spaceNavigationStyles = cssMap({
	root: {
		marginBlockStart: token('space.150'),
	},
	header: {
		paddingBlock: token('space.150'),
		paddingInline: token('space.150'),
		position: 'sticky',
		insetBlockStart: 0,
		backgroundColor: token('elevation.surface'),
		marginInline: token('space.negative.150'),
		zIndex: 1,
		borderBlockStart: `${token('border.width')} solid ${token('color.border')}`,
	},
	headerScrolled: {
		borderBlockStart: 'none',
		borderBlockEnd: `${token('border.width')} solid ${token('color.border')}`,
	},
});

function SpaceNavigationHeader({
	sideNavContentRef,
}: {
	sideNavContentRef: React.RefObject<HTMLDivElement>;
}) {
	const headerRef = useRef<HTMLDivElement>(null);

	const [isScrolled, setIsScrolled] = useState(false);

	useEffect(() => {
		const header = headerRef.current;
		const scrollContainer = sideNavContentRef.current;
		if (!header || !scrollContainer) {
			return;
		}

		const options: IntersectionObserverInit = {
			root: scrollContainer,
			rootMargin: '-1px 0px 0px 0px',
			threshold: [0, 1],
		};

		const observer = new IntersectionObserver((entries) => {
			for (const entry of entries) {
				setIsScrolled(entry.intersectionRatio < 1);
			}
		}, options);

		observer.observe(header);

		return () => {
			observer.disconnect();
		};
	}, [sideNavContentRef]);

	return (
		<div
			ref={headerRef}
			css={[spaceNavigationStyles.header, isScrolled && spaceNavigationStyles.headerScrolled]}
		>
			<ButtonMenuItem elemBefore={<Image src={dstLogo} width="24" height="24" alt="" />}>
				Design System
			</ButtonMenuItem>
		</div>
	);
}

export default function ConfluenceMockExample(): JSX.Element {
	enableChatPanelLayout();
	const [isPanelOpen, setIsPanelOpen] = useState(false);
	const [isCommentsOpen, setIsCommentsOpen] = useState(false);
	const [isChatOpen, setIsChatOpen] = useState(false);
	const isMotionEnabled = fg('platform-dst-motion-uplift-panel');
	const askRovoRef = useRef<HTMLButtonElement>(null);
	const wasChatOpen = useRef(false);
	useEffect(() => {
		if (wasChatOpen.current && !isChatOpen) {
			askRovoRef.current?.focus({ preventScroll: true });
		}
		wasChatOpen.current = isChatOpen;
	}, [isChatOpen]);
	const openComments = () => {
		setIsCommentsOpen(true);
		setIsPanelOpen(true);
	};
	const closePanel = () => setIsPanelOpen(false);
	const openDetails = () => {
		setIsCommentsOpen(false);
		setIsPanelOpen(true);
	};
	const closeChat = () => setIsChatOpen(false);
	const [projectWidth, setProjectWidth] = useState(400);
	const [commentsWidth, setCommentsWidth] = useState(360);
	const panelWidth = isCommentsOpen ? commentsWidth : projectWidth;
	const sideNavContentRef = useRef<HTMLDivElement>(null);

	return (
		<WithResponsiveViewport>
			<Root testId="root" defaultSideNavCollapsed>
				<TopNav>
					<TopNavStart
						testId="top-nav-start"
						sideNavToggleButton={
							<SideNavToggleButton
								testId="side-nav-toggle-button"
								collapseLabel="Collapse sidebar"
								expandLabel="Expand sidebar"
							/>
						}
					>
						<AppSwitcher label="Switch apps" />
						<AppLogo href="" icon={ConfluenceIcon} name="Confluence" label="Home page" />
					</TopNavStart>
					<TopNavMiddle>
						<MockSearch />
					</TopNavMiddle>
					<TopNavEnd
						persistentItems={
							<TopNavButton
								ref={askRovoRef}
								testId="mock-nav-rovo"
								iconBefore={() => <RovoIcon label="" size="xxsmall" />}
								isSelected={isMotionEnabled ? undefined : isChatOpen}
								isHidden={isMotionEnabled ? isChatOpen : undefined}
								onClick={() => setIsChatOpen((value) => !value)}
							>
								Ask Rovo
							</TopNavButton>
						}
					>
						<Notifications
							badge={() => (
								<Badge max={9} appearance="dangerBold">
									{99999}
								</Badge>
							)}
							label="Notifications"
						/>
						<MenuListItem>
							<DropdownMenu
								shouldRenderToParent
								trigger={({ triggerRef: ref, ...props }) => (
									<Profile ref={ref} label="Profile" isListItem={false} {...props} />
								)}
							>
								<DropdownItemGroup>
									<DropdownItem>Account</DropdownItem>
								</DropdownItemGroup>
							</DropdownMenu>
						</MenuListItem>
					</TopNavEnd>
				</TopNav>
				<SideNav>
					<SideNavBody ref={sideNavContentRef} testId="side-nav-content">
						<MenuList>
							<LinkMenuItem href="#" elemBefore={<InboxIcon label="" color="currentColor" />}>
								Your work
							</LinkMenuItem>
							<LinkMenuItem href="#" elemBefore={<AppsIcon label="" color="currentColor" />}>
								Apps
							</LinkMenuItem>
							<LinkMenuItem href="#" elemBefore={<ProjectIcon label="" color="currentColor" />}>
								Projects
							</LinkMenuItem>
							<FlyoutMenuItem>
								<FlyoutMenuItemTrigger elemBefore={<ClockIcon label="" color="currentColor" />}>
									Recent
								</FlyoutMenuItemTrigger>
								<FlyoutMenuItemContent>
									<ButtonMenuItem elemBefore={<BoardIcon label="" color="currentColor" />}>
										YNG board
									</ButtonMenuItem>
									<Divider />
									<ButtonMenuItem elemBefore={<AlignTextLeftIcon label="" color="currentColor" />}>
										View all starred items
									</ButtonMenuItem>
								</FlyoutMenuItemContent>
							</FlyoutMenuItem>
						</MenuList>
						<div css={spaceNavigationStyles.root}>
							<SpaceNavigationHeader sideNavContentRef={sideNavContentRef} />
							<ExpandableMenuItem isDefaultExpanded>
								<ExpandableMenuItemTrigger>Content</ExpandableMenuItemTrigger>
								<ExpandableMenuItemContent>
									{Array.from({ length: 20 }, (_, index) => (
										<LinkMenuItem href="#" key={index}>
											Item {index + 1}
										</LinkMenuItem>
									))}
								</ExpandableMenuItemContent>
							</ExpandableMenuItem>
						</div>
					</SideNavBody>
					<PanelSplitter label="Resize side nav" testId="side-nav-panel-splitter" />
				</SideNav>
				<Main id="main-container">
					<PanelLayout
						testId="confluence-mock-panel"
						isPanelOpen={isPanelOpen}
						panelKey={isCommentsOpen ? 'comments' : 'project'}
						panelWidth={panelWidth}
						onPanelWidthChange={isCommentsOpen ? setCommentsWidth : setProjectWidth}
						panelMinWidth={320}
						panelMaxWidth={600}
						panelLabel={isCommentsOpen ? 'Comments' : 'Project details'}
						resizeLabel={isCommentsOpen ? 'Resize comments' : 'Resize project details'}
						panel={
							isCommentsOpen ? (
								<Fragment>
									<Inline xcss={panelStyles.header}>
										<Heading as="h2" size="small">
											Comments
										</Heading>
										<IconButton icon={CrossIcon} label="Close comments" onClick={closePanel} />
									</Inline>
									<Stack xcss={panelStyles.body} space="space.200">
										<Heading as="h3" size="small">
											Page comments
										</Heading>
										<Text>How should floating controls respond when a panel opens?</Text>
										<Text>Share feedback with your team.</Text>
										<Button onClick={openDetails}>Show project details</Button>
									</Stack>
								</Fragment>
							) : (
								<Fragment>
									<Inline xcss={panelStyles.header}>
										<Inline space="space.050" alignBlock="center">
											<Flex xcss={iconSpacingStyles.space050}>
												<ProjectIcon label="" color={token('color.icon.subtle')} />
											</Flex>
											<Text weight="bold" color="color.text.subtle">
												Projects
											</Text>
										</Inline>
										<Inline space="space.100">
											<Inline space="space.050">
												<IconButton
													icon={LinkExternalIcon}
													label="Open project in new tab"
													appearance="subtle"
												/>
												<IconButton
													icon={GrowDiagonalIcon}
													label="Expand project"
													appearance="subtle"
												/>
											</Inline>
											<IconButton
												icon={(iconProps) => <CrossIcon {...iconProps} size="small" />}
												label="Close project"
												onClick={closePanel}
											/>
										</Inline>
									</Inline>
									<Stack xcss={panelStyles.body} space="space.250">
										<Inline space="space.150">
											<IconTile icon={PremiumIcon} label="" appearance="orange" size="medium" />
											<Heading size="medium" as="div">
												Automated Meeting Notes MVP with Loom {'<>'} Confluence
											</Heading>
										</Inline>
										<Stack space="space.100">
											<div css={panelStyles.metadataItem}>
												<Text color="color.text.subtle" weight="medium">
													Status
												</Text>
												<Lozenge appearance="success" isBold>
													On track
												</Lozenge>
											</div>
											<div css={panelStyles.metadataItem}>
												<Text color="color.text.subtle" weight="medium">
													Progress
												</Text>
												<div>
													<Text color="color.text.subtle">
														269/500 <Text color="color.text.subtlest">(60%)</Text>
													</Text>
												</div>
											</div>
											<div css={panelStyles.metadataItem}>
												<Text color="color.text.subtle" weight="medium">
													Owner
												</Text>
												<Inline alignBlock="center" space="space.050">
													<Avatar size="small" />
													<Text>Someone</Text>
												</Inline>
											</div>
											<div css={panelStyles.metadataItem}>
												<Text color="color.text.subtle" weight="medium">
													Topics
												</Text>
												<Inline shouldWrap>
													<Tag text="dashboard" color="blue" />
													<Tag text="all-teams" color="orange" />
												</Inline>
												<IconButton
													icon={(iconProps) => <AddIcon {...iconProps} size="small" />}
													label="Add topic"
													spacing="compact"
												/>
											</div>
											<Inline xcss={panelStyles.metadataItem}>
												<div css={panelStyles.metadataShowMoreText}>
													<Text color="color.text.subtle" weight="medium">
														Show 5 more fields
													</Text>
												</div>
												<IconButton
													icon={(iconProps) => <ChevronRightIcon {...iconProps} size="small" />}
													label="Show more fields"
													spacing="compact"
												/>
											</Inline>
										</Stack>
										<Tabs id="panel-tabs">
											<TabList>
												<Tab>About</Tab>
												<Tab>Updates</Tab>
												<Tab>More</Tab>
											</TabList>
											<TabPanel>
												<Stack xcss={panelStyles.tabPanel} space="space.250">
													<Stack space="space.100">
														<Text weight="bold">What are we doing?</Text>
														<Text>
															Lorem, ipsum dolor sit amet consectetur adipisicing elit. Cupiditate
															asperiores omnis doloribus dolorem aperiam consectetur, ipsa corrupti
															voluptatem praesentium. Perferendis, atque velit voluptatum totam
															voluptatibus saepe impedit provident minima vel.
														</Text>
														<Text>
															Lorem ipsum dolor sit amet consectetur, adipisicing elit. Doloremque
															qui provident officiis, veritatis voluptatem et sint eos temporibus
															distinctio deleniti corrupti vel aliquam at quaerat ipsam
															reprehenderit recusandae accusantium esse.
														</Text>
													</Stack>
													<Stack space="space.100">
														<Text weight="bold">Why are we doing it?</Text>
														<Text>
															Lorem, ipsum dolor sit amet consectetur adipisicing elit. Hic
															excepturi sunt laboriosam beatae possimus, velit magnam officiis dicta
															enim. Maxime tenetur dicta iste tempore expedita ad cum aliquid eos
															reiciendis!
														</Text>
														<Text>
															Lorem ipsum dolor sit amet consectetur adipisicing elit. Quia tempore
															quasi magnam recusandae ab eos numquam consequatur dicta error in fuga
															minima, nemo beatae sapiente voluptatem reprehenderit, cum nesciunt
															ratione!
														</Text>
													</Stack>
												</Stack>
											</TabPanel>
										</Tabs>
									</Stack>
								</Fragment>
							)
						}
					>
						<Stack xcss={contentStyles.root}>
							<Inline xcss={contentStyles.header} space="space.200">
								<Inline xcss={contentStyles.breadcrumbs}>
									<Breadcrumbs>
										<BreadcrumbsItem text="Design System" />
										<BreadcrumbsItem text="Guides" />
										<BreadcrumbsItem text="Panel motion" />
									</Breadcrumbs>
								</Inline>
								<Inline space="space.100">
									<Button onClick={openDetails}>Open project</Button>
									<IconButton
										icon={CommentIcon}
										label="Open page comments"
										onClick={openComments}
									/>
									<Button iconBefore={LockUnlockedIcon}>Share</Button>
									<IconButton
										icon={ShowMoreHorizontalIcon}
										label="More page actions"
										appearance="subtle"
									/>
								</Inline>
							</Inline>
							<Stack xcss={contentStyles.body} space="space.300">
								<Heading as="h1" size="xlarge">
									Panel motion: current state and H1 definition of done
								</Heading>
								<Inline space="space.100" alignBlock="center">
									<Avatar size="small" name="Imani Okafor" />
									<Text color="color.text.subtle">
										Imani Okafor · Updated 2 hours ago · 4 min read
									</Text>
								</Inline>
								<Text as="p">
									<strong>Purpose:</strong> Bring panel motion conversations into one place. This is
									a discussion draft, not an agreed release plan.
								</Text>
								<Heading as="h2" size="large">
									What are we trying to decide?
								</Heading>
								<Text as="p">
									Which panel transitions need motion, and how floating controls and the Rovo
									launcher move alongside them as panels open and close.
								</Text>
								<Heading as="h2" size="large">
									Where we are now
								</Heading>
								<Text as="p">
									<strong>In testing:</strong> Panel motion is behind a feature flag and being
									tested internally.
								</Text>
								<Text as="p">
									<strong>Layout constraint:</strong> The panel animates in and out while the page
									content snaps to its new width.
								</Text>
								<Text as="p">
									<strong>Floating controls:</strong> The toolbar and Rovo launcher stay aligned
									with the panel. A control fades where it was activated when opening its own panel.
								</Text>
								<Heading as="h2" size="large">
									Questions for feedback
								</Heading>
								<Text as="p">Does the page-width change feel coordinated with the panel?</Text>
								<Text as="p">Do the entrance and exit feel responsive?</Text>
								<Text as="p">Do floating controls stay connected to the panel?</Text>
								<Heading as="h2" size="large">
									Proposed release bar
								</Heading>
								<Text as="p">
									Review motion across supported layouts, with reduced motion, keyboard navigation,
									and representative viewport sizes.
								</Text>
							</Stack>
						</Stack>
					</PanelLayout>
					<MockConfluenceFloatingControls
						panelWidth={panelWidth}
						isPanelOpen={isPanelOpen}
						isChatOpen={isChatOpen}
						isCommentsOpen={isCommentsOpen && isPanelOpen}
						onComments={openComments}
						onRovo={() => setIsChatOpen(true)}
					/>
				</Main>
				<ExitingPersistence>
					{isChatOpen && (
						<ChatPanel
							label="Rovo"
							defaultWidth={400}
							onClose={closeChat}
							testId="confluence-mock-chat"
						>
							<Inline xcss={panelStyles.header}>
								<Heading as="h2" size="small">
									Rovo
								</Heading>
								<IconButton icon={CrossIcon} label="Close Rovo" onClick={closeChat} />
							</Inline>
							<Stack xcss={panelStyles.body} space="space.300">
								<Heading as="h3" size="large">
									How can I help?
								</Heading>
								<Text>Ask a question about this page or explore related work.</Text>
								<Button onClick={closeChat}>Back to page</Button>
							</Stack>
							<PanelSplitter label="Resize Rovo" testId="confluence-mock-chat-splitter" />
						</ChatPanel>
					)}
				</ExitingPersistence>
			</Root>
		</WithResponsiveViewport>
	);
}
