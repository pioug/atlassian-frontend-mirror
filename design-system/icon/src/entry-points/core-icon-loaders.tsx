/**
 * THIS FILE WAS CREATED VIA CODEGEN DO NOT MODIFY {@see http://go/af-codegen}
 *
 * To change the format of this file, modify `createIconLoaders` in icon-build-process/src/create-icon-loaders.tsx.
 *
 * @codegen <<SignedSource::b111ad063e2cefab7585380c347c8d5d>>
 * @codegenCommand yarn build:icon-glyphs
 */
/* eslint-disable import/no-extraneous-dependencies -- Imports this package's own per-icon entry points by name, as the generated glyphs do, so the paths resolve from both src and the published build. */
import type { ComponentType } from 'react';

import type { NewCoreIconProps } from '../types';

export type CoreIconImporter = () => Promise<ComponentType<NewCoreIconProps>>;

export type CoreIconName =
	| 'accessibility'
	| 'add'
	| 'ai-agent'
	| 'ai-chat'
	| 'ai-generative-text-summary'
	| 'ai-sparkle'
	| 'alert'
	| 'align-image-center'
	| 'align-image-left'
	| 'align-image-right'
	| 'align-text-center'
	| 'align-text-left'
	| 'align-text-right'
	| 'angle-brackets'
	| 'api'
	| 'app'
	| 'app-switcher'
	| 'app-switcher-legacy'
	| 'apps'
	| 'archive-box'
	| 'arrow-down'
	| 'arrow-down-left'
	| 'arrow-down-right'
	| 'arrow-left'
	| 'arrow-right'
	| 'arrow-up'
	| 'arrow-up-left'
	| 'arrow-up-right'
	| 'assets'
	| 'atlassian-intelligence'
	| 'attachment'
	| 'audio'
	| 'automation'
	| 'backlog'
	| 'basketball'
	| 'bezier-curve'
	| 'board'
	| 'boards'
	| 'book-with-bookmark'
	| 'border'
	| 'branch'
	| 'briefcase'
	| 'bug'
	| 'calendar'
	| 'calendar-plus'
	| 'camera'
	| 'capture'
	| 'card'
	| 'cash'
	| 'changes'
	| 'chart-bar'
	| 'chart-bubble'
	| 'chart-matrix'
	| 'chart-pie'
	| 'chart-trend'
	| 'chart-trend-down'
	| 'chart-trend-up'
	| 'chat-widget'
	| 'check-circle'
	| 'check-circle-unchecked'
	| 'check-mark'
	| 'checkbox-checked'
	| 'checkbox-indeterminate'
	| 'checkbox-unchecked'
	| 'chevron-double-left'
	| 'chevron-double-right'
	| 'chevron-down'
	| 'chevron-left'
	| 'chevron-right'
	| 'chevron-up'
	| 'child-work-items'
	| 'clipboard'
	| 'clock'
	| 'close'
	| 'cloud-arrow-up'
	| 'collapse-horizontal'
	| 'collapse-vertical'
	| 'comment'
	| 'comment-add'
	| 'commit'
	| 'compass'
	| 'component'
	| 'content-width-narrow'
	| 'content-width-wide'
	| 'content-wrap-left'
	| 'content-wrap-right'
	| 'copy'
	| 'credit-card'
	| 'cross'
	| 'cross-circle'
	| 'curly-brackets'
	| 'customize'
	| 'dashboard'
	| 'data-flow'
	| 'data-number'
	| 'data-string'
	| 'database'
	| 'decision'
	| 'defect'
	| 'delete'
	| 'department'
	| 'device-mobile'
	| 'devices'
	| 'discovery'
	| 'dot-square'
	| 'download'
	| 'drag-handle-horizontal'
	| 'drag-handle-vertical'
	| 'edit'
	| 'edit-bulk'
	| 'email'
	| 'emoji'
	| 'emoji-add'
	| 'emoji-casual'
	| 'emoji-neutral'
	| 'emoji-remove'
	| 'epic'
	| 'error'
	| 'exclamation-square'
	| 'expand-horizontal'
	| 'expand-vertical'
	| 'eye-open'
	| 'eye-open-filled'
	| 'eye-open-strikethrough'
	| 'feed'
	| 'feedback'
	| 'field'
	| 'field-alert'
	| 'field-checkbox-group'
	| 'field-dropdown'
	| 'field-radio-group'
	| 'figma'
	| 'figma-community'
	| 'figma-component'
	| 'figma-component-instance'
	| 'figma-component-instance-swap'
	| 'figma-slot'
	| 'file'
	| 'files'
	| 'filter'
	| 'flag'
	| 'flag-filled'
	| 'flask'
	| 'focus-area'
	| 'folder-closed'
	| 'folder-open'
	| 'form'
	| 'fullscreen-enter'
	| 'fullscreen-exit'
	| 'glasses'
	| 'globe'
	| 'goal'
	| 'grid'
	| 'grow-diagonal'
	| 'grow-horizontal'
	| 'grow-vertical'
	| 'hashtag'
	| 'headphones'
	| 'heart'
	| 'highlight'
	| 'home'
	| 'image'
	| 'image-fullscreen'
	| 'image-inline'
	| 'image-scaled'
	| 'inbox'
	| 'incident'
	| 'information'
	| 'information-circle'
	| 'key-result'
	| 'layout-one-column'
	| 'layout-three-columns'
	| 'layout-three-columns-sidebars'
	| 'layout-two-columns'
	| 'layout-two-columns-sidebar-left'
	| 'layout-two-columns-sidebar-right'
	| 'library'
	| 'lightbulb'
	| 'link'
	| 'link-broken'
	| 'link-external'
	| 'list-bulleted'
	| 'list-checklist'
	| 'list-numbered'
	| 'lobby-bell'
	| 'location'
	| 'lock-locked'
	| 'lock-unlocked'
	| 'log-in'
	| 'log-out'
	| 'magic-wand'
	| 'markdown'
	| 'marketplace'
	| 'maximize'
	| 'megaphone'
	| 'mention'
	| 'menu'
	| 'merge-failure'
	| 'merge-success'
	| 'microphone'
	| 'minimize'
	| 'minus'
	| 'minus-square'
	| 'node'
	| 'note'
	| 'notification'
	| 'notification-muted'
	| 'objective'
	| 'office-building'
	| 'on-call'
	| 'operations'
	| 'page'
	| 'pages'
	| 'paint-bucket'
	| 'paint-palette'
	| 'panel-left'
	| 'panel-right'
	| 'pen'
	| 'people-group'
	| 'person'
	| 'person-add'
	| 'person-added'
	| 'person-avatar'
	| 'person-offboard'
	| 'person-remove'
	| 'person-warning'
	| 'phone'
	| 'pin'
	| 'pin-filled'
	| 'plus-square'
	| 'power-plug'
	| 'premium'
	| 'presenter-mode'
	| 'printer'
	| 'priority-blocker'
	| 'priority-critical'
	| 'priority-high'
	| 'priority-highest'
	| 'priority-low'
	| 'priority-lowest'
	| 'priority-major'
	| 'priority-medium'
	| 'priority-minor'
	| 'priority-trivial'
	| 'problem'
	| 'project'
	| 'project-status'
	| 'projection-screen'
	| 'pull-request'
	| 'pulse'
	| 'question-circle'
	| 'quotation-block'
	| 'quotation-mark'
	| 'radio-checked'
	| 'radio-unchecked'
	| 'redo'
	| 'refresh'
	| 'release'
	| 'retry'
	| 'roadmap'
	| 'rovo-chat'
	| 'scales'
	| 'scorecard'
	| 'screen'
	| 'screen-plus'
	| 'search'
	| 'send'
	| 'settings'
	| 'shapes'
	| 'share'
	| 'shield'
	| 'shield-strikethrough'
	| 'shortcut'
	| 'show-more-horizontal'
	| 'show-more-vertical'
	| 'shrink-diagonal'
	| 'shrink-horizontal'
	| 'shrink-vertical'
	| 'sidebar-collapse'
	| 'sidebar-expand'
	| 'smart-link'
	| 'smart-link-card'
	| 'smart-link-embed'
	| 'smart-link-inline'
	| 'smart-link-list'
	| 'snippet'
	| 'sort-ascending'
	| 'sort-descending'
	| 'spreadsheet'
	| 'sprint'
	| 'star-starred'
	| 'star-unstarred'
	| 'status-discovery'
	| 'status-error'
	| 'status-information'
	| 'status-success'
	| 'status-verified'
	| 'status-warning'
	| 'stopwatch'
	| 'story'
	| 'stroke-weight-extra-large'
	| 'stroke-weight-large'
	| 'stroke-weight-medium'
	| 'stroke-weight-small'
	| 'subtasks'
	| 'success'
	| 'support'
	| 'table'
	| 'table-cell-clear'
	| 'table-cell-merge'
	| 'table-cell-split'
	| 'table-column-add-left'
	| 'table-column-add-right'
	| 'table-column-delete'
	| 'table-column-move-left'
	| 'table-column-move-right'
	| 'table-columns-distribute'
	| 'table-row-add-above'
	| 'table-row-add-below'
	| 'table-row-delete'
	| 'table-row-move-down'
	| 'table-row-move-up'
	| 'tag'
	| 'takeout-food'
	| 'target'
	| 'task'
	| 'task-in-progress'
	| 'task-to-do'
	| 'tasks'
	| 'teams'
	| 'text'
	| 'text-bold'
	| 'text-heading'
	| 'text-indent-left'
	| 'text-indent-right'
	| 'text-italic'
	| 'text-shorten'
	| 'text-spellcheck'
	| 'text-strikethrough'
	| 'text-style'
	| 'text-underline'
	| 'text-wrap'
	| 'theme'
	| 'thumbs-down'
	| 'thumbs-up'
	| 'timeline'
	| 'tools'
	| 'transition'
	| 'translate'
	| 'tree'
	| 'undo'
	| 'upload'
	| 'vehicle-car'
	| 'video'
	| 'video-next'
	| 'video-next-overlay'
	| 'video-pause'
	| 'video-pause-overlay'
	| 'video-play'
	| 'video-play-overlay'
	| 'video-previous'
	| 'video-previous-overlay'
	| 'video-skip-backward-fifteen'
	| 'video-skip-backward-ten'
	| 'video-skip-forward-fifteen'
	| 'video-skip-forward-ten'
	| 'video-stop'
	| 'video-stop-overlay'
	| 'volume-high'
	| 'volume-low'
	| 'volume-muted'
	| 'warning'
	| 'whiteboard'
	| 'work-item'
	| 'work-items'
	| 'zoom-in'
	| 'zoom-out';

const iconLoaders: Readonly<Record<CoreIconName, CoreIconImporter>> = {
	accessibility: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--accessibility" */ '@atlaskit/icon/core/accessibility'
		).then((module) => module.default),
	add: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--add" */ '@atlaskit/icon/core/add'
		).then((module) => module.default),
	'ai-agent': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--ai-agent" */ '@atlaskit/icon/core/ai-agent'
		).then((module) => module.default),
	'ai-chat': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--ai-chat" */ '@atlaskit/icon/core/ai-chat'
		).then((module) => module.default),
	'ai-generative-text-summary': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--ai-generative-text-summary" */ '@atlaskit/icon/core/ai-generative-text-summary'
		).then((module) => module.default),
	'ai-sparkle': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--ai-sparkle" */ '@atlaskit/icon/core/ai-sparkle'
		).then((module) => module.default),
	alert: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--alert" */ '@atlaskit/icon/core/alert'
		).then((module) => module.default),
	'align-image-center': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--align-image-center" */ '@atlaskit/icon/core/align-image-center'
		).then((module) => module.default),
	'align-image-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--align-image-left" */ '@atlaskit/icon/core/align-image-left'
		).then((module) => module.default),
	'align-image-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--align-image-right" */ '@atlaskit/icon/core/align-image-right'
		).then((module) => module.default),
	'align-text-center': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--align-text-center" */ '@atlaskit/icon/core/align-text-center'
		).then((module) => module.default),
	'align-text-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--align-text-left" */ '@atlaskit/icon/core/align-text-left'
		).then((module) => module.default),
	'align-text-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--align-text-right" */ '@atlaskit/icon/core/align-text-right'
		).then((module) => module.default),
	'angle-brackets': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--angle-brackets" */ '@atlaskit/icon/core/angle-brackets'
		).then((module) => module.default),
	api: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--api" */ '@atlaskit/icon/core/api'
		).then((module) => module.default),
	app: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--app" */ '@atlaskit/icon/core/app'
		).then((module) => module.default),
	'app-switcher': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--app-switcher" */ '@atlaskit/icon/core/app-switcher'
		).then((module) => module.default),
	'app-switcher-legacy': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--app-switcher-legacy" */ '@atlaskit/icon/core/app-switcher-legacy'
		).then((module) => module.default),
	apps: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--apps" */ '@atlaskit/icon/core/apps'
		).then((module) => module.default),
	'archive-box': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--archive-box" */ '@atlaskit/icon/core/archive-box'
		).then((module) => module.default),
	'arrow-down': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--arrow-down" */ '@atlaskit/icon/core/arrow-down'
		).then((module) => module.default),
	'arrow-down-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--arrow-down-left" */ '@atlaskit/icon/core/arrow-down-left'
		).then((module) => module.default),
	'arrow-down-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--arrow-down-right" */ '@atlaskit/icon/core/arrow-down-right'
		).then((module) => module.default),
	'arrow-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--arrow-left" */ '@atlaskit/icon/core/arrow-left'
		).then((module) => module.default),
	'arrow-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--arrow-right" */ '@atlaskit/icon/core/arrow-right'
		).then((module) => module.default),
	'arrow-up': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--arrow-up" */ '@atlaskit/icon/core/arrow-up'
		).then((module) => module.default),
	'arrow-up-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--arrow-up-left" */ '@atlaskit/icon/core/arrow-up-left'
		).then((module) => module.default),
	'arrow-up-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--arrow-up-right" */ '@atlaskit/icon/core/arrow-up-right'
		).then((module) => module.default),
	assets: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--assets" */ '@atlaskit/icon/core/assets'
		).then((module) => module.default),
	'atlassian-intelligence': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--atlassian-intelligence" */ '@atlaskit/icon/core/atlassian-intelligence'
		).then((module) => module.default),
	attachment: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--attachment" */ '@atlaskit/icon/core/attachment'
		).then((module) => module.default),
	audio: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--audio" */ '@atlaskit/icon/core/audio'
		).then((module) => module.default),
	automation: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--automation" */ '@atlaskit/icon/core/automation'
		).then((module) => module.default),
	backlog: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--backlog" */ '@atlaskit/icon/core/backlog'
		).then((module) => module.default),
	basketball: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--basketball" */ '@atlaskit/icon/core/basketball'
		).then((module) => module.default),
	'bezier-curve': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--bezier-curve" */ '@atlaskit/icon/core/bezier-curve'
		).then((module) => module.default),
	board: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--board" */ '@atlaskit/icon/core/board'
		).then((module) => module.default),
	boards: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--boards" */ '@atlaskit/icon/core/boards'
		).then((module) => module.default),
	'book-with-bookmark': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--book-with-bookmark" */ '@atlaskit/icon/core/book-with-bookmark'
		).then((module) => module.default),
	border: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--border" */ '@atlaskit/icon/core/border'
		).then((module) => module.default),
	branch: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--branch" */ '@atlaskit/icon/core/branch'
		).then((module) => module.default),
	briefcase: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--briefcase" */ '@atlaskit/icon/core/briefcase'
		).then((module) => module.default),
	bug: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--bug" */ '@atlaskit/icon/core/bug'
		).then((module) => module.default),
	calendar: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--calendar" */ '@atlaskit/icon/core/calendar'
		).then((module) => module.default),
	'calendar-plus': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--calendar-plus" */ '@atlaskit/icon/core/calendar-plus'
		).then((module) => module.default),
	camera: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--camera" */ '@atlaskit/icon/core/camera'
		).then((module) => module.default),
	capture: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--capture" */ '@atlaskit/icon/core/capture'
		).then((module) => module.default),
	card: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--card" */ '@atlaskit/icon/core/card'
		).then((module) => module.default),
	cash: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--cash" */ '@atlaskit/icon/core/cash'
		).then((module) => module.default),
	changes: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--changes" */ '@atlaskit/icon/core/changes'
		).then((module) => module.default),
	'chart-bar': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--chart-bar" */ '@atlaskit/icon/core/chart-bar'
		).then((module) => module.default),
	'chart-bubble': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--chart-bubble" */ '@atlaskit/icon/core/chart-bubble'
		).then((module) => module.default),
	'chart-matrix': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--chart-matrix" */ '@atlaskit/icon/core/chart-matrix'
		).then((module) => module.default),
	'chart-pie': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--chart-pie" */ '@atlaskit/icon/core/chart-pie'
		).then((module) => module.default),
	'chart-trend': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--chart-trend" */ '@atlaskit/icon/core/chart-trend'
		).then((module) => module.default),
	'chart-trend-down': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--chart-trend-down" */ '@atlaskit/icon/core/chart-trend-down'
		).then((module) => module.default),
	'chart-trend-up': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--chart-trend-up" */ '@atlaskit/icon/core/chart-trend-up'
		).then((module) => module.default),
	'chat-widget': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--chat-widget" */ '@atlaskit/icon/core/chat-widget'
		).then((module) => module.default),
	'check-circle': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--check-circle" */ '@atlaskit/icon/core/check-circle'
		).then((module) => module.default),
	'check-circle-unchecked': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--check-circle-unchecked" */ '@atlaskit/icon/core/check-circle-unchecked'
		).then((module) => module.default),
	'check-mark': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--check-mark" */ '@atlaskit/icon/core/check-mark'
		).then((module) => module.default),
	'checkbox-checked': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--checkbox-checked" */ '@atlaskit/icon/core/checkbox-checked'
		).then((module) => module.default),
	'checkbox-indeterminate': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--checkbox-indeterminate" */ '@atlaskit/icon/core/checkbox-indeterminate'
		).then((module) => module.default),
	'checkbox-unchecked': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--checkbox-unchecked" */ '@atlaskit/icon/core/checkbox-unchecked'
		).then((module) => module.default),
	'chevron-double-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--chevron-double-left" */ '@atlaskit/icon/core/chevron-double-left'
		).then((module) => module.default),
	'chevron-double-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--chevron-double-right" */ '@atlaskit/icon/core/chevron-double-right'
		).then((module) => module.default),
	'chevron-down': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--chevron-down" */ '@atlaskit/icon/core/chevron-down'
		).then((module) => module.default),
	'chevron-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--chevron-left" */ '@atlaskit/icon/core/chevron-left'
		).then((module) => module.default),
	'chevron-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--chevron-right" */ '@atlaskit/icon/core/chevron-right'
		).then((module) => module.default),
	'chevron-up': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--chevron-up" */ '@atlaskit/icon/core/chevron-up'
		).then((module) => module.default),
	'child-work-items': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--child-work-items" */ '@atlaskit/icon/core/child-work-items'
		).then((module) => module.default),
	clipboard: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--clipboard" */ '@atlaskit/icon/core/clipboard'
		).then((module) => module.default),
	clock: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--clock" */ '@atlaskit/icon/core/clock'
		).then((module) => module.default),
	close: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--close" */ '@atlaskit/icon/core/close'
		).then((module) => module.default),
	'cloud-arrow-up': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--cloud-arrow-up" */ '@atlaskit/icon/core/cloud-arrow-up'
		).then((module) => module.default),
	'collapse-horizontal': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--collapse-horizontal" */ '@atlaskit/icon/core/collapse-horizontal'
		).then((module) => module.default),
	'collapse-vertical': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--collapse-vertical" */ '@atlaskit/icon/core/collapse-vertical'
		).then((module) => module.default),
	comment: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--comment" */ '@atlaskit/icon/core/comment'
		).then((module) => module.default),
	'comment-add': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--comment-add" */ '@atlaskit/icon/core/comment-add'
		).then((module) => module.default),
	commit: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--commit" */ '@atlaskit/icon/core/commit'
		).then((module) => module.default),
	compass: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--compass" */ '@atlaskit/icon/core/compass'
		).then((module) => module.default),
	component: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--component" */ '@atlaskit/icon/core/component'
		).then((module) => module.default),
	'content-width-narrow': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--content-width-narrow" */ '@atlaskit/icon/core/content-width-narrow'
		).then((module) => module.default),
	'content-width-wide': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--content-width-wide" */ '@atlaskit/icon/core/content-width-wide'
		).then((module) => module.default),
	'content-wrap-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--content-wrap-left" */ '@atlaskit/icon/core/content-wrap-left'
		).then((module) => module.default),
	'content-wrap-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--content-wrap-right" */ '@atlaskit/icon/core/content-wrap-right'
		).then((module) => module.default),
	copy: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--copy" */ '@atlaskit/icon/core/copy'
		).then((module) => module.default),
	'credit-card': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--credit-card" */ '@atlaskit/icon/core/credit-card'
		).then((module) => module.default),
	cross: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--cross" */ '@atlaskit/icon/core/cross'
		).then((module) => module.default),
	'cross-circle': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--cross-circle" */ '@atlaskit/icon/core/cross-circle'
		).then((module) => module.default),
	'curly-brackets': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--curly-brackets" */ '@atlaskit/icon/core/curly-brackets'
		).then((module) => module.default),
	customize: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--customize" */ '@atlaskit/icon/core/customize'
		).then((module) => module.default),
	dashboard: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--dashboard" */ '@atlaskit/icon/core/dashboard'
		).then((module) => module.default),
	'data-flow': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--data-flow" */ '@atlaskit/icon/core/data-flow'
		).then((module) => module.default),
	'data-number': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--data-number" */ '@atlaskit/icon/core/data-number'
		).then((module) => module.default),
	'data-string': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--data-string" */ '@atlaskit/icon/core/data-string'
		).then((module) => module.default),
	database: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--database" */ '@atlaskit/icon/core/database'
		).then((module) => module.default),
	decision: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--decision" */ '@atlaskit/icon/core/decision'
		).then((module) => module.default),
	defect: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--defect" */ '@atlaskit/icon/core/defect'
		).then((module) => module.default),
	delete: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--delete" */ '@atlaskit/icon/core/delete'
		).then((module) => module.default),
	department: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--department" */ '@atlaskit/icon/core/department'
		).then((module) => module.default),
	'device-mobile': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--device-mobile" */ '@atlaskit/icon/core/device-mobile'
		).then((module) => module.default),
	devices: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--devices" */ '@atlaskit/icon/core/devices'
		).then((module) => module.default),
	discovery: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--discovery" */ '@atlaskit/icon/core/discovery'
		).then((module) => module.default),
	'dot-square': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--dot-square" */ '@atlaskit/icon/core/dot-square'
		).then((module) => module.default),
	download: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--download" */ '@atlaskit/icon/core/download'
		).then((module) => module.default),
	'drag-handle-horizontal': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--drag-handle-horizontal" */ '@atlaskit/icon/core/drag-handle-horizontal'
		).then((module) => module.default),
	'drag-handle-vertical': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--drag-handle-vertical" */ '@atlaskit/icon/core/drag-handle-vertical'
		).then((module) => module.default),
	edit: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--edit" */ '@atlaskit/icon/core/edit'
		).then((module) => module.default),
	'edit-bulk': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--edit-bulk" */ '@atlaskit/icon/core/edit-bulk'
		).then((module) => module.default),
	email: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--email" */ '@atlaskit/icon/core/email'
		).then((module) => module.default),
	emoji: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--emoji" */ '@atlaskit/icon/core/emoji'
		).then((module) => module.default),
	'emoji-add': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--emoji-add" */ '@atlaskit/icon/core/emoji-add'
		).then((module) => module.default),
	'emoji-casual': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--emoji-casual" */ '@atlaskit/icon/core/emoji-casual'
		).then((module) => module.default),
	'emoji-neutral': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--emoji-neutral" */ '@atlaskit/icon/core/emoji-neutral'
		).then((module) => module.default),
	'emoji-remove': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--emoji-remove" */ '@atlaskit/icon/core/emoji-remove'
		).then((module) => module.default),
	epic: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--epic" */ '@atlaskit/icon/core/epic'
		).then((module) => module.default),
	error: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--error" */ '@atlaskit/icon/core/error'
		).then((module) => module.default),
	'exclamation-square': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--exclamation-square" */ '@atlaskit/icon/core/exclamation-square'
		).then((module) => module.default),
	'expand-horizontal': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--expand-horizontal" */ '@atlaskit/icon/core/expand-horizontal'
		).then((module) => module.default),
	'expand-vertical': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--expand-vertical" */ '@atlaskit/icon/core/expand-vertical'
		).then((module) => module.default),
	'eye-open': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--eye-open" */ '@atlaskit/icon/core/eye-open'
		).then((module) => module.default),
	'eye-open-filled': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--eye-open-filled" */ '@atlaskit/icon/core/eye-open-filled'
		).then((module) => module.default),
	'eye-open-strikethrough': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--eye-open-strikethrough" */ '@atlaskit/icon/core/eye-open-strikethrough'
		).then((module) => module.default),
	feed: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--feed" */ '@atlaskit/icon/core/feed'
		).then((module) => module.default),
	feedback: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--feedback" */ '@atlaskit/icon/core/feedback'
		).then((module) => module.default),
	field: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--field" */ '@atlaskit/icon/core/field'
		).then((module) => module.default),
	'field-alert': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--field-alert" */ '@atlaskit/icon/core/field-alert'
		).then((module) => module.default),
	'field-checkbox-group': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--field-checkbox-group" */ '@atlaskit/icon/core/field-checkbox-group'
		).then((module) => module.default),
	'field-dropdown': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--field-dropdown" */ '@atlaskit/icon/core/field-dropdown'
		).then((module) => module.default),
	'field-radio-group': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--field-radio-group" */ '@atlaskit/icon/core/field-radio-group'
		).then((module) => module.default),
	figma: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--figma" */ '@atlaskit/icon/core/figma'
		).then((module) => module.default),
	'figma-community': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--figma-community" */ '@atlaskit/icon/core/figma-community'
		).then((module) => module.default),
	'figma-component': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--figma-component" */ '@atlaskit/icon/core/figma-component'
		).then((module) => module.default),
	'figma-component-instance': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--figma-component-instance" */ '@atlaskit/icon/core/figma-component-instance'
		).then((module) => module.default),
	'figma-component-instance-swap': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--figma-component-instance-swap" */ '@atlaskit/icon/core/figma-component-instance-swap'
		).then((module) => module.default),
	'figma-slot': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--figma-slot" */ '@atlaskit/icon/core/figma-slot'
		).then((module) => module.default),
	file: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--file" */ '@atlaskit/icon/core/file'
		).then((module) => module.default),
	files: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--files" */ '@atlaskit/icon/core/files'
		).then((module) => module.default),
	filter: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--filter" */ '@atlaskit/icon/core/filter'
		).then((module) => module.default),
	flag: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--flag" */ '@atlaskit/icon/core/flag'
		).then((module) => module.default),
	'flag-filled': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--flag-filled" */ '@atlaskit/icon/core/flag-filled'
		).then((module) => module.default),
	flask: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--flask" */ '@atlaskit/icon/core/flask'
		).then((module) => module.default),
	'focus-area': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--focus-area" */ '@atlaskit/icon/core/focus-area'
		).then((module) => module.default),
	'folder-closed': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--folder-closed" */ '@atlaskit/icon/core/folder-closed'
		).then((module) => module.default),
	'folder-open': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--folder-open" */ '@atlaskit/icon/core/folder-open'
		).then((module) => module.default),
	form: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--form" */ '@atlaskit/icon/core/form'
		).then((module) => module.default),
	'fullscreen-enter': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--fullscreen-enter" */ '@atlaskit/icon/core/fullscreen-enter'
		).then((module) => module.default),
	'fullscreen-exit': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--fullscreen-exit" */ '@atlaskit/icon/core/fullscreen-exit'
		).then((module) => module.default),
	glasses: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--glasses" */ '@atlaskit/icon/core/glasses'
		).then((module) => module.default),
	globe: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--globe" */ '@atlaskit/icon/core/globe'
		).then((module) => module.default),
	goal: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--goal" */ '@atlaskit/icon/core/goal'
		).then((module) => module.default),
	grid: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--grid" */ '@atlaskit/icon/core/grid'
		).then((module) => module.default),
	'grow-diagonal': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--grow-diagonal" */ '@atlaskit/icon/core/grow-diagonal'
		).then((module) => module.default),
	'grow-horizontal': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--grow-horizontal" */ '@atlaskit/icon/core/grow-horizontal'
		).then((module) => module.default),
	'grow-vertical': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--grow-vertical" */ '@atlaskit/icon/core/grow-vertical'
		).then((module) => module.default),
	hashtag: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--hashtag" */ '@atlaskit/icon/core/hashtag'
		).then((module) => module.default),
	headphones: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--headphones" */ '@atlaskit/icon/core/headphones'
		).then((module) => module.default),
	heart: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--heart" */ '@atlaskit/icon/core/heart'
		).then((module) => module.default),
	highlight: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--highlight" */ '@atlaskit/icon/core/highlight'
		).then((module) => module.default),
	home: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--home" */ '@atlaskit/icon/core/home'
		).then((module) => module.default),
	image: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--image" */ '@atlaskit/icon/core/image'
		).then((module) => module.default),
	'image-fullscreen': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--image-fullscreen" */ '@atlaskit/icon/core/image-fullscreen'
		).then((module) => module.default),
	'image-inline': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--image-inline" */ '@atlaskit/icon/core/image-inline'
		).then((module) => module.default),
	'image-scaled': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--image-scaled" */ '@atlaskit/icon/core/image-scaled'
		).then((module) => module.default),
	inbox: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--inbox" */ '@atlaskit/icon/core/inbox'
		).then((module) => module.default),
	incident: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--incident" */ '@atlaskit/icon/core/incident'
		).then((module) => module.default),
	information: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--information" */ '@atlaskit/icon/core/information'
		).then((module) => module.default),
	'information-circle': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--information-circle" */ '@atlaskit/icon/core/information-circle'
		).then((module) => module.default),
	'key-result': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--key-result" */ '@atlaskit/icon/core/key-result'
		).then((module) => module.default),
	'layout-one-column': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--layout-one-column" */ '@atlaskit/icon/core/layout-one-column'
		).then((module) => module.default),
	'layout-three-columns': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--layout-three-columns" */ '@atlaskit/icon/core/layout-three-columns'
		).then((module) => module.default),
	'layout-three-columns-sidebars': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--layout-three-columns-sidebars" */ '@atlaskit/icon/core/layout-three-columns-sidebars'
		).then((module) => module.default),
	'layout-two-columns': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--layout-two-columns" */ '@atlaskit/icon/core/layout-two-columns'
		).then((module) => module.default),
	'layout-two-columns-sidebar-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--layout-two-columns-sidebar-left" */ '@atlaskit/icon/core/layout-two-columns-sidebar-left'
		).then((module) => module.default),
	'layout-two-columns-sidebar-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--layout-two-columns-sidebar-right" */ '@atlaskit/icon/core/layout-two-columns-sidebar-right'
		).then((module) => module.default),
	library: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--library" */ '@atlaskit/icon/core/library'
		).then((module) => module.default),
	lightbulb: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--lightbulb" */ '@atlaskit/icon/core/lightbulb'
		).then((module) => module.default),
	link: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--link" */ '@atlaskit/icon/core/link'
		).then((module) => module.default),
	'link-broken': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--link-broken" */ '@atlaskit/icon/core/link-broken'
		).then((module) => module.default),
	'link-external': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--link-external" */ '@atlaskit/icon/core/link-external'
		).then((module) => module.default),
	'list-bulleted': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--list-bulleted" */ '@atlaskit/icon/core/list-bulleted'
		).then((module) => module.default),
	'list-checklist': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--list-checklist" */ '@atlaskit/icon/core/list-checklist'
		).then((module) => module.default),
	'list-numbered': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--list-numbered" */ '@atlaskit/icon/core/list-numbered'
		).then((module) => module.default),
	'lobby-bell': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--lobby-bell" */ '@atlaskit/icon/core/lobby-bell'
		).then((module) => module.default),
	location: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--location" */ '@atlaskit/icon/core/location'
		).then((module) => module.default),
	'lock-locked': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--lock-locked" */ '@atlaskit/icon/core/lock-locked'
		).then((module) => module.default),
	'lock-unlocked': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--lock-unlocked" */ '@atlaskit/icon/core/lock-unlocked'
		).then((module) => module.default),
	'log-in': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--log-in" */ '@atlaskit/icon/core/log-in'
		).then((module) => module.default),
	'log-out': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--log-out" */ '@atlaskit/icon/core/log-out'
		).then((module) => module.default),
	'magic-wand': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--magic-wand" */ '@atlaskit/icon/core/magic-wand'
		).then((module) => module.default),
	markdown: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--markdown" */ '@atlaskit/icon/core/markdown'
		).then((module) => module.default),
	marketplace: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--marketplace" */ '@atlaskit/icon/core/marketplace'
		).then((module) => module.default),
	maximize: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--maximize" */ '@atlaskit/icon/core/maximize'
		).then((module) => module.default),
	megaphone: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--megaphone" */ '@atlaskit/icon/core/megaphone'
		).then((module) => module.default),
	mention: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--mention" */ '@atlaskit/icon/core/mention'
		).then((module) => module.default),
	menu: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--menu" */ '@atlaskit/icon/core/menu'
		).then((module) => module.default),
	'merge-failure': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--merge-failure" */ '@atlaskit/icon/core/merge-failure'
		).then((module) => module.default),
	'merge-success': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--merge-success" */ '@atlaskit/icon/core/merge-success'
		).then((module) => module.default),
	microphone: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--microphone" */ '@atlaskit/icon/core/microphone'
		).then((module) => module.default),
	minimize: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--minimize" */ '@atlaskit/icon/core/minimize'
		).then((module) => module.default),
	minus: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--minus" */ '@atlaskit/icon/core/minus'
		).then((module) => module.default),
	'minus-square': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--minus-square" */ '@atlaskit/icon/core/minus-square'
		).then((module) => module.default),
	node: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--node" */ '@atlaskit/icon/core/node'
		).then((module) => module.default),
	note: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--note" */ '@atlaskit/icon/core/note'
		).then((module) => module.default),
	notification: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--notification" */ '@atlaskit/icon/core/notification'
		).then((module) => module.default),
	'notification-muted': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--notification-muted" */ '@atlaskit/icon/core/notification-muted'
		).then((module) => module.default),
	objective: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--objective" */ '@atlaskit/icon/core/objective'
		).then((module) => module.default),
	'office-building': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--office-building" */ '@atlaskit/icon/core/office-building'
		).then((module) => module.default),
	'on-call': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--on-call" */ '@atlaskit/icon/core/on-call'
		).then((module) => module.default),
	operations: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--operations" */ '@atlaskit/icon/core/operations'
		).then((module) => module.default),
	page: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--page" */ '@atlaskit/icon/core/page'
		).then((module) => module.default),
	pages: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--pages" */ '@atlaskit/icon/core/pages'
		).then((module) => module.default),
	'paint-bucket': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--paint-bucket" */ '@atlaskit/icon/core/paint-bucket'
		).then((module) => module.default),
	'paint-palette': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--paint-palette" */ '@atlaskit/icon/core/paint-palette'
		).then((module) => module.default),
	'panel-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--panel-left" */ '@atlaskit/icon/core/panel-left'
		).then((module) => module.default),
	'panel-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--panel-right" */ '@atlaskit/icon/core/panel-right'
		).then((module) => module.default),
	pen: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--pen" */ '@atlaskit/icon/core/pen'
		).then((module) => module.default),
	'people-group': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--people-group" */ '@atlaskit/icon/core/people-group'
		).then((module) => module.default),
	person: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--person" */ '@atlaskit/icon/core/person'
		).then((module) => module.default),
	'person-add': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--person-add" */ '@atlaskit/icon/core/person-add'
		).then((module) => module.default),
	'person-added': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--person-added" */ '@atlaskit/icon/core/person-added'
		).then((module) => module.default),
	'person-avatar': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--person-avatar" */ '@atlaskit/icon/core/person-avatar'
		).then((module) => module.default),
	'person-offboard': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--person-offboard" */ '@atlaskit/icon/core/person-offboard'
		).then((module) => module.default),
	'person-remove': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--person-remove" */ '@atlaskit/icon/core/person-remove'
		).then((module) => module.default),
	'person-warning': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--person-warning" */ '@atlaskit/icon/core/person-warning'
		).then((module) => module.default),
	phone: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--phone" */ '@atlaskit/icon/core/phone'
		).then((module) => module.default),
	pin: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--pin" */ '@atlaskit/icon/core/pin'
		).then((module) => module.default),
	'pin-filled': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--pin-filled" */ '@atlaskit/icon/core/pin-filled'
		).then((module) => module.default),
	'plus-square': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--plus-square" */ '@atlaskit/icon/core/plus-square'
		).then((module) => module.default),
	'power-plug': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--power-plug" */ '@atlaskit/icon/core/power-plug'
		).then((module) => module.default),
	premium: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--premium" */ '@atlaskit/icon/core/premium'
		).then((module) => module.default),
	'presenter-mode': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--presenter-mode" */ '@atlaskit/icon/core/presenter-mode'
		).then((module) => module.default),
	printer: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--printer" */ '@atlaskit/icon/core/printer'
		).then((module) => module.default),
	'priority-blocker': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--priority-blocker" */ '@atlaskit/icon/core/priority-blocker'
		).then((module) => module.default),
	'priority-critical': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--priority-critical" */ '@atlaskit/icon/core/priority-critical'
		).then((module) => module.default),
	'priority-high': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--priority-high" */ '@atlaskit/icon/core/priority-high'
		).then((module) => module.default),
	'priority-highest': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--priority-highest" */ '@atlaskit/icon/core/priority-highest'
		).then((module) => module.default),
	'priority-low': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--priority-low" */ '@atlaskit/icon/core/priority-low'
		).then((module) => module.default),
	'priority-lowest': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--priority-lowest" */ '@atlaskit/icon/core/priority-lowest'
		).then((module) => module.default),
	'priority-major': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--priority-major" */ '@atlaskit/icon/core/priority-major'
		).then((module) => module.default),
	'priority-medium': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--priority-medium" */ '@atlaskit/icon/core/priority-medium'
		).then((module) => module.default),
	'priority-minor': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--priority-minor" */ '@atlaskit/icon/core/priority-minor'
		).then((module) => module.default),
	'priority-trivial': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--priority-trivial" */ '@atlaskit/icon/core/priority-trivial'
		).then((module) => module.default),
	problem: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--problem" */ '@atlaskit/icon/core/problem'
		).then((module) => module.default),
	project: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--project" */ '@atlaskit/icon/core/project'
		).then((module) => module.default),
	'project-status': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--project-status" */ '@atlaskit/icon/core/project-status'
		).then((module) => module.default),
	'projection-screen': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--projection-screen" */ '@atlaskit/icon/core/projection-screen'
		).then((module) => module.default),
	'pull-request': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--pull-request" */ '@atlaskit/icon/core/pull-request'
		).then((module) => module.default),
	pulse: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--pulse" */ '@atlaskit/icon/core/pulse'
		).then((module) => module.default),
	'question-circle': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--question-circle" */ '@atlaskit/icon/core/question-circle'
		).then((module) => module.default),
	'quotation-block': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--quotation-block" */ '@atlaskit/icon/core/quotation-block'
		).then((module) => module.default),
	'quotation-mark': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--quotation-mark" */ '@atlaskit/icon/core/quotation-mark'
		).then((module) => module.default),
	'radio-checked': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--radio-checked" */ '@atlaskit/icon/core/radio-checked'
		).then((module) => module.default),
	'radio-unchecked': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--radio-unchecked" */ '@atlaskit/icon/core/radio-unchecked'
		).then((module) => module.default),
	redo: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--redo" */ '@atlaskit/icon/core/redo'
		).then((module) => module.default),
	refresh: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--refresh" */ '@atlaskit/icon/core/refresh'
		).then((module) => module.default),
	release: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--release" */ '@atlaskit/icon/core/release'
		).then((module) => module.default),
	retry: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--retry" */ '@atlaskit/icon/core/retry'
		).then((module) => module.default),
	roadmap: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--roadmap" */ '@atlaskit/icon/core/roadmap'
		).then((module) => module.default),
	'rovo-chat': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--rovo-chat" */ '@atlaskit/icon/core/rovo-chat'
		).then((module) => module.default),
	scales: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--scales" */ '@atlaskit/icon/core/scales'
		).then((module) => module.default),
	scorecard: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--scorecard" */ '@atlaskit/icon/core/scorecard'
		).then((module) => module.default),
	screen: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--screen" */ '@atlaskit/icon/core/screen'
		).then((module) => module.default),
	'screen-plus': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--screen-plus" */ '@atlaskit/icon/core/screen-plus'
		).then((module) => module.default),
	search: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--search" */ '@atlaskit/icon/core/search'
		).then((module) => module.default),
	send: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--send" */ '@atlaskit/icon/core/send'
		).then((module) => module.default),
	settings: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--settings" */ '@atlaskit/icon/core/settings'
		).then((module) => module.default),
	shapes: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--shapes" */ '@atlaskit/icon/core/shapes'
		).then((module) => module.default),
	share: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--share" */ '@atlaskit/icon/core/share'
		).then((module) => module.default),
	shield: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--shield" */ '@atlaskit/icon/core/shield'
		).then((module) => module.default),
	'shield-strikethrough': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--shield-strikethrough" */ '@atlaskit/icon/core/shield-strikethrough'
		).then((module) => module.default),
	shortcut: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--shortcut" */ '@atlaskit/icon/core/shortcut'
		).then((module) => module.default),
	'show-more-horizontal': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--show-more-horizontal" */ '@atlaskit/icon/core/show-more-horizontal'
		).then((module) => module.default),
	'show-more-vertical': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--show-more-vertical" */ '@atlaskit/icon/core/show-more-vertical'
		).then((module) => module.default),
	'shrink-diagonal': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--shrink-diagonal" */ '@atlaskit/icon/core/shrink-diagonal'
		).then((module) => module.default),
	'shrink-horizontal': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--shrink-horizontal" */ '@atlaskit/icon/core/shrink-horizontal'
		).then((module) => module.default),
	'shrink-vertical': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--shrink-vertical" */ '@atlaskit/icon/core/shrink-vertical'
		).then((module) => module.default),
	'sidebar-collapse': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--sidebar-collapse" */ '@atlaskit/icon/core/sidebar-collapse'
		).then((module) => module.default),
	'sidebar-expand': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--sidebar-expand" */ '@atlaskit/icon/core/sidebar-expand'
		).then((module) => module.default),
	'smart-link': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--smart-link" */ '@atlaskit/icon/core/smart-link'
		).then((module) => module.default),
	'smart-link-card': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--smart-link-card" */ '@atlaskit/icon/core/smart-link-card'
		).then((module) => module.default),
	'smart-link-embed': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--smart-link-embed" */ '@atlaskit/icon/core/smart-link-embed'
		).then((module) => module.default),
	'smart-link-inline': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--smart-link-inline" */ '@atlaskit/icon/core/smart-link-inline'
		).then((module) => module.default),
	'smart-link-list': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--smart-link-list" */ '@atlaskit/icon/core/smart-link-list'
		).then((module) => module.default),
	snippet: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--snippet" */ '@atlaskit/icon/core/snippet'
		).then((module) => module.default),
	'sort-ascending': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--sort-ascending" */ '@atlaskit/icon/core/sort-ascending'
		).then((module) => module.default),
	'sort-descending': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--sort-descending" */ '@atlaskit/icon/core/sort-descending'
		).then((module) => module.default),
	spreadsheet: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--spreadsheet" */ '@atlaskit/icon/core/spreadsheet'
		).then((module) => module.default),
	sprint: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--sprint" */ '@atlaskit/icon/core/sprint'
		).then((module) => module.default),
	'star-starred': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--star-starred" */ '@atlaskit/icon/core/star-starred'
		).then((module) => module.default),
	'star-unstarred': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--star-unstarred" */ '@atlaskit/icon/core/star-unstarred'
		).then((module) => module.default),
	'status-discovery': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--status-discovery" */ '@atlaskit/icon/core/status-discovery'
		).then((module) => module.default),
	'status-error': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--status-error" */ '@atlaskit/icon/core/status-error'
		).then((module) => module.default),
	'status-information': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--status-information" */ '@atlaskit/icon/core/status-information'
		).then((module) => module.default),
	'status-success': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--status-success" */ '@atlaskit/icon/core/status-success'
		).then((module) => module.default),
	'status-verified': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--status-verified" */ '@atlaskit/icon/core/status-verified'
		).then((module) => module.default),
	'status-warning': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--status-warning" */ '@atlaskit/icon/core/status-warning'
		).then((module) => module.default),
	stopwatch: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--stopwatch" */ '@atlaskit/icon/core/stopwatch'
		).then((module) => module.default),
	story: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--story" */ '@atlaskit/icon/core/story'
		).then((module) => module.default),
	'stroke-weight-extra-large': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--stroke-weight-extra-large" */ '@atlaskit/icon/core/stroke-weight-extra-large'
		).then((module) => module.default),
	'stroke-weight-large': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--stroke-weight-large" */ '@atlaskit/icon/core/stroke-weight-large'
		).then((module) => module.default),
	'stroke-weight-medium': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--stroke-weight-medium" */ '@atlaskit/icon/core/stroke-weight-medium'
		).then((module) => module.default),
	'stroke-weight-small': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--stroke-weight-small" */ '@atlaskit/icon/core/stroke-weight-small'
		).then((module) => module.default),
	subtasks: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--subtasks" */ '@atlaskit/icon/core/subtasks'
		).then((module) => module.default),
	success: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--success" */ '@atlaskit/icon/core/success'
		).then((module) => module.default),
	support: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--support" */ '@atlaskit/icon/core/support'
		).then((module) => module.default),
	table: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--table" */ '@atlaskit/icon/core/table'
		).then((module) => module.default),
	'table-cell-clear': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--table-cell-clear" */ '@atlaskit/icon/core/table-cell-clear'
		).then((module) => module.default),
	'table-cell-merge': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--table-cell-merge" */ '@atlaskit/icon/core/table-cell-merge'
		).then((module) => module.default),
	'table-cell-split': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--table-cell-split" */ '@atlaskit/icon/core/table-cell-split'
		).then((module) => module.default),
	'table-column-add-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--table-column-add-left" */ '@atlaskit/icon/core/table-column-add-left'
		).then((module) => module.default),
	'table-column-add-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--table-column-add-right" */ '@atlaskit/icon/core/table-column-add-right'
		).then((module) => module.default),
	'table-column-delete': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--table-column-delete" */ '@atlaskit/icon/core/table-column-delete'
		).then((module) => module.default),
	'table-column-move-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--table-column-move-left" */ '@atlaskit/icon/core/table-column-move-left'
		).then((module) => module.default),
	'table-column-move-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--table-column-move-right" */ '@atlaskit/icon/core/table-column-move-right'
		).then((module) => module.default),
	'table-columns-distribute': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--table-columns-distribute" */ '@atlaskit/icon/core/table-columns-distribute'
		).then((module) => module.default),
	'table-row-add-above': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--table-row-add-above" */ '@atlaskit/icon/core/table-row-add-above'
		).then((module) => module.default),
	'table-row-add-below': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--table-row-add-below" */ '@atlaskit/icon/core/table-row-add-below'
		).then((module) => module.default),
	'table-row-delete': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--table-row-delete" */ '@atlaskit/icon/core/table-row-delete'
		).then((module) => module.default),
	'table-row-move-down': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--table-row-move-down" */ '@atlaskit/icon/core/table-row-move-down'
		).then((module) => module.default),
	'table-row-move-up': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--table-row-move-up" */ '@atlaskit/icon/core/table-row-move-up'
		).then((module) => module.default),
	tag: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--tag" */ '@atlaskit/icon/core/tag'
		).then((module) => module.default),
	'takeout-food': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--takeout-food" */ '@atlaskit/icon/core/takeout-food'
		).then((module) => module.default),
	target: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--target" */ '@atlaskit/icon/core/target'
		).then((module) => module.default),
	task: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--task" */ '@atlaskit/icon/core/task'
		).then((module) => module.default),
	'task-in-progress': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--task-in-progress" */ '@atlaskit/icon/core/task-in-progress'
		).then((module) => module.default),
	'task-to-do': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--task-to-do" */ '@atlaskit/icon/core/task-to-do'
		).then((module) => module.default),
	tasks: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--tasks" */ '@atlaskit/icon/core/tasks'
		).then((module) => module.default),
	teams: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--teams" */ '@atlaskit/icon/core/teams'
		).then((module) => module.default),
	text: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--text" */ '@atlaskit/icon/core/text'
		).then((module) => module.default),
	'text-bold': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--text-bold" */ '@atlaskit/icon/core/text-bold'
		).then((module) => module.default),
	'text-heading': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--text-heading" */ '@atlaskit/icon/core/text-heading'
		).then((module) => module.default),
	'text-indent-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--text-indent-left" */ '@atlaskit/icon/core/text-indent-left'
		).then((module) => module.default),
	'text-indent-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--text-indent-right" */ '@atlaskit/icon/core/text-indent-right'
		).then((module) => module.default),
	'text-italic': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--text-italic" */ '@atlaskit/icon/core/text-italic'
		).then((module) => module.default),
	'text-shorten': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--text-shorten" */ '@atlaskit/icon/core/text-shorten'
		).then((module) => module.default),
	'text-spellcheck': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--text-spellcheck" */ '@atlaskit/icon/core/text-spellcheck'
		).then((module) => module.default),
	'text-strikethrough': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--text-strikethrough" */ '@atlaskit/icon/core/text-strikethrough'
		).then((module) => module.default),
	'text-style': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--text-style" */ '@atlaskit/icon/core/text-style'
		).then((module) => module.default),
	'text-underline': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--text-underline" */ '@atlaskit/icon/core/text-underline'
		).then((module) => module.default),
	'text-wrap': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--text-wrap" */ '@atlaskit/icon/core/text-wrap'
		).then((module) => module.default),
	theme: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--theme" */ '@atlaskit/icon/core/theme'
		).then((module) => module.default),
	'thumbs-down': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--thumbs-down" */ '@atlaskit/icon/core/thumbs-down'
		).then((module) => module.default),
	'thumbs-up': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--thumbs-up" */ '@atlaskit/icon/core/thumbs-up'
		).then((module) => module.default),
	timeline: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--timeline" */ '@atlaskit/icon/core/timeline'
		).then((module) => module.default),
	tools: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--tools" */ '@atlaskit/icon/core/tools'
		).then((module) => module.default),
	transition: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--transition" */ '@atlaskit/icon/core/transition'
		).then((module) => module.default),
	translate: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--translate" */ '@atlaskit/icon/core/translate'
		).then((module) => module.default),
	tree: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--tree" */ '@atlaskit/icon/core/tree'
		).then((module) => module.default),
	undo: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--undo" */ '@atlaskit/icon/core/undo'
		).then((module) => module.default),
	upload: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--upload" */ '@atlaskit/icon/core/upload'
		).then((module) => module.default),
	'vehicle-car': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--vehicle-car" */ '@atlaskit/icon/core/vehicle-car'
		).then((module) => module.default),
	video: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--video" */ '@atlaskit/icon/core/video'
		).then((module) => module.default),
	'video-next': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--video-next" */ '@atlaskit/icon/core/video-next'
		).then((module) => module.default),
	'video-next-overlay': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--video-next-overlay" */ '@atlaskit/icon/core/video-next-overlay'
		).then((module) => module.default),
	'video-pause': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--video-pause" */ '@atlaskit/icon/core/video-pause'
		).then((module) => module.default),
	'video-pause-overlay': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--video-pause-overlay" */ '@atlaskit/icon/core/video-pause-overlay'
		).then((module) => module.default),
	'video-play': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--video-play" */ '@atlaskit/icon/core/video-play'
		).then((module) => module.default),
	'video-play-overlay': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--video-play-overlay" */ '@atlaskit/icon/core/video-play-overlay'
		).then((module) => module.default),
	'video-previous': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--video-previous" */ '@atlaskit/icon/core/video-previous'
		).then((module) => module.default),
	'video-previous-overlay': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--video-previous-overlay" */ '@atlaskit/icon/core/video-previous-overlay'
		).then((module) => module.default),
	'video-skip-backward-fifteen': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--video-skip-backward-fifteen" */ '@atlaskit/icon/core/video-skip-backward-fifteen'
		).then((module) => module.default),
	'video-skip-backward-ten': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--video-skip-backward-ten" */ '@atlaskit/icon/core/video-skip-backward-ten'
		).then((module) => module.default),
	'video-skip-forward-fifteen': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--video-skip-forward-fifteen" */ '@atlaskit/icon/core/video-skip-forward-fifteen'
		).then((module) => module.default),
	'video-skip-forward-ten': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--video-skip-forward-ten" */ '@atlaskit/icon/core/video-skip-forward-ten'
		).then((module) => module.default),
	'video-stop': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--video-stop" */ '@atlaskit/icon/core/video-stop'
		).then((module) => module.default),
	'video-stop-overlay': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--video-stop-overlay" */ '@atlaskit/icon/core/video-stop-overlay'
		).then((module) => module.default),
	'volume-high': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--volume-high" */ '@atlaskit/icon/core/volume-high'
		).then((module) => module.default),
	'volume-low': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--volume-low" */ '@atlaskit/icon/core/volume-low'
		).then((module) => module.default),
	'volume-muted': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--volume-muted" */ '@atlaskit/icon/core/volume-muted'
		).then((module) => module.default),
	warning: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--warning" */ '@atlaskit/icon/core/warning'
		).then((module) => module.default),
	whiteboard: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--whiteboard" */ '@atlaskit/icon/core/whiteboard'
		).then((module) => module.default),
	'work-item': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--work-item" */ '@atlaskit/icon/core/work-item'
		).then((module) => module.default),
	'work-items': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--work-items" */ '@atlaskit/icon/core/work-items'
		).then((module) => module.default),
	'zoom-in': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--zoom-in" */ '@atlaskit/icon/core/zoom-in'
		).then((module) => module.default),
	'zoom-out': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-core--zoom-out" */ '@atlaskit/icon/core/zoom-out'
		).then((module) => module.default),
};

export function getIconLoader(name: string): CoreIconImporter | null {
	return Object.prototype.hasOwnProperty.call(iconLoaders, name)
		? iconLoaders[name as CoreIconName]
		: null;
}
