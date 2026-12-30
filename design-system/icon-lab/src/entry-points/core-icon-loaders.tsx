/**
 * THIS FILE WAS CREATED VIA CODEGEN DO NOT MODIFY {@see http://go/af-codegen}
 *
 * To change the format of this file, modify `createIconLoaders` in icon-build-process/src/create-icon-loaders.tsx.
 *
 * @codegen <<SignedSource::ade50d91114bb8fc7dde7e5a3a20ef9b>>
 * @codegenCommand yarn build:icon-glyphs
 */
/* eslint-disable import/no-extraneous-dependencies -- Imports this package's own per-icon entry points by name, as the generated glyphs do, so the paths resolve from both src and the published build. */
import type { ComponentType } from 'react';

import type { NewCoreIconProps } from '@atlaskit/icon/types';

export type LabIconImporter = () => Promise<ComponentType<NewCoreIconProps>>;

export type LabIconName =
	| 'ai-agent-add'
	| 'ai-bot'
	| 'ai-compute'
	| 'ai-cursor'
	| 'ai-filter'
	| 'ai-generative-audio-briefing'
	| 'ai-generative-chapters'
	| 'ai-generative-cleanup'
	| 'ai-generative-fix'
	| 'ai-generative-remix'
	| 'ai-generative-remove'
	| 'ai-generative-remove-silence'
	| 'ai-generative-slides'
	| 'ai-generative-text'
	| 'ai-generative-text-title'
	| 'ai-model'
	| 'ai-search'
	| 'ai-selection-tool'
	| 'align-content-bottom'
	| 'align-content-center-horizontal'
	| 'align-content-center-vertical'
	| 'align-content-left'
	| 'align-content-right'
	| 'align-content-top'
	| 'align-position-bottom'
	| 'align-position-center-vertical'
	| 'align-position-top'
	| 'approval-start'
	| 'arrow-curved-down-left'
	| 'arrow-curved-down-right'
	| 'arrow-curved-left-down'
	| 'arrow-curved-left-up'
	| 'arrow-curved-right-down'
	| 'arrow-curved-right-up'
	| 'arrow-curved-up-left'
	| 'arrow-curved-up-right'
	| 'arrow-end'
	| 'arrow-start'
	| 'arrow-up-circle'
	| 'arrows-diagonal-up-right-down-left'
	| 'ask'
	| 'assets-data-manager'
	| 'assets-graph'
	| 'assets-object'
	| 'assets-object-type'
	| 'assets-schema'
	| 'atlassian'
	| 'atom'
	| 'audio-waveform'
	| 'beach-umbrella'
	| 'bed'
	| 'bird'
	| 'blast-radius'
	| 'block-quote'
	| 'block-synced'
	| 'bluetooth'
	| 'blur'
	| 'book-open'
	| 'boolean'
	| 'browser-extension'
	| 'calculate'
	| 'calendar-unavailable'
	| 'capability'
	| 'carousel'
	| 'cart'
	| 'certificate'
	| 'chart-area'
	| 'chart-bar-line'
	| 'chart-box-plot'
	| 'chart-bullet'
	| 'chart-extrapolate'
	| 'chart-funnel'
	| 'chart-scatter-plot'
	| 'clock-alarm'
	| 'cloud'
	| 'cloud-fortified'
	| 'cloud-offline'
	| 'cloud-saved'
	| 'coins'
	| 'colour-none'
	| 'compare'
	| 'compass-hinged'
	| 'continue-when'
	| 'conversation'
	| 'corner-radius-rounded'
	| 'corner-radius-squared'
	| 'cross-octagon'
	| 'cursor'
	| 'cursor-strikethrough'
	| 'curve-ease-in'
	| 'curve-ease-out'
	| 'curve-linear'
	| 'dash-double'
	| 'data-app'
	| 'data-bucket'
	| 'data-formula'
	| 'data-function'
	| 'data-lake'
	| 'data-pivot'
	| 'data-transpose'
	| 'data-unpivot'
	| 'data-visualization-heatmap'
	| 'data-visualization-metric'
	| 'data-zero-fill'
	| 'database-storage'
	| 'database-storage-cache'
	| 'deployed-service'
	| 'device-health'
	| 'diagram-architecture-map'
	| 'diagram-arrowhead-aggregation-left'
	| 'diagram-arrowhead-aggregation-right'
	| 'diagram-arrowhead-aggregation-up-right'
	| 'diagram-arrowhead-association-left'
	| 'diagram-arrowhead-association-right'
	| 'diagram-arrowhead-association-up-right'
	| 'diagram-arrowhead-circle-left'
	| 'diagram-arrowhead-circle-right'
	| 'diagram-arrowhead-circle-up-right'
	| 'diagram-arrowhead-composition-left'
	| 'diagram-arrowhead-composition-right'
	| 'diagram-arrowhead-composition-up-right'
	| 'diagram-arrowhead-default-flow-left'
	| 'diagram-arrowhead-default-flow-right'
	| 'diagram-arrowhead-default-flow-up-right'
	| 'diagram-arrowhead-inheritance-left'
	| 'diagram-arrowhead-inheritance-right'
	| 'diagram-arrowhead-inheritance-up-right'
	| 'diagram-arrowhead-many-left'
	| 'diagram-arrowhead-many-right'
	| 'diagram-arrowhead-many-up-right'
	| 'diagram-arrowhead-one-left'
	| 'diagram-arrowhead-one-or-many-left'
	| 'diagram-arrowhead-one-or-many-right'
	| 'diagram-arrowhead-one-or-many-up-right'
	| 'diagram-arrowhead-one-right'
	| 'diagram-arrowhead-one-up-right'
	| 'diagram-arrowhead-only-one-left'
	| 'diagram-arrowhead-only-one-right'
	| 'diagram-arrowhead-only-one-up-right'
	| 'diagram-arrowhead-sequence-left'
	| 'diagram-arrowhead-sequence-right'
	| 'diagram-arrowhead-sequence-up-right'
	| 'diagram-arrowhead-zero-or-many-left'
	| 'diagram-arrowhead-zero-or-many-right'
	| 'diagram-arrowhead-zero-or-many-up-right'
	| 'diagram-arrowhead-zero-or-one-left'
	| 'diagram-arrowhead-zero-or-one-right'
	| 'diagram-arrowhead-zero-or-one-up-right'
	| 'diagram-object-boundary'
	| 'diagram-object-entity'
	| 'diagram-symbol-action'
	| 'diagram-symbol-activation'
	| 'diagram-symbol-actor'
	| 'diagram-symbol-ad-hoc'
	| 'diagram-symbol-alternate-process'
	| 'diagram-symbol-arrow-left'
	| 'diagram-symbol-arrow-left-filled'
	| 'diagram-symbol-arrow-right'
	| 'diagram-symbol-arrow-right-filled'
	| 'diagram-symbol-assembly'
	| 'diagram-symbol-browser'
	| 'diagram-symbol-class'
	| 'diagram-symbol-cloud'
	| 'diagram-symbol-collaboration'
	| 'diagram-symbol-collate'
	| 'diagram-symbol-comment-left'
	| 'diagram-symbol-comment-right'
	| 'diagram-symbol-complex'
	| 'diagram-symbol-component'
	| 'diagram-symbol-component-box'
	| 'diagram-symbol-compute'
	| 'diagram-symbol-connector-off-page'
	| 'diagram-symbol-connector-on-page'
	| 'diagram-symbol-container'
	| 'diagram-symbol-database'
	| 'diagram-symbol-database-source'
	| 'diagram-symbol-decision'
	| 'diagram-symbol-delay'
	| 'diagram-symbol-display'
	| 'diagram-symbol-document'
	| 'diagram-symbol-documents'
	| 'diagram-symbol-end'
	| 'diagram-symbol-error'
	| 'diagram-symbol-error-filled'
	| 'diagram-symbol-event-based'
	| 'diagram-symbol-event-based-filled'
	| 'diagram-symbol-exclusive'
	| 'diagram-symbol-exclusive-filled'
	| 'diagram-symbol-file'
	| 'diagram-symbol-fork-horizontal'
	| 'diagram-symbol-fork-vertical'
	| 'diagram-symbol-frame'
	| 'diagram-symbol-frontend'
	| 'diagram-symbol-hard-disk'
	| 'diagram-symbol-history'
	| 'diagram-symbol-input-output'
	| 'diagram-symbol-interface-attributes'
	| 'diagram-symbol-internal-storage'
	| 'diagram-symbol-loop-limit'
	| 'diagram-symbol-manual'
	| 'diagram-symbol-manual-input'
	| 'diagram-symbol-manual-operation'
	| 'diagram-symbol-merge'
	| 'diagram-symbol-mind-map'
	| 'diagram-symbol-node'
	| 'diagram-symbol-note'
	| 'diagram-symbol-or'
	| 'diagram-symbol-package'
	| 'diagram-symbol-parallel-even-based'
	| 'diagram-symbol-parallel-even-based-filled'
	| 'diagram-symbol-parallel-mi'
	| 'diagram-symbol-pin-left'
	| 'diagram-symbol-pin-left-filled'
	| 'diagram-symbol-pin-right'
	| 'diagram-symbol-pin-right-filled'
	| 'diagram-symbol-pool-horizontal'
	| 'diagram-symbol-pool-vertical'
	| 'diagram-symbol-predefined-process'
	| 'diagram-symbol-preparation'
	| 'diagram-symbol-provided-interface'
	| 'diagram-symbol-receive-signal'
	| 'diagram-symbol-required-interface'
	| 'diagram-symbol-send'
	| 'diagram-symbol-send-signal'
	| 'diagram-symbol-shield'
	| 'diagram-symbol-signal'
	| 'diagram-symbol-signal-filled'
	| 'diagram-symbol-sort'
	| 'diagram-symbol-start'
	| 'diagram-symbol-stored-data'
	| 'diagram-symbol-summing-junction'
	| 'diagram-symbol-swimlanes-horizontal'
	| 'diagram-symbol-swimlanes-vertical'
	| 'diagram-symbol-switch'
	| 'diagram-symbol-template'
	| 'diagram-symbol-terminator'
	| 'diagram-symbol-use-case'
	| 'directory'
	| 'distribute-spacing-horizontal'
	| 'distribute-spacing-vertical'
	| 'divider-element'
	| 'dock-toolbar-bottom'
	| 'dock-toolbar-top'
	| 'dock-window-bottom-left'
	| 'dock-window-bottom-right'
	| 'draw'
	| 'drop-shadow'
	| 'duplicate'
	| 'editions'
	| 'emoji-sad'
	| 'end-call'
	| 'enterprise-certified'
	| 'expand-element'
	| 'eyedropper'
	| 'field-select'
	| 'field-text'
	| 'file-markdown'
	| 'file-text'
	| 'fire'
	| 'fire-alarm'
	| 'flower'
	| 'folder-add'
	| 'folder-shared'
	| 'generative-date'
	| 'generative-indicator'
	| 'gift'
	| 'globe-strikethrough'
	| 'group'
	| 'group-selection'
	| 'group-ungroup-selection'
	| 'guitar'
	| 'hand-closed'
	| 'hand-open'
	| 'hand-raised'
	| 'hand-wave'
	| 'hardware-assignment'
	| 'hardware-audit'
	| 'hardware-cleanse'
	| 'hardware-configuration'
	| 'hardware-defect'
	| 'hardware-dispose'
	| 'hardware-fulfil'
	| 'hardware-insights'
	| 'hardware-new'
	| 'hardware-procure'
	| 'hardware-refresh'
	| 'hardware-repair'
	| 'hardware-return'
	| 'hardware-ship'
	| 'hardware-transfer'
	| 'headset'
	| 'hierarchy'
	| 'history'
	| 'hourglass'
	| 'if-else'
	| 'image-alt-text'
	| 'image-crop'
	| 'image-ratio-auto'
	| 'image-ratio-narrow'
	| 'image-ratio-portrait'
	| 'image-ratio-wide'
	| 'image-strikethrough'
	| 'incognito'
	| 'initiative'
	| 'inventory'
	| 'jira'
	| 'jira-add'
	| 'jira-upload'
	| 'journeys'
	| 'kanban'
	| 'key'
	| 'keyboard'
	| 'lasso'
	| 'layout-five-columns'
	| 'layout-four-columns'
	| 'layout-three-columns-sidebars-left'
	| 'layout-three-columns-sidebars-right'
	| 'link-restricted-access'
	| 'loom'
	| 'lozenge'
	| 'merge-queue'
	| 'mermaid-diagram'
	| 'microphone-strikethrough'
	| 'milestone-complete'
	| 'milestone-incomplete'
	| 'milestone-multiple'
	| 'milestone-overdue'
	| 'missed-call'
	| 'modal'
	| 'node-parallel-bottom-left'
	| 'node-parallel-bottom-right'
	| 'node-parallel-top-left'
	| 'node-parallel-top-right'
	| 'node-single-left'
	| 'node-single-right'
	| 'notepad'
	| 'page-live-doc'
	| 'paint-brush'
	| 'paint-roller'
	| 'panel'
	| 'party-popper'
	| 'pencil'
	| 'person-assignee'
	| 'person-lock-locked'
	| 'person-lock-unlocked'
	| 'person-voiceover'
	| 'piano'
	| 'pin-strikethrough'
	| 'pipeline'
	| 'plan'
	| 'playlist'
	| 'playlist-add'
	| 'playlist-added'
	| 'playlist-remove'
	| 'plus-circle'
	| 'power'
	| 'power-cable'
	| 'pull-quote'
	| 'qr-code'
	| 'question-circle-filled'
	| 'queue-pop-in'
	| 'queue-pop-out'
	| 'randomize'
	| 'registry-service'
	| 'repeat'
	| 'reply-left'
	| 'reply-right'
	| 'return'
	| 'risk'
	| 'roadmaps-plan'
	| 'roadmaps-service'
	| 'rovo'
	| 'rovo-chat-dashed'
	| 'rovo-digest'
	| 'rss-feed'
	| 'save'
	| 'screen-record'
	| 'section'
	| 'service'
	| 'shape-diamond'
	| 'shape-ellipse'
	| 'shape-parallelogram-skew-left'
	| 'shape-parallelogram-skew-right'
	| 'shape-rectangle'
	| 'shape-rectangle-rounded'
	| 'shape-triangle'
	| 'shape-triangle-inverted'
	| 'signature'
	| 'signpost'
	| 'sine-wave'
	| 'skill'
	| 'skip'
	| 'skip-unskip'
	| 'software'
	| 'software-access-extension'
	| 'software-audit'
	| 'software-procurement'
	| 'software-reclaim'
	| 'software-remove-access'
	| 'software-renewal'
	| 'software-report'
	| 'software-request-access'
	| 'software-request-app'
	| 'software-retirement'
	| 'software-upgrade'
	| 'sort-options'
	| 'spaces'
	| 'speedometer-left'
	| 'speedometer-left-down'
	| 'speedometer-left-up'
	| 'speedometer-right'
	| 'speedometer-right-down'
	| 'speedometer-right-up'
	| 'speedometer-up'
	| 'split-parallel'
	| 'stamp'
	| 'status-workflow-cancelled'
	| 'status-workflow-danger'
	| 'status-workflow-in-progress'
	| 'status-workflow-in-review'
	| 'status-workflow-inactive'
	| 'status-workflow-incomplete'
	| 'status-workflow-paused'
	| 'status-workflow-returned'
	| 'status-workflow-scheduled'
	| 'status-workflow-stopped'
	| 'status-workflow-success'
	| 'status-workflow-warning'
	| 'step-through'
	| 'sticker'
	| 'stroke-curvature-curved'
	| 'stroke-curvature-dynamic'
	| 'stroke-curvature-straight'
	| 'stroke-properties'
	| 'stroke-style-dashed'
	| 'stroke-style-dotted'
	| 'stroke-style-solid'
	| 'studio'
	| 'suggested-edit'
	| 'sunset'
	| 'survey'
	| 'swap'
	| 'switch-case'
	| 'sync'
	| 'tab'
	| 'table-of-content'
	| 'table-row-limit'
	| 'tabs'
	| 'takeout-container'
	| 'talent'
	| 'teamwork-graph'
	| 'telescope'
	| 'template'
	| 'template-sync'
	| 'terminal'
	| 'text-adjust-length'
	| 'text-audio-transcript'
	| 'text-bold-italic'
	| 'text-bold-italic-strikethrough'
	| 'text-bold-italic-underline'
	| 'text-bold-italic-underline-strikethrough'
	| 'text-bold-strikethrough'
	| 'text-bold-underline'
	| 'text-bold-underline-strikethrough'
	| 'text-conclusion-add'
	| 'text-cursor'
	| 'text-density-compress'
	| 'text-density-expand'
	| 'text-heading-five'
	| 'text-heading-four'
	| 'text-heading-one'
	| 'text-heading-six'
	| 'text-heading-three'
	| 'text-heading-two'
	| 'text-introduction-add'
	| 'text-italic-strikethrough'
	| 'text-italic-underline'
	| 'text-italic-underline-strikethrough'
	| 'text-lengthen'
	| 'text-letter-case'
	| 'text-normal'
	| 'text-paragraph'
	| 'text-rephrase'
	| 'text-review'
	| 'text-small'
	| 'text-subscript'
	| 'text-superscript'
	| 'text-underline-strikethrough'
	| 'ticket'
	| 'tidy'
	| 'variable'
	| 'vehicle-airplane'
	| 'vehicle-train'
	| 'video-captions-stylized'
	| 'video-clip'
	| 'video-closed-captions'
	| 'video-closed-captions-filled'
	| 'video-fast-forward'
	| 'video-fast-forward-overlay'
	| 'video-hd'
	| 'video-hd-filled'
	| 'video-miniplayer'
	| 'video-overlay-tools'
	| 'video-play-circle'
	| 'video-record'
	| 'video-rewind'
	| 'video-rewind-overlay'
	| 'video-skip-backward-five'
	| 'video-skip-forward-five'
	| 'video-strikethrough'
	| 'video-theater-mode'
	| 'video-timeline-clip-insert-end'
	| 'video-timeline-clip-insert-playhead'
	| 'video-timeline-clip-insert-start'
	| 'video-timeline-clip-split'
	| 'video-timeline-editor'
	| 'video-watch-later-remove'
	| 'video-watch-later-saved'
	| 'view-split'
	| 'view-type-board-home'
	| 'view-type-card-home'
	| 'view-type-table-home'
	| 'views'
	| 'vulnerability'
	| 'wallet'
	| 'warning-outline'
	| 'webhook'
	| 'welcome-feed'
	| 'work-item-add'
	| 'workflow-controls'
	| 'world'
	| 'wrench';

const iconLoaders: Readonly<Record<LabIconName, LabIconImporter>> = {
	'ai-agent-add': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--ai-agent-add" */ '@atlaskit/icon-lab/core/ai-agent-add'
		).then((module) => module.default),
	'ai-bot': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--ai-bot" */ '@atlaskit/icon-lab/core/ai-bot'
		).then((module) => module.default),
	'ai-compute': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--ai-compute" */ '@atlaskit/icon-lab/core/ai-compute'
		).then((module) => module.default),
	'ai-cursor': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--ai-cursor" */ '@atlaskit/icon-lab/core/ai-cursor'
		).then((module) => module.default),
	'ai-filter': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--ai-filter" */ '@atlaskit/icon-lab/core/ai-filter'
		).then((module) => module.default),
	'ai-generative-audio-briefing': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--ai-generative-audio-briefing" */ '@atlaskit/icon-lab/core/ai-generative-audio-briefing'
		).then((module) => module.default),
	'ai-generative-chapters': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--ai-generative-chapters" */ '@atlaskit/icon-lab/core/ai-generative-chapters'
		).then((module) => module.default),
	'ai-generative-cleanup': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--ai-generative-cleanup" */ '@atlaskit/icon-lab/core/ai-generative-cleanup'
		).then((module) => module.default),
	'ai-generative-fix': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--ai-generative-fix" */ '@atlaskit/icon-lab/core/ai-generative-fix'
		).then((module) => module.default),
	'ai-generative-remix': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--ai-generative-remix" */ '@atlaskit/icon-lab/core/ai-generative-remix'
		).then((module) => module.default),
	'ai-generative-remove': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--ai-generative-remove" */ '@atlaskit/icon-lab/core/ai-generative-remove'
		).then((module) => module.default),
	'ai-generative-remove-silence': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--ai-generative-remove-silence" */ '@atlaskit/icon-lab/core/ai-generative-remove-silence'
		).then((module) => module.default),
	'ai-generative-slides': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--ai-generative-slides" */ '@atlaskit/icon-lab/core/ai-generative-slides'
		).then((module) => module.default),
	'ai-generative-text': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--ai-generative-text" */ '@atlaskit/icon-lab/core/ai-generative-text'
		).then((module) => module.default),
	'ai-generative-text-title': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--ai-generative-text-title" */ '@atlaskit/icon-lab/core/ai-generative-text-title'
		).then((module) => module.default),
	'ai-model': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--ai-model" */ '@atlaskit/icon-lab/core/ai-model'
		).then((module) => module.default),
	'ai-search': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--ai-search" */ '@atlaskit/icon-lab/core/ai-search'
		).then((module) => module.default),
	'ai-selection-tool': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--ai-selection-tool" */ '@atlaskit/icon-lab/core/ai-selection-tool'
		).then((module) => module.default),
	'align-content-bottom': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--align-content-bottom" */ '@atlaskit/icon-lab/core/align-content-bottom'
		).then((module) => module.default),
	'align-content-center-horizontal': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--align-content-center-horizontal" */ '@atlaskit/icon-lab/core/align-content-center-horizontal'
		).then((module) => module.default),
	'align-content-center-vertical': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--align-content-center-vertical" */ '@atlaskit/icon-lab/core/align-content-center-vertical'
		).then((module) => module.default),
	'align-content-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--align-content-left" */ '@atlaskit/icon-lab/core/align-content-left'
		).then((module) => module.default),
	'align-content-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--align-content-right" */ '@atlaskit/icon-lab/core/align-content-right'
		).then((module) => module.default),
	'align-content-top': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--align-content-top" */ '@atlaskit/icon-lab/core/align-content-top'
		).then((module) => module.default),
	'align-position-bottom': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--align-position-bottom" */ '@atlaskit/icon-lab/core/align-position-bottom'
		).then((module) => module.default),
	'align-position-center-vertical': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--align-position-center-vertical" */ '@atlaskit/icon-lab/core/align-position-center-vertical'
		).then((module) => module.default),
	'align-position-top': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--align-position-top" */ '@atlaskit/icon-lab/core/align-position-top'
		).then((module) => module.default),
	'approval-start': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--approval-start" */ '@atlaskit/icon-lab/core/approval-start'
		).then((module) => module.default),
	'arrow-curved-down-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--arrow-curved-down-left" */ '@atlaskit/icon-lab/core/arrow-curved-down-left'
		).then((module) => module.default),
	'arrow-curved-down-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--arrow-curved-down-right" */ '@atlaskit/icon-lab/core/arrow-curved-down-right'
		).then((module) => module.default),
	'arrow-curved-left-down': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--arrow-curved-left-down" */ '@atlaskit/icon-lab/core/arrow-curved-left-down'
		).then((module) => module.default),
	'arrow-curved-left-up': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--arrow-curved-left-up" */ '@atlaskit/icon-lab/core/arrow-curved-left-up'
		).then((module) => module.default),
	'arrow-curved-right-down': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--arrow-curved-right-down" */ '@atlaskit/icon-lab/core/arrow-curved-right-down'
		).then((module) => module.default),
	'arrow-curved-right-up': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--arrow-curved-right-up" */ '@atlaskit/icon-lab/core/arrow-curved-right-up'
		).then((module) => module.default),
	'arrow-curved-up-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--arrow-curved-up-left" */ '@atlaskit/icon-lab/core/arrow-curved-up-left'
		).then((module) => module.default),
	'arrow-curved-up-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--arrow-curved-up-right" */ '@atlaskit/icon-lab/core/arrow-curved-up-right'
		).then((module) => module.default),
	'arrow-end': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--arrow-end" */ '@atlaskit/icon-lab/core/arrow-end'
		).then((module) => module.default),
	'arrow-start': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--arrow-start" */ '@atlaskit/icon-lab/core/arrow-start'
		).then((module) => module.default),
	'arrow-up-circle': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--arrow-up-circle" */ '@atlaskit/icon-lab/core/arrow-up-circle'
		).then((module) => module.default),
	'arrows-diagonal-up-right-down-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--arrows-diagonal-up-right-down-left" */ '@atlaskit/icon-lab/core/arrows-diagonal-up-right-down-left'
		).then((module) => module.default),
	ask: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--ask" */ '@atlaskit/icon-lab/core/ask'
		).then((module) => module.default),
	'assets-data-manager': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--assets-data-manager" */ '@atlaskit/icon-lab/core/assets-data-manager'
		).then((module) => module.default),
	'assets-graph': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--assets-graph" */ '@atlaskit/icon-lab/core/assets-graph'
		).then((module) => module.default),
	'assets-object': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--assets-object" */ '@atlaskit/icon-lab/core/assets-object'
		).then((module) => module.default),
	'assets-object-type': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--assets-object-type" */ '@atlaskit/icon-lab/core/assets-object-type'
		).then((module) => module.default),
	'assets-schema': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--assets-schema" */ '@atlaskit/icon-lab/core/assets-schema'
		).then((module) => module.default),
	atlassian: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--atlassian" */ '@atlaskit/icon-lab/core/atlassian'
		).then((module) => module.default),
	atom: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--atom" */ '@atlaskit/icon-lab/core/atom'
		).then((module) => module.default),
	'audio-waveform': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--audio-waveform" */ '@atlaskit/icon-lab/core/audio-waveform'
		).then((module) => module.default),
	'beach-umbrella': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--beach-umbrella" */ '@atlaskit/icon-lab/core/beach-umbrella'
		).then((module) => module.default),
	bed: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--bed" */ '@atlaskit/icon-lab/core/bed'
		).then((module) => module.default),
	bird: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--bird" */ '@atlaskit/icon-lab/core/bird'
		).then((module) => module.default),
	'blast-radius': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--blast-radius" */ '@atlaskit/icon-lab/core/blast-radius'
		).then((module) => module.default),
	'block-quote': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--block-quote" */ '@atlaskit/icon-lab/core/block-quote'
		).then((module) => module.default),
	'block-synced': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--block-synced" */ '@atlaskit/icon-lab/core/block-synced'
		).then((module) => module.default),
	bluetooth: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--bluetooth" */ '@atlaskit/icon-lab/core/bluetooth'
		).then((module) => module.default),
	blur: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--blur" */ '@atlaskit/icon-lab/core/blur'
		).then((module) => module.default),
	'book-open': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--book-open" */ '@atlaskit/icon-lab/core/book-open'
		).then((module) => module.default),
	boolean: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--boolean" */ '@atlaskit/icon-lab/core/boolean'
		).then((module) => module.default),
	'browser-extension': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--browser-extension" */ '@atlaskit/icon-lab/core/browser-extension'
		).then((module) => module.default),
	calculate: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--calculate" */ '@atlaskit/icon-lab/core/calculate'
		).then((module) => module.default),
	'calendar-unavailable': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--calendar-unavailable" */ '@atlaskit/icon-lab/core/calendar-unavailable'
		).then((module) => module.default),
	capability: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--capability" */ '@atlaskit/icon-lab/core/capability'
		).then((module) => module.default),
	carousel: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--carousel" */ '@atlaskit/icon-lab/core/carousel'
		).then((module) => module.default),
	cart: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--cart" */ '@atlaskit/icon-lab/core/cart'
		).then((module) => module.default),
	certificate: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--certificate" */ '@atlaskit/icon-lab/core/certificate'
		).then((module) => module.default),
	'chart-area': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--chart-area" */ '@atlaskit/icon-lab/core/chart-area'
		).then((module) => module.default),
	'chart-bar-line': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--chart-bar-line" */ '@atlaskit/icon-lab/core/chart-bar-line'
		).then((module) => module.default),
	'chart-box-plot': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--chart-box-plot" */ '@atlaskit/icon-lab/core/chart-box-plot'
		).then((module) => module.default),
	'chart-bullet': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--chart-bullet" */ '@atlaskit/icon-lab/core/chart-bullet'
		).then((module) => module.default),
	'chart-extrapolate': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--chart-extrapolate" */ '@atlaskit/icon-lab/core/chart-extrapolate'
		).then((module) => module.default),
	'chart-funnel': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--chart-funnel" */ '@atlaskit/icon-lab/core/chart-funnel'
		).then((module) => module.default),
	'chart-scatter-plot': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--chart-scatter-plot" */ '@atlaskit/icon-lab/core/chart-scatter-plot'
		).then((module) => module.default),
	'clock-alarm': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--clock-alarm" */ '@atlaskit/icon-lab/core/clock-alarm'
		).then((module) => module.default),
	cloud: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--cloud" */ '@atlaskit/icon-lab/core/cloud'
		).then((module) => module.default),
	'cloud-fortified': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--cloud-fortified" */ '@atlaskit/icon-lab/core/cloud-fortified'
		).then((module) => module.default),
	'cloud-offline': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--cloud-offline" */ '@atlaskit/icon-lab/core/cloud-offline'
		).then((module) => module.default),
	'cloud-saved': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--cloud-saved" */ '@atlaskit/icon-lab/core/cloud-saved'
		).then((module) => module.default),
	coins: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--coins" */ '@atlaskit/icon-lab/core/coins'
		).then((module) => module.default),
	'colour-none': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--colour-none" */ '@atlaskit/icon-lab/core/colour-none'
		).then((module) => module.default),
	compare: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--compare" */ '@atlaskit/icon-lab/core/compare'
		).then((module) => module.default),
	'compass-hinged': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--compass-hinged" */ '@atlaskit/icon-lab/core/compass-hinged'
		).then((module) => module.default),
	'continue-when': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--continue-when" */ '@atlaskit/icon-lab/core/continue-when'
		).then((module) => module.default),
	conversation: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--conversation" */ '@atlaskit/icon-lab/core/conversation'
		).then((module) => module.default),
	'corner-radius-rounded': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--corner-radius-rounded" */ '@atlaskit/icon-lab/core/corner-radius-rounded'
		).then((module) => module.default),
	'corner-radius-squared': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--corner-radius-squared" */ '@atlaskit/icon-lab/core/corner-radius-squared'
		).then((module) => module.default),
	'cross-octagon': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--cross-octagon" */ '@atlaskit/icon-lab/core/cross-octagon'
		).then((module) => module.default),
	cursor: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--cursor" */ '@atlaskit/icon-lab/core/cursor'
		).then((module) => module.default),
	'cursor-strikethrough': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--cursor-strikethrough" */ '@atlaskit/icon-lab/core/cursor-strikethrough'
		).then((module) => module.default),
	'curve-ease-in': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--curve-ease-in" */ '@atlaskit/icon-lab/core/curve-ease-in'
		).then((module) => module.default),
	'curve-ease-out': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--curve-ease-out" */ '@atlaskit/icon-lab/core/curve-ease-out'
		).then((module) => module.default),
	'curve-linear': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--curve-linear" */ '@atlaskit/icon-lab/core/curve-linear'
		).then((module) => module.default),
	'dash-double': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--dash-double" */ '@atlaskit/icon-lab/core/dash-double'
		).then((module) => module.default),
	'data-app': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--data-app" */ '@atlaskit/icon-lab/core/data-app'
		).then((module) => module.default),
	'data-bucket': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--data-bucket" */ '@atlaskit/icon-lab/core/data-bucket'
		).then((module) => module.default),
	'data-formula': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--data-formula" */ '@atlaskit/icon-lab/core/data-formula'
		).then((module) => module.default),
	'data-function': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--data-function" */ '@atlaskit/icon-lab/core/data-function'
		).then((module) => module.default),
	'data-lake': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--data-lake" */ '@atlaskit/icon-lab/core/data-lake'
		).then((module) => module.default),
	'data-pivot': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--data-pivot" */ '@atlaskit/icon-lab/core/data-pivot'
		).then((module) => module.default),
	'data-transpose': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--data-transpose" */ '@atlaskit/icon-lab/core/data-transpose'
		).then((module) => module.default),
	'data-unpivot': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--data-unpivot" */ '@atlaskit/icon-lab/core/data-unpivot'
		).then((module) => module.default),
	'data-visualization-heatmap': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--data-visualization-heatmap" */ '@atlaskit/icon-lab/core/data-visualization-heatmap'
		).then((module) => module.default),
	'data-visualization-metric': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--data-visualization-metric" */ '@atlaskit/icon-lab/core/data-visualization-metric'
		).then((module) => module.default),
	'data-zero-fill': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--data-zero-fill" */ '@atlaskit/icon-lab/core/data-zero-fill'
		).then((module) => module.default),
	'database-storage': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--database-storage" */ '@atlaskit/icon-lab/core/database-storage'
		).then((module) => module.default),
	'database-storage-cache': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--database-storage-cache" */ '@atlaskit/icon-lab/core/database-storage-cache'
		).then((module) => module.default),
	'deployed-service': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--deployed-service" */ '@atlaskit/icon-lab/core/deployed-service'
		).then((module) => module.default),
	'device-health': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--device-health" */ '@atlaskit/icon-lab/core/device-health'
		).then((module) => module.default),
	'diagram-architecture-map': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-architecture-map" */ '@atlaskit/icon-lab/core/diagram-architecture-map'
		).then((module) => module.default),
	'diagram-arrowhead-aggregation-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-aggregation-left" */ '@atlaskit/icon-lab/core/diagram-arrowhead-aggregation-left'
		).then((module) => module.default),
	'diagram-arrowhead-aggregation-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-aggregation-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-aggregation-right'
		).then((module) => module.default),
	'diagram-arrowhead-aggregation-up-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-aggregation-up-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-aggregation-up-right'
		).then((module) => module.default),
	'diagram-arrowhead-association-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-association-left" */ '@atlaskit/icon-lab/core/diagram-arrowhead-association-left'
		).then((module) => module.default),
	'diagram-arrowhead-association-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-association-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-association-right'
		).then((module) => module.default),
	'diagram-arrowhead-association-up-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-association-up-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-association-up-right'
		).then((module) => module.default),
	'diagram-arrowhead-circle-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-circle-left" */ '@atlaskit/icon-lab/core/diagram-arrowhead-circle-left'
		).then((module) => module.default),
	'diagram-arrowhead-circle-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-circle-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-circle-right'
		).then((module) => module.default),
	'diagram-arrowhead-circle-up-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-circle-up-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-circle-up-right'
		).then((module) => module.default),
	'diagram-arrowhead-composition-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-composition-left" */ '@atlaskit/icon-lab/core/diagram-arrowhead-composition-left'
		).then((module) => module.default),
	'diagram-arrowhead-composition-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-composition-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-composition-right'
		).then((module) => module.default),
	'diagram-arrowhead-composition-up-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-composition-up-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-composition-up-right'
		).then((module) => module.default),
	'diagram-arrowhead-default-flow-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-default-flow-left" */ '@atlaskit/icon-lab/core/diagram-arrowhead-default-flow-left'
		).then((module) => module.default),
	'diagram-arrowhead-default-flow-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-default-flow-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-default-flow-right'
		).then((module) => module.default),
	'diagram-arrowhead-default-flow-up-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-default-flow-up-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-default-flow-up-right'
		).then((module) => module.default),
	'diagram-arrowhead-inheritance-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-inheritance-left" */ '@atlaskit/icon-lab/core/diagram-arrowhead-inheritance-left'
		).then((module) => module.default),
	'diagram-arrowhead-inheritance-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-inheritance-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-inheritance-right'
		).then((module) => module.default),
	'diagram-arrowhead-inheritance-up-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-inheritance-up-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-inheritance-up-right'
		).then((module) => module.default),
	'diagram-arrowhead-many-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-many-left" */ '@atlaskit/icon-lab/core/diagram-arrowhead-many-left'
		).then((module) => module.default),
	'diagram-arrowhead-many-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-many-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-many-right'
		).then((module) => module.default),
	'diagram-arrowhead-many-up-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-many-up-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-many-up-right'
		).then((module) => module.default),
	'diagram-arrowhead-one-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-one-left" */ '@atlaskit/icon-lab/core/diagram-arrowhead-one-left'
		).then((module) => module.default),
	'diagram-arrowhead-one-or-many-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-one-or-many-left" */ '@atlaskit/icon-lab/core/diagram-arrowhead-one-or-many-left'
		).then((module) => module.default),
	'diagram-arrowhead-one-or-many-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-one-or-many-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-one-or-many-right'
		).then((module) => module.default),
	'diagram-arrowhead-one-or-many-up-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-one-or-many-up-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-one-or-many-up-right'
		).then((module) => module.default),
	'diagram-arrowhead-one-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-one-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-one-right'
		).then((module) => module.default),
	'diagram-arrowhead-one-up-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-one-up-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-one-up-right'
		).then((module) => module.default),
	'diagram-arrowhead-only-one-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-only-one-left" */ '@atlaskit/icon-lab/core/diagram-arrowhead-only-one-left'
		).then((module) => module.default),
	'diagram-arrowhead-only-one-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-only-one-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-only-one-right'
		).then((module) => module.default),
	'diagram-arrowhead-only-one-up-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-only-one-up-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-only-one-up-right'
		).then((module) => module.default),
	'diagram-arrowhead-sequence-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-sequence-left" */ '@atlaskit/icon-lab/core/diagram-arrowhead-sequence-left'
		).then((module) => module.default),
	'diagram-arrowhead-sequence-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-sequence-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-sequence-right'
		).then((module) => module.default),
	'diagram-arrowhead-sequence-up-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-sequence-up-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-sequence-up-right'
		).then((module) => module.default),
	'diagram-arrowhead-zero-or-many-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-zero-or-many-left" */ '@atlaskit/icon-lab/core/diagram-arrowhead-zero-or-many-left'
		).then((module) => module.default),
	'diagram-arrowhead-zero-or-many-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-zero-or-many-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-zero-or-many-right'
		).then((module) => module.default),
	'diagram-arrowhead-zero-or-many-up-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-zero-or-many-up-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-zero-or-many-up-right'
		).then((module) => module.default),
	'diagram-arrowhead-zero-or-one-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-zero-or-one-left" */ '@atlaskit/icon-lab/core/diagram-arrowhead-zero-or-one-left'
		).then((module) => module.default),
	'diagram-arrowhead-zero-or-one-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-zero-or-one-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-zero-or-one-right'
		).then((module) => module.default),
	'diagram-arrowhead-zero-or-one-up-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-arrowhead-zero-or-one-up-right" */ '@atlaskit/icon-lab/core/diagram-arrowhead-zero-or-one-up-right'
		).then((module) => module.default),
	'diagram-object-boundary': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-object-boundary" */ '@atlaskit/icon-lab/core/diagram-object-boundary'
		).then((module) => module.default),
	'diagram-object-entity': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-object-entity" */ '@atlaskit/icon-lab/core/diagram-object-entity'
		).then((module) => module.default),
	'diagram-symbol-action': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-action" */ '@atlaskit/icon-lab/core/diagram-symbol-action'
		).then((module) => module.default),
	'diagram-symbol-activation': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-activation" */ '@atlaskit/icon-lab/core/diagram-symbol-activation'
		).then((module) => module.default),
	'diagram-symbol-actor': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-actor" */ '@atlaskit/icon-lab/core/diagram-symbol-actor'
		).then((module) => module.default),
	'diagram-symbol-ad-hoc': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-ad-hoc" */ '@atlaskit/icon-lab/core/diagram-symbol-ad-hoc'
		).then((module) => module.default),
	'diagram-symbol-alternate-process': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-alternate-process" */ '@atlaskit/icon-lab/core/diagram-symbol-alternate-process'
		).then((module) => module.default),
	'diagram-symbol-arrow-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-arrow-left" */ '@atlaskit/icon-lab/core/diagram-symbol-arrow-left'
		).then((module) => module.default),
	'diagram-symbol-arrow-left-filled': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-arrow-left-filled" */ '@atlaskit/icon-lab/core/diagram-symbol-arrow-left-filled'
		).then((module) => module.default),
	'diagram-symbol-arrow-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-arrow-right" */ '@atlaskit/icon-lab/core/diagram-symbol-arrow-right'
		).then((module) => module.default),
	'diagram-symbol-arrow-right-filled': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-arrow-right-filled" */ '@atlaskit/icon-lab/core/diagram-symbol-arrow-right-filled'
		).then((module) => module.default),
	'diagram-symbol-assembly': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-assembly" */ '@atlaskit/icon-lab/core/diagram-symbol-assembly'
		).then((module) => module.default),
	'diagram-symbol-browser': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-browser" */ '@atlaskit/icon-lab/core/diagram-symbol-browser'
		).then((module) => module.default),
	'diagram-symbol-class': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-class" */ '@atlaskit/icon-lab/core/diagram-symbol-class'
		).then((module) => module.default),
	'diagram-symbol-cloud': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-cloud" */ '@atlaskit/icon-lab/core/diagram-symbol-cloud'
		).then((module) => module.default),
	'diagram-symbol-collaboration': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-collaboration" */ '@atlaskit/icon-lab/core/diagram-symbol-collaboration'
		).then((module) => module.default),
	'diagram-symbol-collate': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-collate" */ '@atlaskit/icon-lab/core/diagram-symbol-collate'
		).then((module) => module.default),
	'diagram-symbol-comment-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-comment-left" */ '@atlaskit/icon-lab/core/diagram-symbol-comment-left'
		).then((module) => module.default),
	'diagram-symbol-comment-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-comment-right" */ '@atlaskit/icon-lab/core/diagram-symbol-comment-right'
		).then((module) => module.default),
	'diagram-symbol-complex': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-complex" */ '@atlaskit/icon-lab/core/diagram-symbol-complex'
		).then((module) => module.default),
	'diagram-symbol-component': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-component" */ '@atlaskit/icon-lab/core/diagram-symbol-component'
		).then((module) => module.default),
	'diagram-symbol-component-box': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-component-box" */ '@atlaskit/icon-lab/core/diagram-symbol-component-box'
		).then((module) => module.default),
	'diagram-symbol-compute': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-compute" */ '@atlaskit/icon-lab/core/diagram-symbol-compute'
		).then((module) => module.default),
	'diagram-symbol-connector-off-page': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-connector-off-page" */ '@atlaskit/icon-lab/core/diagram-symbol-connector-off-page'
		).then((module) => module.default),
	'diagram-symbol-connector-on-page': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-connector-on-page" */ '@atlaskit/icon-lab/core/diagram-symbol-connector-on-page'
		).then((module) => module.default),
	'diagram-symbol-container': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-container" */ '@atlaskit/icon-lab/core/diagram-symbol-container'
		).then((module) => module.default),
	'diagram-symbol-database': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-database" */ '@atlaskit/icon-lab/core/diagram-symbol-database'
		).then((module) => module.default),
	'diagram-symbol-database-source': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-database-source" */ '@atlaskit/icon-lab/core/diagram-symbol-database-source'
		).then((module) => module.default),
	'diagram-symbol-decision': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-decision" */ '@atlaskit/icon-lab/core/diagram-symbol-decision'
		).then((module) => module.default),
	'diagram-symbol-delay': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-delay" */ '@atlaskit/icon-lab/core/diagram-symbol-delay'
		).then((module) => module.default),
	'diagram-symbol-display': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-display" */ '@atlaskit/icon-lab/core/diagram-symbol-display'
		).then((module) => module.default),
	'diagram-symbol-document': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-document" */ '@atlaskit/icon-lab/core/diagram-symbol-document'
		).then((module) => module.default),
	'diagram-symbol-documents': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-documents" */ '@atlaskit/icon-lab/core/diagram-symbol-documents'
		).then((module) => module.default),
	'diagram-symbol-end': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-end" */ '@atlaskit/icon-lab/core/diagram-symbol-end'
		).then((module) => module.default),
	'diagram-symbol-error': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-error" */ '@atlaskit/icon-lab/core/diagram-symbol-error'
		).then((module) => module.default),
	'diagram-symbol-error-filled': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-error-filled" */ '@atlaskit/icon-lab/core/diagram-symbol-error-filled'
		).then((module) => module.default),
	'diagram-symbol-event-based': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-event-based" */ '@atlaskit/icon-lab/core/diagram-symbol-event-based'
		).then((module) => module.default),
	'diagram-symbol-event-based-filled': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-event-based-filled" */ '@atlaskit/icon-lab/core/diagram-symbol-event-based-filled'
		).then((module) => module.default),
	'diagram-symbol-exclusive': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-exclusive" */ '@atlaskit/icon-lab/core/diagram-symbol-exclusive'
		).then((module) => module.default),
	'diagram-symbol-exclusive-filled': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-exclusive-filled" */ '@atlaskit/icon-lab/core/diagram-symbol-exclusive-filled'
		).then((module) => module.default),
	'diagram-symbol-file': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-file" */ '@atlaskit/icon-lab/core/diagram-symbol-file'
		).then((module) => module.default),
	'diagram-symbol-fork-horizontal': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-fork-horizontal" */ '@atlaskit/icon-lab/core/diagram-symbol-fork-horizontal'
		).then((module) => module.default),
	'diagram-symbol-fork-vertical': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-fork-vertical" */ '@atlaskit/icon-lab/core/diagram-symbol-fork-vertical'
		).then((module) => module.default),
	'diagram-symbol-frame': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-frame" */ '@atlaskit/icon-lab/core/diagram-symbol-frame'
		).then((module) => module.default),
	'diagram-symbol-frontend': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-frontend" */ '@atlaskit/icon-lab/core/diagram-symbol-frontend'
		).then((module) => module.default),
	'diagram-symbol-hard-disk': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-hard-disk" */ '@atlaskit/icon-lab/core/diagram-symbol-hard-disk'
		).then((module) => module.default),
	'diagram-symbol-history': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-history" */ '@atlaskit/icon-lab/core/diagram-symbol-history'
		).then((module) => module.default),
	'diagram-symbol-input-output': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-input-output" */ '@atlaskit/icon-lab/core/diagram-symbol-input-output'
		).then((module) => module.default),
	'diagram-symbol-interface-attributes': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-interface-attributes" */ '@atlaskit/icon-lab/core/diagram-symbol-interface-attributes'
		).then((module) => module.default),
	'diagram-symbol-internal-storage': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-internal-storage" */ '@atlaskit/icon-lab/core/diagram-symbol-internal-storage'
		).then((module) => module.default),
	'diagram-symbol-loop-limit': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-loop-limit" */ '@atlaskit/icon-lab/core/diagram-symbol-loop-limit'
		).then((module) => module.default),
	'diagram-symbol-manual': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-manual" */ '@atlaskit/icon-lab/core/diagram-symbol-manual'
		).then((module) => module.default),
	'diagram-symbol-manual-input': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-manual-input" */ '@atlaskit/icon-lab/core/diagram-symbol-manual-input'
		).then((module) => module.default),
	'diagram-symbol-manual-operation': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-manual-operation" */ '@atlaskit/icon-lab/core/diagram-symbol-manual-operation'
		).then((module) => module.default),
	'diagram-symbol-merge': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-merge" */ '@atlaskit/icon-lab/core/diagram-symbol-merge'
		).then((module) => module.default),
	'diagram-symbol-mind-map': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-mind-map" */ '@atlaskit/icon-lab/core/diagram-symbol-mind-map'
		).then((module) => module.default),
	'diagram-symbol-node': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-node" */ '@atlaskit/icon-lab/core/diagram-symbol-node'
		).then((module) => module.default),
	'diagram-symbol-note': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-note" */ '@atlaskit/icon-lab/core/diagram-symbol-note'
		).then((module) => module.default),
	'diagram-symbol-or': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-or" */ '@atlaskit/icon-lab/core/diagram-symbol-or'
		).then((module) => module.default),
	'diagram-symbol-package': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-package" */ '@atlaskit/icon-lab/core/diagram-symbol-package'
		).then((module) => module.default),
	'diagram-symbol-parallel-even-based': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-parallel-even-based" */ '@atlaskit/icon-lab/core/diagram-symbol-parallel-even-based'
		).then((module) => module.default),
	'diagram-symbol-parallel-even-based-filled': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-parallel-even-based-filled" */ '@atlaskit/icon-lab/core/diagram-symbol-parallel-even-based-filled'
		).then((module) => module.default),
	'diagram-symbol-parallel-mi': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-parallel-mi" */ '@atlaskit/icon-lab/core/diagram-symbol-parallel-mi'
		).then((module) => module.default),
	'diagram-symbol-pin-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-pin-left" */ '@atlaskit/icon-lab/core/diagram-symbol-pin-left'
		).then((module) => module.default),
	'diagram-symbol-pin-left-filled': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-pin-left-filled" */ '@atlaskit/icon-lab/core/diagram-symbol-pin-left-filled'
		).then((module) => module.default),
	'diagram-symbol-pin-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-pin-right" */ '@atlaskit/icon-lab/core/diagram-symbol-pin-right'
		).then((module) => module.default),
	'diagram-symbol-pin-right-filled': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-pin-right-filled" */ '@atlaskit/icon-lab/core/diagram-symbol-pin-right-filled'
		).then((module) => module.default),
	'diagram-symbol-pool-horizontal': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-pool-horizontal" */ '@atlaskit/icon-lab/core/diagram-symbol-pool-horizontal'
		).then((module) => module.default),
	'diagram-symbol-pool-vertical': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-pool-vertical" */ '@atlaskit/icon-lab/core/diagram-symbol-pool-vertical'
		).then((module) => module.default),
	'diagram-symbol-predefined-process': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-predefined-process" */ '@atlaskit/icon-lab/core/diagram-symbol-predefined-process'
		).then((module) => module.default),
	'diagram-symbol-preparation': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-preparation" */ '@atlaskit/icon-lab/core/diagram-symbol-preparation'
		).then((module) => module.default),
	'diagram-symbol-provided-interface': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-provided-interface" */ '@atlaskit/icon-lab/core/diagram-symbol-provided-interface'
		).then((module) => module.default),
	'diagram-symbol-receive-signal': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-receive-signal" */ '@atlaskit/icon-lab/core/diagram-symbol-receive-signal'
		).then((module) => module.default),
	'diagram-symbol-required-interface': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-required-interface" */ '@atlaskit/icon-lab/core/diagram-symbol-required-interface'
		).then((module) => module.default),
	'diagram-symbol-send': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-send" */ '@atlaskit/icon-lab/core/diagram-symbol-send'
		).then((module) => module.default),
	'diagram-symbol-send-signal': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-send-signal" */ '@atlaskit/icon-lab/core/diagram-symbol-send-signal'
		).then((module) => module.default),
	'diagram-symbol-shield': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-shield" */ '@atlaskit/icon-lab/core/diagram-symbol-shield'
		).then((module) => module.default),
	'diagram-symbol-signal': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-signal" */ '@atlaskit/icon-lab/core/diagram-symbol-signal'
		).then((module) => module.default),
	'diagram-symbol-signal-filled': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-signal-filled" */ '@atlaskit/icon-lab/core/diagram-symbol-signal-filled'
		).then((module) => module.default),
	'diagram-symbol-sort': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-sort" */ '@atlaskit/icon-lab/core/diagram-symbol-sort'
		).then((module) => module.default),
	'diagram-symbol-start': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-start" */ '@atlaskit/icon-lab/core/diagram-symbol-start'
		).then((module) => module.default),
	'diagram-symbol-stored-data': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-stored-data" */ '@atlaskit/icon-lab/core/diagram-symbol-stored-data'
		).then((module) => module.default),
	'diagram-symbol-summing-junction': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-summing-junction" */ '@atlaskit/icon-lab/core/diagram-symbol-summing-junction'
		).then((module) => module.default),
	'diagram-symbol-swimlanes-horizontal': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-swimlanes-horizontal" */ '@atlaskit/icon-lab/core/diagram-symbol-swimlanes-horizontal'
		).then((module) => module.default),
	'diagram-symbol-swimlanes-vertical': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-swimlanes-vertical" */ '@atlaskit/icon-lab/core/diagram-symbol-swimlanes-vertical'
		).then((module) => module.default),
	'diagram-symbol-switch': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-switch" */ '@atlaskit/icon-lab/core/diagram-symbol-switch'
		).then((module) => module.default),
	'diagram-symbol-template': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-template" */ '@atlaskit/icon-lab/core/diagram-symbol-template'
		).then((module) => module.default),
	'diagram-symbol-terminator': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-terminator" */ '@atlaskit/icon-lab/core/diagram-symbol-terminator'
		).then((module) => module.default),
	'diagram-symbol-use-case': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--diagram-symbol-use-case" */ '@atlaskit/icon-lab/core/diagram-symbol-use-case'
		).then((module) => module.default),
	directory: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--directory" */ '@atlaskit/icon-lab/core/directory'
		).then((module) => module.default),
	'distribute-spacing-horizontal': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--distribute-spacing-horizontal" */ '@atlaskit/icon-lab/core/distribute-spacing-horizontal'
		).then((module) => module.default),
	'distribute-spacing-vertical': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--distribute-spacing-vertical" */ '@atlaskit/icon-lab/core/distribute-spacing-vertical'
		).then((module) => module.default),
	'divider-element': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--divider-element" */ '@atlaskit/icon-lab/core/divider-element'
		).then((module) => module.default),
	'dock-toolbar-bottom': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--dock-toolbar-bottom" */ '@atlaskit/icon-lab/core/dock-toolbar-bottom'
		).then((module) => module.default),
	'dock-toolbar-top': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--dock-toolbar-top" */ '@atlaskit/icon-lab/core/dock-toolbar-top'
		).then((module) => module.default),
	'dock-window-bottom-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--dock-window-bottom-left" */ '@atlaskit/icon-lab/core/dock-window-bottom-left'
		).then((module) => module.default),
	'dock-window-bottom-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--dock-window-bottom-right" */ '@atlaskit/icon-lab/core/dock-window-bottom-right'
		).then((module) => module.default),
	draw: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--draw" */ '@atlaskit/icon-lab/core/draw'
		).then((module) => module.default),
	'drop-shadow': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--drop-shadow" */ '@atlaskit/icon-lab/core/drop-shadow'
		).then((module) => module.default),
	duplicate: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--duplicate" */ '@atlaskit/icon-lab/core/duplicate'
		).then((module) => module.default),
	editions: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--editions" */ '@atlaskit/icon-lab/core/editions'
		).then((module) => module.default),
	'emoji-sad': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--emoji-sad" */ '@atlaskit/icon-lab/core/emoji-sad'
		).then((module) => module.default),
	'end-call': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--end-call" */ '@atlaskit/icon-lab/core/end-call'
		).then((module) => module.default),
	'enterprise-certified': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--enterprise-certified" */ '@atlaskit/icon-lab/core/enterprise-certified'
		).then((module) => module.default),
	'expand-element': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--expand-element" */ '@atlaskit/icon-lab/core/expand-element'
		).then((module) => module.default),
	eyedropper: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--eyedropper" */ '@atlaskit/icon-lab/core/eyedropper'
		).then((module) => module.default),
	'field-select': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--field-select" */ '@atlaskit/icon-lab/core/field-select'
		).then((module) => module.default),
	'field-text': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--field-text" */ '@atlaskit/icon-lab/core/field-text'
		).then((module) => module.default),
	'file-markdown': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--file-markdown" */ '@atlaskit/icon-lab/core/file-markdown'
		).then((module) => module.default),
	'file-text': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--file-text" */ '@atlaskit/icon-lab/core/file-text'
		).then((module) => module.default),
	fire: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--fire" */ '@atlaskit/icon-lab/core/fire'
		).then((module) => module.default),
	'fire-alarm': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--fire-alarm" */ '@atlaskit/icon-lab/core/fire-alarm'
		).then((module) => module.default),
	flower: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--flower" */ '@atlaskit/icon-lab/core/flower'
		).then((module) => module.default),
	'folder-add': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--folder-add" */ '@atlaskit/icon-lab/core/folder-add'
		).then((module) => module.default),
	'folder-shared': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--folder-shared" */ '@atlaskit/icon-lab/core/folder-shared'
		).then((module) => module.default),
	'generative-date': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--generative-date" */ '@atlaskit/icon-lab/core/generative-date'
		).then((module) => module.default),
	'generative-indicator': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--generative-indicator" */ '@atlaskit/icon-lab/core/generative-indicator'
		).then((module) => module.default),
	gift: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--gift" */ '@atlaskit/icon-lab/core/gift'
		).then((module) => module.default),
	'globe-strikethrough': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--globe-strikethrough" */ '@atlaskit/icon-lab/core/globe-strikethrough'
		).then((module) => module.default),
	group: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--group" */ '@atlaskit/icon-lab/core/group'
		).then((module) => module.default),
	'group-selection': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--group-selection" */ '@atlaskit/icon-lab/core/group-selection'
		).then((module) => module.default),
	'group-ungroup-selection': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--group-ungroup-selection" */ '@atlaskit/icon-lab/core/group-ungroup-selection'
		).then((module) => module.default),
	guitar: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--guitar" */ '@atlaskit/icon-lab/core/guitar'
		).then((module) => module.default),
	'hand-closed': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--hand-closed" */ '@atlaskit/icon-lab/core/hand-closed'
		).then((module) => module.default),
	'hand-open': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--hand-open" */ '@atlaskit/icon-lab/core/hand-open'
		).then((module) => module.default),
	'hand-raised': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--hand-raised" */ '@atlaskit/icon-lab/core/hand-raised'
		).then((module) => module.default),
	'hand-wave': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--hand-wave" */ '@atlaskit/icon-lab/core/hand-wave'
		).then((module) => module.default),
	'hardware-assignment': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--hardware-assignment" */ '@atlaskit/icon-lab/core/hardware-assignment'
		).then((module) => module.default),
	'hardware-audit': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--hardware-audit" */ '@atlaskit/icon-lab/core/hardware-audit'
		).then((module) => module.default),
	'hardware-cleanse': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--hardware-cleanse" */ '@atlaskit/icon-lab/core/hardware-cleanse'
		).then((module) => module.default),
	'hardware-configuration': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--hardware-configuration" */ '@atlaskit/icon-lab/core/hardware-configuration'
		).then((module) => module.default),
	'hardware-defect': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--hardware-defect" */ '@atlaskit/icon-lab/core/hardware-defect'
		).then((module) => module.default),
	'hardware-dispose': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--hardware-dispose" */ '@atlaskit/icon-lab/core/hardware-dispose'
		).then((module) => module.default),
	'hardware-fulfil': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--hardware-fulfil" */ '@atlaskit/icon-lab/core/hardware-fulfil'
		).then((module) => module.default),
	'hardware-insights': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--hardware-insights" */ '@atlaskit/icon-lab/core/hardware-insights'
		).then((module) => module.default),
	'hardware-new': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--hardware-new" */ '@atlaskit/icon-lab/core/hardware-new'
		).then((module) => module.default),
	'hardware-procure': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--hardware-procure" */ '@atlaskit/icon-lab/core/hardware-procure'
		).then((module) => module.default),
	'hardware-refresh': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--hardware-refresh" */ '@atlaskit/icon-lab/core/hardware-refresh'
		).then((module) => module.default),
	'hardware-repair': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--hardware-repair" */ '@atlaskit/icon-lab/core/hardware-repair'
		).then((module) => module.default),
	'hardware-return': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--hardware-return" */ '@atlaskit/icon-lab/core/hardware-return'
		).then((module) => module.default),
	'hardware-ship': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--hardware-ship" */ '@atlaskit/icon-lab/core/hardware-ship'
		).then((module) => module.default),
	'hardware-transfer': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--hardware-transfer" */ '@atlaskit/icon-lab/core/hardware-transfer'
		).then((module) => module.default),
	headset: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--headset" */ '@atlaskit/icon-lab/core/headset'
		).then((module) => module.default),
	hierarchy: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--hierarchy" */ '@atlaskit/icon-lab/core/hierarchy'
		).then((module) => module.default),
	history: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--history" */ '@atlaskit/icon-lab/core/history'
		).then((module) => module.default),
	hourglass: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--hourglass" */ '@atlaskit/icon-lab/core/hourglass'
		).then((module) => module.default),
	'if-else': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--if-else" */ '@atlaskit/icon-lab/core/if-else'
		).then((module) => module.default),
	'image-alt-text': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--image-alt-text" */ '@atlaskit/icon-lab/core/image-alt-text'
		).then((module) => module.default),
	'image-crop': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--image-crop" */ '@atlaskit/icon-lab/core/image-crop'
		).then((module) => module.default),
	'image-ratio-auto': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--image-ratio-auto" */ '@atlaskit/icon-lab/core/image-ratio-auto'
		).then((module) => module.default),
	'image-ratio-narrow': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--image-ratio-narrow" */ '@atlaskit/icon-lab/core/image-ratio-narrow'
		).then((module) => module.default),
	'image-ratio-portrait': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--image-ratio-portrait" */ '@atlaskit/icon-lab/core/image-ratio-portrait'
		).then((module) => module.default),
	'image-ratio-wide': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--image-ratio-wide" */ '@atlaskit/icon-lab/core/image-ratio-wide'
		).then((module) => module.default),
	'image-strikethrough': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--image-strikethrough" */ '@atlaskit/icon-lab/core/image-strikethrough'
		).then((module) => module.default),
	incognito: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--incognito" */ '@atlaskit/icon-lab/core/incognito'
		).then((module) => module.default),
	initiative: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--initiative" */ '@atlaskit/icon-lab/core/initiative'
		).then((module) => module.default),
	inventory: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--inventory" */ '@atlaskit/icon-lab/core/inventory'
		).then((module) => module.default),
	jira: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--jira" */ '@atlaskit/icon-lab/core/jira'
		).then((module) => module.default),
	'jira-add': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--jira-add" */ '@atlaskit/icon-lab/core/jira-add'
		).then((module) => module.default),
	'jira-upload': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--jira-upload" */ '@atlaskit/icon-lab/core/jira-upload'
		).then((module) => module.default),
	journeys: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--journeys" */ '@atlaskit/icon-lab/core/journeys'
		).then((module) => module.default),
	kanban: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--kanban" */ '@atlaskit/icon-lab/core/kanban'
		).then((module) => module.default),
	key: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--key" */ '@atlaskit/icon-lab/core/key'
		).then((module) => module.default),
	keyboard: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--keyboard" */ '@atlaskit/icon-lab/core/keyboard'
		).then((module) => module.default),
	lasso: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--lasso" */ '@atlaskit/icon-lab/core/lasso'
		).then((module) => module.default),
	'layout-five-columns': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--layout-five-columns" */ '@atlaskit/icon-lab/core/layout-five-columns'
		).then((module) => module.default),
	'layout-four-columns': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--layout-four-columns" */ '@atlaskit/icon-lab/core/layout-four-columns'
		).then((module) => module.default),
	'layout-three-columns-sidebars-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--layout-three-columns-sidebars-left" */ '@atlaskit/icon-lab/core/layout-three-columns-sidebars-left'
		).then((module) => module.default),
	'layout-three-columns-sidebars-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--layout-three-columns-sidebars-right" */ '@atlaskit/icon-lab/core/layout-three-columns-sidebars-right'
		).then((module) => module.default),
	'link-restricted-access': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--link-restricted-access" */ '@atlaskit/icon-lab/core/link-restricted-access'
		).then((module) => module.default),
	loom: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--loom" */ '@atlaskit/icon-lab/core/loom'
		).then((module) => module.default),
	lozenge: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--lozenge" */ '@atlaskit/icon-lab/core/lozenge'
		).then((module) => module.default),
	'merge-queue': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--merge-queue" */ '@atlaskit/icon-lab/core/merge-queue'
		).then((module) => module.default),
	'mermaid-diagram': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--mermaid-diagram" */ '@atlaskit/icon-lab/core/mermaid-diagram'
		).then((module) => module.default),
	'microphone-strikethrough': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--microphone-strikethrough" */ '@atlaskit/icon-lab/core/microphone-strikethrough'
		).then((module) => module.default),
	'milestone-complete': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--milestone-complete" */ '@atlaskit/icon-lab/core/milestone-complete'
		).then((module) => module.default),
	'milestone-incomplete': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--milestone-incomplete" */ '@atlaskit/icon-lab/core/milestone-incomplete'
		).then((module) => module.default),
	'milestone-multiple': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--milestone-multiple" */ '@atlaskit/icon-lab/core/milestone-multiple'
		).then((module) => module.default),
	'milestone-overdue': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--milestone-overdue" */ '@atlaskit/icon-lab/core/milestone-overdue'
		).then((module) => module.default),
	'missed-call': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--missed-call" */ '@atlaskit/icon-lab/core/missed-call'
		).then((module) => module.default),
	modal: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--modal" */ '@atlaskit/icon-lab/core/modal'
		).then((module) => module.default),
	'node-parallel-bottom-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--node-parallel-bottom-left" */ '@atlaskit/icon-lab/core/node-parallel-bottom-left'
		).then((module) => module.default),
	'node-parallel-bottom-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--node-parallel-bottom-right" */ '@atlaskit/icon-lab/core/node-parallel-bottom-right'
		).then((module) => module.default),
	'node-parallel-top-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--node-parallel-top-left" */ '@atlaskit/icon-lab/core/node-parallel-top-left'
		).then((module) => module.default),
	'node-parallel-top-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--node-parallel-top-right" */ '@atlaskit/icon-lab/core/node-parallel-top-right'
		).then((module) => module.default),
	'node-single-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--node-single-left" */ '@atlaskit/icon-lab/core/node-single-left'
		).then((module) => module.default),
	'node-single-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--node-single-right" */ '@atlaskit/icon-lab/core/node-single-right'
		).then((module) => module.default),
	notepad: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--notepad" */ '@atlaskit/icon-lab/core/notepad'
		).then((module) => module.default),
	'page-live-doc': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--page-live-doc" */ '@atlaskit/icon-lab/core/page-live-doc'
		).then((module) => module.default),
	'paint-brush': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--paint-brush" */ '@atlaskit/icon-lab/core/paint-brush'
		).then((module) => module.default),
	'paint-roller': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--paint-roller" */ '@atlaskit/icon-lab/core/paint-roller'
		).then((module) => module.default),
	panel: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--panel" */ '@atlaskit/icon-lab/core/panel'
		).then((module) => module.default),
	'party-popper': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--party-popper" */ '@atlaskit/icon-lab/core/party-popper'
		).then((module) => module.default),
	pencil: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--pencil" */ '@atlaskit/icon-lab/core/pencil'
		).then((module) => module.default),
	'person-assignee': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--person-assignee" */ '@atlaskit/icon-lab/core/person-assignee'
		).then((module) => module.default),
	'person-lock-locked': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--person-lock-locked" */ '@atlaskit/icon-lab/core/person-lock-locked'
		).then((module) => module.default),
	'person-lock-unlocked': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--person-lock-unlocked" */ '@atlaskit/icon-lab/core/person-lock-unlocked'
		).then((module) => module.default),
	'person-voiceover': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--person-voiceover" */ '@atlaskit/icon-lab/core/person-voiceover'
		).then((module) => module.default),
	piano: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--piano" */ '@atlaskit/icon-lab/core/piano'
		).then((module) => module.default),
	'pin-strikethrough': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--pin-strikethrough" */ '@atlaskit/icon-lab/core/pin-strikethrough'
		).then((module) => module.default),
	pipeline: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--pipeline" */ '@atlaskit/icon-lab/core/pipeline'
		).then((module) => module.default),
	plan: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--plan" */ '@atlaskit/icon-lab/core/plan'
		).then((module) => module.default),
	playlist: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--playlist" */ '@atlaskit/icon-lab/core/playlist'
		).then((module) => module.default),
	'playlist-add': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--playlist-add" */ '@atlaskit/icon-lab/core/playlist-add'
		).then((module) => module.default),
	'playlist-added': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--playlist-added" */ '@atlaskit/icon-lab/core/playlist-added'
		).then((module) => module.default),
	'playlist-remove': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--playlist-remove" */ '@atlaskit/icon-lab/core/playlist-remove'
		).then((module) => module.default),
	'plus-circle': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--plus-circle" */ '@atlaskit/icon-lab/core/plus-circle'
		).then((module) => module.default),
	power: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--power" */ '@atlaskit/icon-lab/core/power'
		).then((module) => module.default),
	'power-cable': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--power-cable" */ '@atlaskit/icon-lab/core/power-cable'
		).then((module) => module.default),
	'pull-quote': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--pull-quote" */ '@atlaskit/icon-lab/core/pull-quote'
		).then((module) => module.default),
	'qr-code': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--qr-code" */ '@atlaskit/icon-lab/core/qr-code'
		).then((module) => module.default),
	'question-circle-filled': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--question-circle-filled" */ '@atlaskit/icon-lab/core/question-circle-filled'
		).then((module) => module.default),
	'queue-pop-in': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--queue-pop-in" */ '@atlaskit/icon-lab/core/queue-pop-in'
		).then((module) => module.default),
	'queue-pop-out': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--queue-pop-out" */ '@atlaskit/icon-lab/core/queue-pop-out'
		).then((module) => module.default),
	randomize: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--randomize" */ '@atlaskit/icon-lab/core/randomize'
		).then((module) => module.default),
	'registry-service': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--registry-service" */ '@atlaskit/icon-lab/core/registry-service'
		).then((module) => module.default),
	repeat: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--repeat" */ '@atlaskit/icon-lab/core/repeat'
		).then((module) => module.default),
	'reply-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--reply-left" */ '@atlaskit/icon-lab/core/reply-left'
		).then((module) => module.default),
	'reply-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--reply-right" */ '@atlaskit/icon-lab/core/reply-right'
		).then((module) => module.default),
	return: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--return" */ '@atlaskit/icon-lab/core/return'
		).then((module) => module.default),
	risk: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--risk" */ '@atlaskit/icon-lab/core/risk'
		).then((module) => module.default),
	'roadmaps-plan': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--roadmaps-plan" */ '@atlaskit/icon-lab/core/roadmaps-plan'
		).then((module) => module.default),
	'roadmaps-service': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--roadmaps-service" */ '@atlaskit/icon-lab/core/roadmaps-service'
		).then((module) => module.default),
	rovo: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--rovo" */ '@atlaskit/icon-lab/core/rovo'
		).then((module) => module.default),
	'rovo-chat-dashed': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--rovo-chat-dashed" */ '@atlaskit/icon-lab/core/rovo-chat-dashed'
		).then((module) => module.default),
	'rovo-digest': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--rovo-digest" */ '@atlaskit/icon-lab/core/rovo-digest'
		).then((module) => module.default),
	'rss-feed': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--rss-feed" */ '@atlaskit/icon-lab/core/rss-feed'
		).then((module) => module.default),
	save: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--save" */ '@atlaskit/icon-lab/core/save'
		).then((module) => module.default),
	'screen-record': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--screen-record" */ '@atlaskit/icon-lab/core/screen-record'
		).then((module) => module.default),
	section: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--section" */ '@atlaskit/icon-lab/core/section'
		).then((module) => module.default),
	service: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--service" */ '@atlaskit/icon-lab/core/service'
		).then((module) => module.default),
	'shape-diamond': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--shape-diamond" */ '@atlaskit/icon-lab/core/shape-diamond'
		).then((module) => module.default),
	'shape-ellipse': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--shape-ellipse" */ '@atlaskit/icon-lab/core/shape-ellipse'
		).then((module) => module.default),
	'shape-parallelogram-skew-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--shape-parallelogram-skew-left" */ '@atlaskit/icon-lab/core/shape-parallelogram-skew-left'
		).then((module) => module.default),
	'shape-parallelogram-skew-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--shape-parallelogram-skew-right" */ '@atlaskit/icon-lab/core/shape-parallelogram-skew-right'
		).then((module) => module.default),
	'shape-rectangle': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--shape-rectangle" */ '@atlaskit/icon-lab/core/shape-rectangle'
		).then((module) => module.default),
	'shape-rectangle-rounded': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--shape-rectangle-rounded" */ '@atlaskit/icon-lab/core/shape-rectangle-rounded'
		).then((module) => module.default),
	'shape-triangle': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--shape-triangle" */ '@atlaskit/icon-lab/core/shape-triangle'
		).then((module) => module.default),
	'shape-triangle-inverted': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--shape-triangle-inverted" */ '@atlaskit/icon-lab/core/shape-triangle-inverted'
		).then((module) => module.default),
	signature: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--signature" */ '@atlaskit/icon-lab/core/signature'
		).then((module) => module.default),
	signpost: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--signpost" */ '@atlaskit/icon-lab/core/signpost'
		).then((module) => module.default),
	'sine-wave': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--sine-wave" */ '@atlaskit/icon-lab/core/sine-wave'
		).then((module) => module.default),
	skill: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--skill" */ '@atlaskit/icon-lab/core/skill'
		).then((module) => module.default),
	skip: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--skip" */ '@atlaskit/icon-lab/core/skip'
		).then((module) => module.default),
	'skip-unskip': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--skip-unskip" */ '@atlaskit/icon-lab/core/skip-unskip'
		).then((module) => module.default),
	software: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--software" */ '@atlaskit/icon-lab/core/software'
		).then((module) => module.default),
	'software-access-extension': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--software-access-extension" */ '@atlaskit/icon-lab/core/software-access-extension'
		).then((module) => module.default),
	'software-audit': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--software-audit" */ '@atlaskit/icon-lab/core/software-audit'
		).then((module) => module.default),
	'software-procurement': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--software-procurement" */ '@atlaskit/icon-lab/core/software-procurement'
		).then((module) => module.default),
	'software-reclaim': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--software-reclaim" */ '@atlaskit/icon-lab/core/software-reclaim'
		).then((module) => module.default),
	'software-remove-access': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--software-remove-access" */ '@atlaskit/icon-lab/core/software-remove-access'
		).then((module) => module.default),
	'software-renewal': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--software-renewal" */ '@atlaskit/icon-lab/core/software-renewal'
		).then((module) => module.default),
	'software-report': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--software-report" */ '@atlaskit/icon-lab/core/software-report'
		).then((module) => module.default),
	'software-request-access': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--software-request-access" */ '@atlaskit/icon-lab/core/software-request-access'
		).then((module) => module.default),
	'software-request-app': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--software-request-app" */ '@atlaskit/icon-lab/core/software-request-app'
		).then((module) => module.default),
	'software-retirement': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--software-retirement" */ '@atlaskit/icon-lab/core/software-retirement'
		).then((module) => module.default),
	'software-upgrade': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--software-upgrade" */ '@atlaskit/icon-lab/core/software-upgrade'
		).then((module) => module.default),
	'sort-options': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--sort-options" */ '@atlaskit/icon-lab/core/sort-options'
		).then((module) => module.default),
	spaces: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--spaces" */ '@atlaskit/icon-lab/core/spaces'
		).then((module) => module.default),
	'speedometer-left': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--speedometer-left" */ '@atlaskit/icon-lab/core/speedometer-left'
		).then((module) => module.default),
	'speedometer-left-down': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--speedometer-left-down" */ '@atlaskit/icon-lab/core/speedometer-left-down'
		).then((module) => module.default),
	'speedometer-left-up': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--speedometer-left-up" */ '@atlaskit/icon-lab/core/speedometer-left-up'
		).then((module) => module.default),
	'speedometer-right': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--speedometer-right" */ '@atlaskit/icon-lab/core/speedometer-right'
		).then((module) => module.default),
	'speedometer-right-down': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--speedometer-right-down" */ '@atlaskit/icon-lab/core/speedometer-right-down'
		).then((module) => module.default),
	'speedometer-right-up': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--speedometer-right-up" */ '@atlaskit/icon-lab/core/speedometer-right-up'
		).then((module) => module.default),
	'speedometer-up': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--speedometer-up" */ '@atlaskit/icon-lab/core/speedometer-up'
		).then((module) => module.default),
	'split-parallel': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--split-parallel" */ '@atlaskit/icon-lab/core/split-parallel'
		).then((module) => module.default),
	stamp: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--stamp" */ '@atlaskit/icon-lab/core/stamp'
		).then((module) => module.default),
	'status-workflow-cancelled': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--status-workflow-cancelled" */ '@atlaskit/icon-lab/core/status-workflow-cancelled'
		).then((module) => module.default),
	'status-workflow-danger': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--status-workflow-danger" */ '@atlaskit/icon-lab/core/status-workflow-danger'
		).then((module) => module.default),
	'status-workflow-in-progress': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--status-workflow-in-progress" */ '@atlaskit/icon-lab/core/status-workflow-in-progress'
		).then((module) => module.default),
	'status-workflow-in-review': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--status-workflow-in-review" */ '@atlaskit/icon-lab/core/status-workflow-in-review'
		).then((module) => module.default),
	'status-workflow-inactive': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--status-workflow-inactive" */ '@atlaskit/icon-lab/core/status-workflow-inactive'
		).then((module) => module.default),
	'status-workflow-incomplete': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--status-workflow-incomplete" */ '@atlaskit/icon-lab/core/status-workflow-incomplete'
		).then((module) => module.default),
	'status-workflow-paused': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--status-workflow-paused" */ '@atlaskit/icon-lab/core/status-workflow-paused'
		).then((module) => module.default),
	'status-workflow-returned': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--status-workflow-returned" */ '@atlaskit/icon-lab/core/status-workflow-returned'
		).then((module) => module.default),
	'status-workflow-scheduled': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--status-workflow-scheduled" */ '@atlaskit/icon-lab/core/status-workflow-scheduled'
		).then((module) => module.default),
	'status-workflow-stopped': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--status-workflow-stopped" */ '@atlaskit/icon-lab/core/status-workflow-stopped'
		).then((module) => module.default),
	'status-workflow-success': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--status-workflow-success" */ '@atlaskit/icon-lab/core/status-workflow-success'
		).then((module) => module.default),
	'status-workflow-warning': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--status-workflow-warning" */ '@atlaskit/icon-lab/core/status-workflow-warning'
		).then((module) => module.default),
	'step-through': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--step-through" */ '@atlaskit/icon-lab/core/step-through'
		).then((module) => module.default),
	sticker: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--sticker" */ '@atlaskit/icon-lab/core/sticker'
		).then((module) => module.default),
	'stroke-curvature-curved': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--stroke-curvature-curved" */ '@atlaskit/icon-lab/core/stroke-curvature-curved'
		).then((module) => module.default),
	'stroke-curvature-dynamic': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--stroke-curvature-dynamic" */ '@atlaskit/icon-lab/core/stroke-curvature-dynamic'
		).then((module) => module.default),
	'stroke-curvature-straight': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--stroke-curvature-straight" */ '@atlaskit/icon-lab/core/stroke-curvature-straight'
		).then((module) => module.default),
	'stroke-properties': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--stroke-properties" */ '@atlaskit/icon-lab/core/stroke-properties'
		).then((module) => module.default),
	'stroke-style-dashed': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--stroke-style-dashed" */ '@atlaskit/icon-lab/core/stroke-style-dashed'
		).then((module) => module.default),
	'stroke-style-dotted': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--stroke-style-dotted" */ '@atlaskit/icon-lab/core/stroke-style-dotted'
		).then((module) => module.default),
	'stroke-style-solid': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--stroke-style-solid" */ '@atlaskit/icon-lab/core/stroke-style-solid'
		).then((module) => module.default),
	studio: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--studio" */ '@atlaskit/icon-lab/core/studio'
		).then((module) => module.default),
	'suggested-edit': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--suggested-edit" */ '@atlaskit/icon-lab/core/suggested-edit'
		).then((module) => module.default),
	sunset: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--sunset" */ '@atlaskit/icon-lab/core/sunset'
		).then((module) => module.default),
	survey: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--survey" */ '@atlaskit/icon-lab/core/survey'
		).then((module) => module.default),
	swap: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--swap" */ '@atlaskit/icon-lab/core/swap'
		).then((module) => module.default),
	'switch-case': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--switch-case" */ '@atlaskit/icon-lab/core/switch-case'
		).then((module) => module.default),
	sync: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--sync" */ '@atlaskit/icon-lab/core/sync'
		).then((module) => module.default),
	tab: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--tab" */ '@atlaskit/icon-lab/core/tab'
		).then((module) => module.default),
	'table-of-content': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--table-of-content" */ '@atlaskit/icon-lab/core/table-of-content'
		).then((module) => module.default),
	'table-row-limit': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--table-row-limit" */ '@atlaskit/icon-lab/core/table-row-limit'
		).then((module) => module.default),
	tabs: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--tabs" */ '@atlaskit/icon-lab/core/tabs'
		).then((module) => module.default),
	'takeout-container': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--takeout-container" */ '@atlaskit/icon-lab/core/takeout-container'
		).then((module) => module.default),
	talent: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--talent" */ '@atlaskit/icon-lab/core/talent'
		).then((module) => module.default),
	'teamwork-graph': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--teamwork-graph" */ '@atlaskit/icon-lab/core/teamwork-graph'
		).then((module) => module.default),
	telescope: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--telescope" */ '@atlaskit/icon-lab/core/telescope'
		).then((module) => module.default),
	template: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--template" */ '@atlaskit/icon-lab/core/template'
		).then((module) => module.default),
	'template-sync': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--template-sync" */ '@atlaskit/icon-lab/core/template-sync'
		).then((module) => module.default),
	terminal: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--terminal" */ '@atlaskit/icon-lab/core/terminal'
		).then((module) => module.default),
	'text-adjust-length': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-adjust-length" */ '@atlaskit/icon-lab/core/text-adjust-length'
		).then((module) => module.default),
	'text-audio-transcript': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-audio-transcript" */ '@atlaskit/icon-lab/core/text-audio-transcript'
		).then((module) => module.default),
	'text-bold-italic': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-bold-italic" */ '@atlaskit/icon-lab/core/text-bold-italic'
		).then((module) => module.default),
	'text-bold-italic-strikethrough': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-bold-italic-strikethrough" */ '@atlaskit/icon-lab/core/text-bold-italic-strikethrough'
		).then((module) => module.default),
	'text-bold-italic-underline': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-bold-italic-underline" */ '@atlaskit/icon-lab/core/text-bold-italic-underline'
		).then((module) => module.default),
	'text-bold-italic-underline-strikethrough': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-bold-italic-underline-strikethrough" */ '@atlaskit/icon-lab/core/text-bold-italic-underline-strikethrough'
		).then((module) => module.default),
	'text-bold-strikethrough': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-bold-strikethrough" */ '@atlaskit/icon-lab/core/text-bold-strikethrough'
		).then((module) => module.default),
	'text-bold-underline': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-bold-underline" */ '@atlaskit/icon-lab/core/text-bold-underline'
		).then((module) => module.default),
	'text-bold-underline-strikethrough': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-bold-underline-strikethrough" */ '@atlaskit/icon-lab/core/text-bold-underline-strikethrough'
		).then((module) => module.default),
	'text-conclusion-add': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-conclusion-add" */ '@atlaskit/icon-lab/core/text-conclusion-add'
		).then((module) => module.default),
	'text-cursor': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-cursor" */ '@atlaskit/icon-lab/core/text-cursor'
		).then((module) => module.default),
	'text-density-compress': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-density-compress" */ '@atlaskit/icon-lab/core/text-density-compress'
		).then((module) => module.default),
	'text-density-expand': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-density-expand" */ '@atlaskit/icon-lab/core/text-density-expand'
		).then((module) => module.default),
	'text-heading-five': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-heading-five" */ '@atlaskit/icon-lab/core/text-heading-five'
		).then((module) => module.default),
	'text-heading-four': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-heading-four" */ '@atlaskit/icon-lab/core/text-heading-four'
		).then((module) => module.default),
	'text-heading-one': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-heading-one" */ '@atlaskit/icon-lab/core/text-heading-one'
		).then((module) => module.default),
	'text-heading-six': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-heading-six" */ '@atlaskit/icon-lab/core/text-heading-six'
		).then((module) => module.default),
	'text-heading-three': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-heading-three" */ '@atlaskit/icon-lab/core/text-heading-three'
		).then((module) => module.default),
	'text-heading-two': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-heading-two" */ '@atlaskit/icon-lab/core/text-heading-two'
		).then((module) => module.default),
	'text-introduction-add': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-introduction-add" */ '@atlaskit/icon-lab/core/text-introduction-add'
		).then((module) => module.default),
	'text-italic-strikethrough': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-italic-strikethrough" */ '@atlaskit/icon-lab/core/text-italic-strikethrough'
		).then((module) => module.default),
	'text-italic-underline': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-italic-underline" */ '@atlaskit/icon-lab/core/text-italic-underline'
		).then((module) => module.default),
	'text-italic-underline-strikethrough': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-italic-underline-strikethrough" */ '@atlaskit/icon-lab/core/text-italic-underline-strikethrough'
		).then((module) => module.default),
	'text-lengthen': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-lengthen" */ '@atlaskit/icon-lab/core/text-lengthen'
		).then((module) => module.default),
	'text-letter-case': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-letter-case" */ '@atlaskit/icon-lab/core/text-letter-case'
		).then((module) => module.default),
	'text-normal': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-normal" */ '@atlaskit/icon-lab/core/text-normal'
		).then((module) => module.default),
	'text-paragraph': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-paragraph" */ '@atlaskit/icon-lab/core/text-paragraph'
		).then((module) => module.default),
	'text-rephrase': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-rephrase" */ '@atlaskit/icon-lab/core/text-rephrase'
		).then((module) => module.default),
	'text-review': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-review" */ '@atlaskit/icon-lab/core/text-review'
		).then((module) => module.default),
	'text-small': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-small" */ '@atlaskit/icon-lab/core/text-small'
		).then((module) => module.default),
	'text-subscript': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-subscript" */ '@atlaskit/icon-lab/core/text-subscript'
		).then((module) => module.default),
	'text-superscript': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-superscript" */ '@atlaskit/icon-lab/core/text-superscript'
		).then((module) => module.default),
	'text-underline-strikethrough': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--text-underline-strikethrough" */ '@atlaskit/icon-lab/core/text-underline-strikethrough'
		).then((module) => module.default),
	ticket: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--ticket" */ '@atlaskit/icon-lab/core/ticket'
		).then((module) => module.default),
	tidy: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--tidy" */ '@atlaskit/icon-lab/core/tidy'
		).then((module) => module.default),
	variable: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--variable" */ '@atlaskit/icon-lab/core/variable'
		).then((module) => module.default),
	'vehicle-airplane': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--vehicle-airplane" */ '@atlaskit/icon-lab/core/vehicle-airplane'
		).then((module) => module.default),
	'vehicle-train': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--vehicle-train" */ '@atlaskit/icon-lab/core/vehicle-train'
		).then((module) => module.default),
	'video-captions-stylized': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-captions-stylized" */ '@atlaskit/icon-lab/core/video-captions-stylized'
		).then((module) => module.default),
	'video-clip': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-clip" */ '@atlaskit/icon-lab/core/video-clip'
		).then((module) => module.default),
	'video-closed-captions': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-closed-captions" */ '@atlaskit/icon-lab/core/video-closed-captions'
		).then((module) => module.default),
	'video-closed-captions-filled': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-closed-captions-filled" */ '@atlaskit/icon-lab/core/video-closed-captions-filled'
		).then((module) => module.default),
	'video-fast-forward': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-fast-forward" */ '@atlaskit/icon-lab/core/video-fast-forward'
		).then((module) => module.default),
	'video-fast-forward-overlay': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-fast-forward-overlay" */ '@atlaskit/icon-lab/core/video-fast-forward-overlay'
		).then((module) => module.default),
	'video-hd': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-hd" */ '@atlaskit/icon-lab/core/video-hd'
		).then((module) => module.default),
	'video-hd-filled': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-hd-filled" */ '@atlaskit/icon-lab/core/video-hd-filled'
		).then((module) => module.default),
	'video-miniplayer': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-miniplayer" */ '@atlaskit/icon-lab/core/video-miniplayer'
		).then((module) => module.default),
	'video-overlay-tools': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-overlay-tools" */ '@atlaskit/icon-lab/core/video-overlay-tools'
		).then((module) => module.default),
	'video-play-circle': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-play-circle" */ '@atlaskit/icon-lab/core/video-play-circle'
		).then((module) => module.default),
	'video-record': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-record" */ '@atlaskit/icon-lab/core/video-record'
		).then((module) => module.default),
	'video-rewind': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-rewind" */ '@atlaskit/icon-lab/core/video-rewind'
		).then((module) => module.default),
	'video-rewind-overlay': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-rewind-overlay" */ '@atlaskit/icon-lab/core/video-rewind-overlay'
		).then((module) => module.default),
	'video-skip-backward-five': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-skip-backward-five" */ '@atlaskit/icon-lab/core/video-skip-backward-five'
		).then((module) => module.default),
	'video-skip-forward-five': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-skip-forward-five" */ '@atlaskit/icon-lab/core/video-skip-forward-five'
		).then((module) => module.default),
	'video-strikethrough': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-strikethrough" */ '@atlaskit/icon-lab/core/video-strikethrough'
		).then((module) => module.default),
	'video-theater-mode': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-theater-mode" */ '@atlaskit/icon-lab/core/video-theater-mode'
		).then((module) => module.default),
	'video-timeline-clip-insert-end': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-timeline-clip-insert-end" */ '@atlaskit/icon-lab/core/video-timeline-clip-insert-end'
		).then((module) => module.default),
	'video-timeline-clip-insert-playhead': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-timeline-clip-insert-playhead" */ '@atlaskit/icon-lab/core/video-timeline-clip-insert-playhead'
		).then((module) => module.default),
	'video-timeline-clip-insert-start': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-timeline-clip-insert-start" */ '@atlaskit/icon-lab/core/video-timeline-clip-insert-start'
		).then((module) => module.default),
	'video-timeline-clip-split': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-timeline-clip-split" */ '@atlaskit/icon-lab/core/video-timeline-clip-split'
		).then((module) => module.default),
	'video-timeline-editor': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-timeline-editor" */ '@atlaskit/icon-lab/core/video-timeline-editor'
		).then((module) => module.default),
	'video-watch-later-remove': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-watch-later-remove" */ '@atlaskit/icon-lab/core/video-watch-later-remove'
		).then((module) => module.default),
	'video-watch-later-saved': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--video-watch-later-saved" */ '@atlaskit/icon-lab/core/video-watch-later-saved'
		).then((module) => module.default),
	'view-split': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--view-split" */ '@atlaskit/icon-lab/core/view-split'
		).then((module) => module.default),
	'view-type-board-home': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--view-type-board-home" */ '@atlaskit/icon-lab/core/view-type-board-home'
		).then((module) => module.default),
	'view-type-card-home': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--view-type-card-home" */ '@atlaskit/icon-lab/core/view-type-card-home'
		).then((module) => module.default),
	'view-type-table-home': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--view-type-table-home" */ '@atlaskit/icon-lab/core/view-type-table-home'
		).then((module) => module.default),
	views: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--views" */ '@atlaskit/icon-lab/core/views'
		).then((module) => module.default),
	vulnerability: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--vulnerability" */ '@atlaskit/icon-lab/core/vulnerability'
		).then((module) => module.default),
	wallet: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--wallet" */ '@atlaskit/icon-lab/core/wallet'
		).then((module) => module.default),
	'warning-outline': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--warning-outline" */ '@atlaskit/icon-lab/core/warning-outline'
		).then((module) => module.default),
	webhook: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--webhook" */ '@atlaskit/icon-lab/core/webhook'
		).then((module) => module.default),
	'welcome-feed': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--welcome-feed" */ '@atlaskit/icon-lab/core/welcome-feed'
		).then((module) => module.default),
	'work-item-add': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--work-item-add" */ '@atlaskit/icon-lab/core/work-item-add'
		).then((module) => module.default),
	'workflow-controls': () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--workflow-controls" */ '@atlaskit/icon-lab/core/workflow-controls'
		).then((module) => module.default),
	world: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--world" */ '@atlaskit/icon-lab/core/world'
		).then((module) => module.default),
	wrench: () =>
		import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab-core--wrench" */ '@atlaskit/icon-lab/core/wrench'
		).then((module) => module.default),
};

export function getIconLoader(name: string): LabIconImporter | null {
	return Object.prototype.hasOwnProperty.call(iconLoaders, name)
		? iconLoaders[name as LabIconName]
		: null;
}
