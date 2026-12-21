import type { Fragment, Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import { Decoration, type DecorationSet } from '@atlaskit/editor-prosemirror/view';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import { isDiffDecoration, isDiffDecorationSpec } from './decorations/decorationKeys';
import { isTaggableBlockNodeName } from './utils/taggableBlockNodes';

/**
 * True if `fragment` contains at least one inline node (text, hardBreak, emoji, mention, etc.).
 * Block-only subtrees (e.g. empty paragraphs, block cards with no inline children) return false.
 */
function fragmentContainsInlineContent(fragment: Fragment): boolean {
	for (let i = 0; i < fragment.childCount; i++) {
		const node = fragment.child(i);
		if (node.isInline) {
			return true;
		}
		if (node.content.size > 0 && fragmentContainsInlineContent(node.content)) {
			return true;
		}
	}
	return false;
}

/**
 * Returns true when an inline decoration's [from, to) range can actually show in the document:
 * positions are valid, and the slice contains at least one inline node ProseMirror would paint
 * (not only empty block wrappers or block-only structure).
 */
export function isInlineDiffDecorationRenderableInDoc(
	doc: PMNode,
	from: number,
	to: number,
): boolean {
	try {
		const slice = doc.slice(from, to);
		return fragmentContainsInlineContent(slice.content);
	} catch {
		return false;
	}
}

function isRangeFullyInside(
	range1Start: number,
	range1End: number,
	range2Start: number,
	range2End: number,
): boolean {
	return range2Start <= range1Start && range1End <= range2End;
}

/**
 * Where a decoration paints relative to others at the same position: negative before the node at
 * that position, positive after it. Only deleted-content widgets carry one — everything else is
 * ranged, and so paints where its range starts.
 */
function decorationSide(decoration: Decoration): number {
	return (isDiffDecoration(decoration) && decoration.spec.side) || 0;
}

/**
 * Whose change a decoration is part of, or `''` on an unattributed diff — where every decoration
 * reads as one contributor and the grouping below is unchanged.
 *
 * Contributors are kept apart so one stop never covers two of them, since only the tag on the
 * change stepped to reveals (EDITOR-8932).
 */
function contributorOf(decoration: Decoration): string {
	return (isDiffDecoration(decoration) && decoration.spec.attributionKey) || '';
}

/**
 * An attributed block of a node type that cannot host a contributor tag (see
 * `isTaggableBlockNodeName`). Mirrors the skip in `extractContributorTags`.
 */
const cannotHostTag = (decoration: Decoration): boolean =>
	isDiffDecoration(decoration) &&
	!!decoration.spec.attributionKey &&
	decoration.spec.decorationType === 'block' &&
	decoration.spec.nodeName !== undefined &&
	!isTaggableBlockNodeName(decoration.spec.nodeName);

/**
 * Collapses decorations that represent one continuous customer-facing edit.
 *
 * Decorations are kept separate in the DecorationSet so each one can retain its own visual
 * styling. This list is only used for change counting and navigation, where an insertion and a
 * deletion at the same location should be treated as one replacement. Zero-width decorations
 * (normally deleted-content widgets) can join a group, but cannot extend its range and therefore
 * cannot bridge two otherwise separate edits.
 *
 * One group per contributor within a run of touching ranges — see `contributorOf`.
 */
function groupTouchingDecorations(
	decorations: Decoration[],
	isInlineDecoration: (decoration: Decoration) => boolean,
	doc?: PMNode,
): Decoration[] {
	const consolidateTagHosting = isExperimentEnabled(
		'platform_editor_consolidate_tag_hosting_algorithm',
	);

	if (decorations.length < 2) {
		// A stop with no tag host is dropped, so every stop carries exactly one tag per contributor.
		return consolidateTagHosting ? decorations.filter((dec) => !cannotHostTag(dec)) : decorations;
	}

	type Group = { contributor: string; decorations: Decoration[]; from: number; to: number };
	const groups: Group[] = [];
	// The groups a following decoration can still join — one per contributor, dropped at every gap.
	let openGroups: Group[] = [];
	let clusterTo = 0;
	const sortedDecorations = [...decorations].sort((a, b) =>
		a.from === b.from ? a.to - b.to : a.from - b.from,
	);

	sortedDecorations.forEach((decoration) => {
		// A gap ends the run: nothing before it can be joined.
		if (decoration.from > clusterTo) {
			openGroups = [];
		}

		const contributor = contributorOf(decoration);
		const openGroup = openGroups.find((group) => group.contributor === contributor);

		if (openGroup === undefined) {
			const group = {
				contributor,
				decorations: [decoration],
				from: decoration.from,
				to: decoration.to,
			};
			groups.push(group);
			openGroups = [...openGroups, group];
		} else {
			openGroup.decorations.push(decoration);
			openGroup.to = Math.max(openGroup.to, decoration.to);
		}

		// A zero-width decoration must not extend the run and bridge a gap.
		clusterTo = Math.max(clusterTo, decoration.to);
	});

	// A deleted-content widget is left unattributed so it carries no tag of its own, and spans no
	// range, so it is never a change in its own right. On its own it becomes a stop that reveals
	// nothing, ahead of the stop for the change it belongs to — so it joins the attributed group
	// that contains it. Only the stop list changes: the widget keeps its own decoration and, having
	// no tag, stays no hover target.
	const attributedGroups = groups.filter((group) => group.contributor !== '');
	const stops = groups.filter((group) => {
		if (group.contributor !== '' || group.decorations.some((dec) => dec.from !== dec.to)) {
			return true;
		}
		const host = attributedGroups.find(
			(attributed) => attributed.from <= group.from && group.to <= attributed.to,
		);
		host?.decorations.push(...group.decorations);
		return host === undefined;
	});

	// One tag per stop: an attributed stop needs at least one decoration that can actually host a tag.
	// Checking `every(cannotHostTag)` is not enough — a folded, unattributed deleted-content widget
	// makes it false, leaving a stop whose only attributed block is untaggable and so shows no tag.
	// The decorations still paint; they are just not navigable or counted.
	const canHostTag = (decoration: Decoration): boolean =>
		isDiffDecoration(decoration) &&
		Boolean(decoration.spec.attributionKey) &&
		!cannotHostTag(decoration);
	const navigableStops = consolidateTagHosting
		? stops.filter((stop) => stop.contributor === '' || stop.decorations.some(canHostTag))
		: stops;

	// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
	return navigableStops.map(({ decorations: group, from, to }) => {
		const representative =
			group.find(isInlineDecoration) ??
			group.find((decoration) => decoration.from !== decoration.to) ??
			group[0];

		if (!representative) {
			return representative;
		}

		// A single-decoration stop is returned as is: copying a widget via `Decoration.node` loses
		// `type.toDOM`, which `scrollToDiff` needs. `extractContributorTags` reads it as `[stop]`.
		if (consolidateTagHosting && group.length === 1) {
			return representative;
		}

		// A widget on a more negative side paints before the live content. A replaced cell can
		// host it at from + 1; if no such widget exists, use the original lookup at from.
		// Keep the group's range for navigation and active-range calculation, but scroll to the widget.
		let scrollTarget: Decoration | undefined;
		const startNode = doc?.nodeAt(from);
		if (startNode?.type.name === 'tableCell' || startNode?.type.name === 'tableHeader') {
			scrollTarget = group.find(
				(decoration) =>
					decoration.from === from + 1 &&
					decorationSide(decoration) < decorationSide(representative),
			);
		}

		if (!scrollTarget) {
			scrollTarget = group.find(
				(decoration) =>
					decoration.from === from && decorationSide(decoration) < decorationSide(representative),
			);
		}

		// Widgets sharing a position and side leave no lower-side widget to find above. A copied
		// `Decoration.node` carries no `type.toDOM`, so scroll to the representative widget itself.
		if (
			consolidateTagHosting &&
			!scrollTarget &&
			isDiffDecoration(representative) &&
			representative.spec.decorationType === 'widget'
		) {
			scrollTarget = representative;
		}

		if (
			!consolidateTagHosting &&
			!scrollTarget &&
			representative.from === from &&
			representative.to === to
		) {
			return representative;
		}

		// This decoration is only used for navigation and active-range calculation. The actual
		// visual decorations remain in the DecorationSet with their original ranges and styles —
		// including their spec, hence a copy adding `scrollTarget` (for `scrollToDiff`) and `members`.
		const spec = consolidateTagHosting
			? { ...representative.spec, scrollTarget, members: group }
			: { ...representative.spec, scrollTarget };
		return isInlineDecoration(representative)
			? Decoration.inline(from, to, {}, spec)
			: Decoration.node(from, to, {}, spec);
	});
}

/**
 * Gets scrollable decorations from a DecorationSet, filtering out overlapping decorations
 * and applying various rules for diff visualization.
 *
 * Rules:
 * 1. Only includes diff-inline, diff-widget-* and diff-block decorations
 * 2. Excludes listItem diff-block decorations (never scrollable)
 * 3. Deduplicates diff-block decorations with same from, to and nodeName
 * 4. When `doc` is passed: excludes diff-inline decorations whose range has no inline content
 *    (invalid positions, or block-only slices with no text/atoms — e.g. empty blocks)
 * 5. When `platform_editor_attributed_version_history` is enabled, groups overlapping or
 *    directly touching ranges across decoration types into one result per contributor, using the
 *    union of all grouped ranges
 *    (zero-width widgets can join a group without extending it). A group that starts with content painting above
 * 	  the content that replaced it — reports that widget as its `scrollTarget` spec,
 *    so scrolling reaches the visual start of the edit
 * 6. Results are sorted by from position, then by to position
 *
 * @param set - The DecorationSet to extract scrollable decorations from
 * @param doc - Current document; when set, diff-inline ranges are validated against this doc
 * @returns Array of scrollable decorations, sorted and deduplicated
 */
export const getScrollableDecorations = (
	set: DecorationSet | undefined,
	doc?: PMNode,
): Decoration[] => {
	if (!set) {
		return [];
	}

	const isBlockDecoration = (decoration: Decoration): boolean =>
		isDiffDecoration(decoration) && decoration.spec.decorationType === 'block';
	const isInlineDecoration = (decoration: Decoration): boolean =>
		isDiffDecoration(decoration) && decoration.spec.decorationType === 'inline';
	const isWidgetDecoration = (decoration: Decoration): boolean =>
		isDiffDecoration(decoration) && decoration.spec.decorationType === 'widget';

	const seenBlockKeys = new Set<string>();
	const allDecorations = set.find(undefined, undefined, isDiffDecorationSpec);

	// First pass: filter out listItem blocks and deduplicates blocks
	const filtered = allDecorations.filter((dec) => {
		if (!isBlockDecoration(dec) && !isInlineDecoration(dec) && !isWidgetDecoration(dec)) {
			return false;
		}

		if (isBlockDecoration(dec)) {
			// Skip listItem blocks as they are not scrollable
			if (dec.spec?.nodeName === 'listItem') {
				return false;
			}

			const key = `${dec.from}-${dec.to}-${dec.spec.nodeName ?? ''}`;
			// Skip blocks that have already been seen
			if (seenBlockKeys.has(key)) {
				return false;
			}
			seenBlockKeys.add(key);
		}
		return true;
	});

	// Separate decorations by type for easier processing
	const blocks = filtered.filter(isBlockDecoration);
	const rawInlines = filtered.filter(isInlineDecoration);
	const inlines =
		doc !== undefined
			? rawInlines.filter((d) => isInlineDiffDecorationRenderableInDoc(doc, d.from, d.to))
			: rawInlines;
	const widgets = filtered.filter(isWidgetDecoration);

	let result: Decoration[];
	if (isExperimentEnabled('platform_editor_attributed_version_history')) {
		// Group overlapping or directly touching ranges into one customer-facing edit.
		result = groupTouchingDecorations([...blocks, ...inlines, ...widgets], isInlineDecoration, doc);
	} else {
		// Legacy behavior: exclude blocks that contain or are contained by an inline decoration.
		const nonOverlappingBlocks = blocks.filter(
			(block) =>
				!inlines.some(
					(inline) =>
						isRangeFullyInside(block.from, block.to, inline.from, inline.to) ||
						isRangeFullyInside(inline.from, inline.to, block.from, block.to),
				),
		);
		result = [...nonOverlappingBlocks, ...inlines, ...widgets];
	}

	// Sort by from position, then by to position
	result.sort((a, b) => (a.from === b.from ? a.to - b.to : a.from - b.from));

	return result;
};
