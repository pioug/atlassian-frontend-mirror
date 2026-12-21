import { tableMarginTop } from '@atlaskit/editor-common/styles/table';
import { getStickyHeaderHeight } from '@atlaskit/editor-common/table/get-sticky-header-height';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import type { EditorView, Decoration } from '@atlaskit/editor-prosemirror/view';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import type { ShowDiffPlugin } from '../showDiffPluginType';
import { isDiffDecoration, SCROLL_TARGET_MARGIN_CSS_PROPERTY } from './decorations/decorationKeys';
import { getWidgetElement } from './decorations/utils/getWidgetElement';

type PluginInjectionAPI = ExtractInjectionAPI<ShowDiffPlugin>;

function updateScrollTargetMargin(
	view: EditorView,
	targetPos: number,
	api: PluginInjectionAPI | undefined,
): void {
	const isLimitedModeEnabled = Boolean(api?.limitedMode?.sharedState.currentState()?.enabled);

	const tableHeaderHeight = isLimitedModeEnabled
		? undefined
		: getStickyHeaderHeight(view, targetPos);
	view.dom.style.setProperty(
		SCROLL_TARGET_MARGIN_CSS_PROPERTY,
		`${tableHeaderHeight ? tableHeaderHeight + tableMarginTop : 0}px`,
	);
}

function scrollToSelection(node: Node | null | undefined): void {
	// ProseMirror may return a text node; scroll its parent element instead.
	const element = node instanceof Element ? node : node?.parentElement;
	if (!(element instanceof HTMLElement)) {
		return;
	}
	const scrollOptions: ScrollIntoViewOptions = { behavior: 'smooth', block: 'start' };
	if (fg('platform_editor_ai_suggestion_table_scroll_fix')) {
		scrollOptions.inline = 'center';
	}
	element.scrollIntoView(scrollOptions);
}

/** The element on the page that carries `diffId`, if one is rendered. */
function findDiffElement(view: EditorView, diffId: string): HTMLElement | undefined {
	return Array.from(view.dom.querySelectorAll<HTMLElement>('[data-diff-id]')).find(
		(element) => element.dataset.diffId === diffId,
	);
}

function resolveScrollTarget(view: EditorView, target: Decoration): Node | null | undefined {
	if (isDiffDecoration(target) && target.spec.decorationType === 'widget') {
		const widgetElement = getWidgetElement(target);
		if (!isExperimentEnabled('platform_editor_consolidate_tag_hosting_algorithm')) {
			return widgetElement;
		}
		// The element a widget was built with is not always the one ProseMirror puts on the page — it
		// can render a copy — and scrolling a detached element does nothing. Prefer the live one.
		if (widgetElement && view.dom.contains(widgetElement)) {
			return widgetElement;
		}
		return findDiffElement(view, target.spec.diffId) ?? widgetElement;
	}
	if (isDiffDecoration(target)) {
		return findDiffElement(view, target.spec.diffId) ?? view.nodeDOM(target.from);
	}

	const targetNode = view.nodeDOM(target.from);
	return targetNode instanceof Element ? targetNode : view.domAtPos(target.from)?.node;
}

/**
 * Schedules scrolling to the decoration at the given index after the next frame. Defaults to the
 * first decoration when no index is provided.
 *
 * @returns A function that cancels the scheduled `requestAnimationFrame` if it has not run yet.
 */
export const scrollToDecoration = (
	view: EditorView,
	decorations: Decoration[],
	activeIndex: number = 0,
	api?: PluginInjectionAPI,
): (() => void) => {
	const decoration = decorations[activeIndex];
	if (!decoration) {
		return () => {};
	}

	// A grouped decoration spans a whole customer-facing edit, which can visually start with a
	// deleted-content widget rather than at the group's `from` position — see `scrollTarget` in
	// `getScrollableDecorations`.
	const target = (isDiffDecoration(decoration) && decoration.spec.scrollTarget) || decoration;

	let rafId: number | null = null;
	let cancelled = false;

	const scrollToTarget = () => {
		if (view.isDestroyed) {
			return;
		}
		updateScrollTargetMargin(view, target.from, api);
		scrollToSelection(resolveScrollTarget(view, target));
	};

	// Called from the plugin's post-DOM update hook; defer measurement until layout can settle.
	rafId = requestAnimationFrame(() => {
		rafId = null;
		if (!cancelled) {
			scrollToTarget();
		}
	});

	return () => {
		cancelled = true;
		if (rafId !== null) {
			cancelAnimationFrame(rafId);
			rafId = null;
		}
	};
};
