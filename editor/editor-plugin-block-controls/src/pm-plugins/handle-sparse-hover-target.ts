import { isAdvancedLayoutsEnabled } from '@atlaskit/editor-common/advanced-layouts/is-advanced-layouts-enabled';
import { getNodeIdProvider } from '@atlaskit/editor-common/node-anchor-provider';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import type { Node as PMNode, ResolvedPos } from '@atlaskit/editor-prosemirror/model';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { UNSAFE_expValNoExposure } from '@atlaskit/platform-feature-experiments/unsafe-exp-val-no-exposure';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import type { BlockControlsPlugin } from '../blockControlsPluginType';
import { NATIVE_TABS_EXTENSION_KEY, NATIVE_TABS_EXTENSION_TYPE } from '../native-tabs';
import { getNodeTypeWithLevel } from './decorations-common';

const OPAQUE_BLOCKS = new Set([
	'bulletList',
	'orderedList',
	'taskList',
	'decisionList',
	'mediaSingle',
	'bodiedRule',
]);
const EXCLUDED_BLOCKS = new Set(['listItem', 'tableRow', 'tableCell', 'tableHeader', 'caption']);
// Only Native Tabs frames are structural here; other extensions retain their controls.
// Embed chrome can resolve to the frame rather than its child; retain the Tabs ancestor.
const isExcludedBlock = (node: PMNode, parent: PMNode, allowAdvancedLayouts = true): boolean =>
	EXCLUDED_BLOCKS.has(node.type.name) ||
	// Without advanced layouts, layout columns have no drag handle.
	(!allowAdvancedLayouts && node.type.name === 'layoutColumn') ||
	// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
	(fg('platform_editor_native_tabs_block_controls') &&
		node.type.name === 'extensionFrame' &&
		parent.type.name === 'multiBodiedExtension' &&
		parent.attrs.extensionType === NATIVE_TABS_EXTENSION_TYPE &&
		parent.attrs.extensionKey === NATIVE_TABS_EXTENSION_KEY);

const TABLE_CELLS = new Set(['tableCell', 'tableHeader']);

/**
 * `panel_c1` is the nestable panel variant and renders the same DOM as `panel`, so its first child
 * must not take the block controls either.
 */
const isPanelNodeTypeName = (nodeTypeName: string | null | undefined): boolean =>
	nodeTypeName === 'panel' ||
	(nodeTypeName === 'panel_c1' &&
		isExperimentEnabled('platform_editor_block_controls_registry_fixes'));

const redirectParagraphToWrappedMedia = (
	view: EditorView,
	$target: ResolvedPos,
	targetPosition: number,
): { node: PMNode | null; position: number } => {
	const node = view.state.doc.nodeAt(targetPosition);
	if (!node || node.type.name !== 'paragraph') {
		return { position: targetPosition, node };
	}

	const index = $target.index();
	for (const siblingIndex of [index - 1, index + 1]) {
		if (siblingIndex < 0 || siblingIndex >= $target.parent.childCount) {
			continue;
		}
		const sibling = $target.parent.child(siblingIndex);
		if (
			(sibling.type.name === 'mediaSingle' || sibling.type.name === 'embedCard') &&
			(sibling.attrs.layout === 'wrap-left' || sibling.attrs.layout === 'wrap-right')
		) {
			return {
				position:
					siblingIndex < index ? targetPosition - sibling.nodeSize : targetPosition + node.nodeSize,
				node: sibling,
			};
		}
	}
	return { position: targetPosition, node };
};

/** Whether hovering must not show block controls under sparse surfaces. */
export const isSparseHoverSuppressed = (
	view: EditorView,
	api: ExtractInjectionAPI<BlockControlsPlugin> | undefined,
): boolean => {
	if (
		(api?.limitedMode?.sharedState.currentState()?.enabled &&
			!UNSAFE_expValNoExposure(
				'platform_editor_block_controls_in_limited_mode',
				'isEnabled',
				false,
			)) ||
		getNodeIdProvider(view)?.isLimitedMode()
	) {
		return true;
	}
	const controls = api?.blockControls.sharedState.currentState();
	if (controls?.isDragging || api?.typeAhead?.sharedState.currentState()?.isOpen) {
		return true;
	}
	const editorDisabled = api?.editorDisabled?.sharedState.currentState()?.editorDisabled ?? false;
	const editorViewMode = api?.editorViewMode?.sharedState.currentState()?.mode;
	if (editorDisabled && (editorViewMode !== 'view' || !controls?.rightSideControlsEnabled)) {
		return true;
	}
	const isDisplayingDiff = api?.showDiff?.sharedState.currentState()?.isDisplayingChanges ?? false;
	return (
		isDisplayingDiff ||
		api?.userIntent?.sharedState.currentState()?.currentUserIntent === 'reviewing'
	);
};

/**
 * Atom node views such as `extension` keep an empty contentDOM before their rendered content, so a
 * target inside them resolves to the position after the atom. Returns the atom's position instead.
 * Used for every block atom with the registry fixes, and for Native Tabs children without them.
 */
const getAtomOwnerPosition = (
	view: EditorView,
	position: number,
	target: Element,
): number | undefined => {
	const nodeBefore = view.state.doc.resolve(position).nodeBefore;
	if (!nodeBefore?.isBlock || !nodeBefore.isAtom) {
		return undefined;
	}
	const atomPosition = position - nodeBefore.nodeSize;
	const atomDOM = view.nodeDOM(atomPosition);
	return atomDOM instanceof Element && atomDOM.contains(target) ? atomPosition : undefined;
};

/**
 * Shows controls for the block that owns `target`, resolved from PM structure so the first hover
 * can create its sparse candidate. Callers check `isSparseHoverSuppressed` first.
 */
export const handleSparseHoverTarget = (
	view: EditorView,
	target: Element,
	api: ExtractInjectionAPI<BlockControlsPlugin> | undefined,
): boolean => {
	if (!api || target === view.dom) {
		return false;
	}
	const controls = api.blockControls.sharedState.currentState();

	let position: number;
	try {
		position = view.posAtDOM(target, 0);
	} catch {
		return false;
	}
	if (isExperimentEnabled('platform_editor_block_controls_registry_fixes')) {
		position = getAtomOwnerPosition(view, position, target) ?? position;
	}

	const $pos = view.state.doc.resolve(position);
	const allowAdvancedLayouts = isAdvancedLayoutsEnabled(view.state);
	let targetPosition: number | undefined;
	let opaque = false;
	for (let depth = 1; depth <= $pos.depth; depth++) {
		const node = $pos.node(depth);
		if (!node.isBlock || isExcludedBlock(node, $pos.node(depth - 1), allowAdvancedLayouts)) {
			continue;
		}
		// Legacy hover excludes direct cell children, but can target deeper blocks inside them.
		if (!TABLE_CELLS.has($pos.node(depth - 1).type.name)) {
			targetPosition = $pos.before(depth);
		}
		if (OPAQUE_BLOCKS.has(node.type.name)) {
			opaque = true;
			break;
		}
	}
	if (
		!opaque &&
		$pos.nodeAfter?.isBlock &&
		!isExcludedBlock($pos.nodeAfter, $pos.parent, allowAdvancedLayouts) &&
		!TABLE_CELLS.has($pos.parent.type.name)
	) {
		// Browser positions over non-editable node chrome can resolve to the first editable child.
		// Keep the ancestor unless that child actually owns the hovered DOM target.
		const nodeAfterDOM = view.nodeDOM(position);
		if (nodeAfterDOM instanceof Element && nodeAfterDOM.contains(target)) {
			targetPosition = position;
		}
	}
	// Native embed node views render their chrome after an empty contentDOM. PM resolves
	// that chrome to the position AFTER the leaf, so nodeAfter cannot identify its owner.
	// Only recover a Tabs child whose own DOM contains the target; frame padding must
	// continue to target Tabs rather than an adjacent embed.
	// The registry fixes already recovered every block atom before resolving `$pos`.
	if (
		// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
		!isExperimentEnabled('platform_editor_block_controls_registry_fixes') &&
		fg('platform_editor_native_tabs_block_controls') &&
		$pos.depth > 0 &&
		$pos.parent.type.name === 'extensionFrame' &&
		isExcludedBlock($pos.parent, $pos.node($pos.depth - 1)) &&
		$pos.nodeBefore?.type.name === 'extension'
	) {
		targetPosition = getAtomOwnerPosition(view, position, target) ?? targetPosition;
	}
	if (targetPosition === undefined) {
		return false;
	}

	const initialNode = view.state.doc.nodeAt(targetPosition);
	if (!initialNode) {
		return false;
	}
	const redirected = redirectParagraphToWrappedMedia(
		view,
		view.state.doc.resolve(targetPosition),
		targetPosition,
	);
	targetPosition = redirected.position;
	const node = redirected.node;
	if (!node || controls?.activeNode?.pos === targetPosition) {
		return false;
	}

	const $target = view.state.doc.resolve(targetPosition);
	if (
		$target.depth > 0 &&
		(node.type.name === 'paragraph' || node.type.name === 'heading') &&
		node.content.size === 0
	) {
		return false;
	}

	const parentNode = $target.parent;
	const parentPosition = $target.depth > 0 ? $target.before($target.depth) : undefined;
	const parentDOM = parentPosition === undefined ? undefined : view.nodeDOM(parentPosition);
	if (
		isPanelNodeTypeName(parentNode.type.name) &&
		!(
			parentDOM instanceof HTMLElement && parentDOM.classList.contains('ak-editor-panel__no-icon')
		) &&
		$target.index() === 0
	) {
		return false;
	}

	const anchors = controls?.surfaceAnchors;
	const anchorName =
		anchors?.get(targetPosition) ?? api.core.actions.getAnchorIdForNode(node, targetPosition);
	const rootPos = $target.depth > 0 ? $target.before(1) : targetPosition;
	const rootNode = view.state.doc.nodeAt(rootPos);
	const rootAnchorName =
		anchors?.get(rootPos) ??
		(rootNode ? api.core.actions.getAnchorIdForNode(rootNode, rootPos) : undefined);
	if (!anchorName || !rootNode) {
		return false;
	}

	api.core.actions.execute(
		api.blockControls.commands.showDragHandleAt(
			targetPosition,
			anchorName,
			getNodeTypeWithLevel(node),
			undefined,
			rootPos,
			rootAnchorName ?? anchorName,
			getNodeTypeWithLevel(rootNode),
		),
	);
	return false;
};
