import type { Decoration, DecorationSet } from '@atlaskit/editor-prosemirror/view';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import type { ContributorTagModel, DiffDescriptor, TagContributor } from '../../showDiffPluginType';
import { resolveBaseNodeName } from '../utils/baseNodeName';
import { isTaggableBlockNodeName } from '../utils/taggableBlockNodes';
import type {
	ResolvedDiffContributor,
	ResolvedDiffContributors,
} from './colorSchemes/attributions';
import { type DiffDecorationSpec, isDiffDecoration, isDiffDecorationSpec } from './decorationKeys';

/**
 * Diff kinds that expose an anchor a tag can be pinned to: `inline` is added/changed content,
 * `widget` is deleted content, `block` a whole changed block node.
 */
const TAGGABLE_DECORATION_TYPES: ReadonlySet<DiffDescriptor['type']> = new Set([
	'block',
	'inline',
	'widget',
]);

/** The connection is an internal key, so it is dropped on the way to the tag. */
const toTagContributor = ({
	connectedToKey: _connectedToKey,
	...tagContributor
}: ResolvedDiffContributor): TagContributor => tagContributor;

/**
 * The stop-owned tag algorithm. Off, tags are folded document-wide and then once per narrowest
 * covering stop (`owningStop`).
 */
const isConsolidatedTagHosting = (): boolean =>
	isExperimentEnabled('platform_editor_consolidate_tag_hosting_algorithm');

/** A decoration's identity within a stop: `diffId` alone can be shared across contributors. */
const memberKey = ({ diffId, attributionKey }: DiffDecorationSpec): string =>
	`${diffId}|${attributionKey ?? ''}`;

type TaggableDecoration = Decoration & { spec: DiffDecorationSpec };

type TagTarget = {
	contributor: ResolvedDiffContributor;
	decoration: TaggableDecoration;
};

/**
 * Whether a deleted-content widget belongs to the same change as an inline decoration. A replacement
 * renders both — the inserted text inline, the deleted text as a widget anchored to one end of that
 * inline range — and the two must not each claim a tag.
 */
const isSameChange = (widget: TaggableDecoration, inline: TaggableDecoration): boolean =>
	widget.spec.attributionKey === inline.spec.attributionKey &&
	widget.from >= inline.from &&
	widget.from <= inline.to;

/**
 * Whether a deleted-content widget is the left-most half of the replacement it belongs to, in which
 * case it keeps the tag so the tag marks where the change begins (EDITOR-8855). `side: -1` paints
 * the deleted content in front of the inserted text; `1` is `deletedDiffPlacement: 'bottom'` /
 * `inlineDeletedDiffPlacement: 'after'`, where the inline half leads instead.
 */
const leadsReplacement = (widget: TaggableDecoration): boolean =>
	isExperimentEnabled('platform_editor_attributed_version_history') && widget.spec.side === -1;

/**
 * Whether `inner` captions the same change as the block decoration `block`, in which case only the
 * block keeps the tag — one tag per block. Only when the block fully covers `inner`; a wider
 * inline/widget range that merely overlaps the block is a separate change (EDITOR-9473).
 */
const isSameBlockChange = (inner: TaggableDecoration, block: TaggableDecoration): boolean =>
	inner.spec.attributionKey === block.spec.attributionKey &&
	(inner.spec.decorationType === 'widget'
		? // Deleted content is zero-width and sits at the start of what replaced it, so a widget at the
			// block's edge is beside the block rather than within it and keeps its own tag.
			block.from < inner.from && inner.to < block.to
		: block.from <= inner.from && inner.to <= block.to);

/**
 * Whether `outer` is the box `inner` sits in, for one contributor. Nested blocks they inserted read
 * as one change, so only the outermost keeps a tag (EDITOR-8932).
 */
const containsBlock = (outer: TaggableDecoration, inner: TaggableDecoration): boolean =>
	outer.spec.attributionKey === inner.spec.attributionKey &&
	outer.from <= inner.from &&
	inner.to <= outer.to &&
	outer.to - outer.from > inner.to - inner.from;

/**
 * Which of two changes in the same range leads, and so is the one a tag captions. Position first,
 * then `side`, since deleted content shares its `from` with the content that replaced it and paints
 * above; then the narrower range, so a change nested in another captions itself.
 */
const byLeadingPosition = (a: TagTarget, b: TagTarget): number =>
	a.decoration.from - b.decoration.from ||
	(a.decoration.spec.side ?? 0) - (b.decoration.spec.side ?? 0) ||
	a.decoration.to - a.decoration.from - (b.decoration.to - b.decoration.from);

/** Select the first layout column only when the inline layout range starts immediately before it. */
const navigationLeader = (members: TagTarget[]): TagTarget => {
	const ordered = [...members].sort(byLeadingPosition);
	const layoutColumn = isExperimentEnabled('platform_editor_attributed_version_history')
		? ordered.find(
				({ decoration }) =>
					decoration.spec.decorationType === 'block' &&
					resolveBaseNodeName(decoration.spec.nodeName ?? '') === 'layoutColumn',
			)
		: undefined;
	const startsWholeLayout =
		layoutColumn !== undefined &&
		members.some(
			({ decoration }) =>
				decoration.spec.decorationType === 'inline' &&
				decoration.from === layoutColumn.decoration.from - 1,
		);

	// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
	return startsWholeLayout ? layoutColumn : ordered[0];
};

/** The targets a navigation range wholly covers, leader first. */
const containedBy = (
	targets: TagTarget[],
	{ from, to }: { from: number; to: number },
): TagTarget[] =>
	targets
		.filter(({ decoration }) => from <= decoration.from && decoration.to <= to)
		.sort(byLeadingPosition);

/**
 * The one tag a navigation step reveals. `spec.isActive` is no use here: it covers everything the
 * group's union range touches, so several tags revealed over each other (EDITOR-8971). Hence
 * containment, and the leading change of what it covers.
 */
const resolveActiveTarget = (
	surviving: TagTarget[],
	activeIndexPos: { attributionKey?: string; from: number; to: number },
): TagTarget | undefined =>
	containedBy(surviving, activeIndexPos).find(
		(target) =>
			!isExperimentEnabled('platform_editor_attributed_version_history') ||
			!('attributionKey' in activeIndexPos) ||
			target.decoration.spec.attributionKey === activeIndexPos.attributionKey,
	);

/**
 * The stop a target is stepped to by: the narrowest one that wholly covers it. Used only when
 * consolidated tag hosting is off.
 */
const owningStop = (
	target: TagTarget,
	stops: ReadonlyArray<{ from: number; to: number }>,
): { from: number; to: number } | undefined =>
	stops.reduce<{ from: number; to: number } | undefined>(
		(narrowest, stop) =>
			stop.from <= target.decoration.from &&
			target.decoration.to <= stop.to &&
			(narrowest === undefined || stop.to - stop.from < narrowest.to - narrowest.from)
				? stop
				: narrowest,
		undefined,
	);

/**
 * One model per diff decoration whose attribution resolves to a supplied contributor; anything
 * unattributed, untaggable or unresolved is skipped. A replacement's two decorations are collapsed
 * into a single tag, on whichever half renders first — see `isSameChange` and `leadsReplacement`.
 *
 * `activeIndexPos`, when given, reveals exactly one of the tags — see `resolveActiveTarget`.
 * Absent, each tag keeps the active state its own decoration was drawn with.
 *
 * `stops`, when given, is the navigation stop list (`getScrollableDecorations`); each stop's
 * `spec.members` are the decorations grouped into it. A stop holds one tag per contributor, hosted
 * on one of its members. Absent, every decoration keeps its own tag.
 */
export const extractContributorTags = (
	decorations: DecorationSet,
	contributors: ResolvedDiffContributors | undefined,
	activeIndexPos?: { attributionKey?: string; from: number; to: number },
	stops?: ReadonlyArray<Decoration>,
): ContributorTagModel[] => {
	if (!contributors) {
		return [];
	}

	const candidates: TagTarget[] = [];
	for (const decoration of decorations.find(undefined, undefined, isDiffDecorationSpec)) {
		if (!isDiffDecoration(decoration)) {
			continue;
		}

		const { spec } = decoration;
		if (!spec.attributionKey || !TAGGABLE_DECORATION_TYPES.has(spec.decorationType)) {
			continue;
		}
		// Attribution also serves navigation; only supported blocks can host a tag of their own.
		if (
			spec.decorationType === 'block' &&
			spec.nodeName !== undefined &&
			!isTaggableBlockNodeName(spec.nodeName)
		) {
			continue;
		}

		const contributor = contributors[spec.attributionKey];
		if (!contributor) {
			continue;
		}

		candidates.push({ contributor, decoration });
	}

	// The stop each decoration was grouped into. Decorations navigation drops before grouping belong
	// to no stop and get no tag, since no step could reveal it.
	// An explicitly empty list means navigation found no stops, so no tags — not "no stops given".
	const consolidated = isConsolidatedTagHosting() && stops !== undefined;
	const stopOfMember = new Map<string, number>();
	if (consolidated && stops) {
		stops.forEach((stop, index) => {
			const members: Decoration[] = isDiffDecoration(stop) ? (stop.spec.members ?? [stop]) : [];
			members.forEach((member) => {
				if (isDiffDecoration(member)) {
					stopOfMember.set(memberKey(member.spec), index);
				}
			});
		});
	}
	const targets = consolidated
		? candidates.filter(({ decoration }) => stopOfMember.has(memberKey(decoration.spec)))
		: candidates;
	// Keyed by the host tag, not its `diffId`: contributors can share a `diffId`, and each tag must
	// only link the changes folded into it.
	const linkedDiffIds = new Map<TagTarget, string[]>();
	const folded = new Set<TagTarget>();

	/**
	 * A folded target keeps no tag of its own — it becomes a hover target of the host instead.
	 */
	const fold = (host: TagTarget, target: TagTarget): void => {
		folded.add(target);
		const targetDiffId = target.decoration.spec.diffId;
		// A target that already hosts folded tags hands them up, so no hover target is orphaned when
		// one host folds into another.
		const inherited = linkedDiffIds.get(target) ?? [];
		linkedDiffIds.delete(target);
		linkedDiffIds.set(host, [...(linkedDiffIds.get(host) ?? []), targetDiffId, ...inherited]);
	};

	/**
	 * Folds one stop's targets down to its tags. Rules only see the stop's own targets, so a fold never
	 * reaches another stop's decoration (EDITOR-8932). Without stops the whole document is one group
	 * and the per-contributor rule is skipped (`inStop` false).
	 */
	const foldStop = (stopTargets: TagTarget[], inStop: boolean): void => {
		// Candidate hosts, in the order they outrank each other: block, then leading widget, then inline.
		const inlineTargets = stopTargets.filter(
			({ decoration }) => decoration.spec.decorationType === 'inline',
		);
		const blockTargets = stopTargets.filter(
			({ decoration }) => decoration.spec.decorationType === 'block',
		);
		const widgetTargets = stopTargets.filter(
			({ decoration }) => decoration.spec.decorationType === 'widget',
		);

		for (const target of stopTargets) {
			const { decorationType } = target.decoration.spec;
			if (decorationType === 'block') {
				continue;
			}

			// A block outranks both other kinds, so it is tried first.
			const block = blockTargets.find(({ decoration }) =>
				isSameBlockChange(target.decoration, decoration),
			);
			if (block) {
				fold(block, target);
				continue;
			}

			if (decorationType === 'inline') {
				// The deleted half renders in front of this one, so that half captions the change.
				const leadingWidget = widgetTargets.find(
					({ decoration }) =>
						leadsReplacement(decoration) && isSameChange(decoration, target.decoration),
				);
				if (leadingWidget) {
					fold(leadingWidget, target);
				}
				continue;
			}

			// A leading widget keeps its own tag; it was folded into above.
			if (leadsReplacement(target.decoration)) {
				continue;
			}

			const host = inlineTargets.find(({ decoration }) =>
				isSameChange(target.decoration, decoration),
			);
			if (host) {
				fold(host, target);
			}
		}

		// A nested block folds into the outermost one of the same contributor, so nesting adds no tags.
		if (isExperimentEnabled('platform_editor_attributed_version_history')) {
			const blocksByContributor = new Map<string, TagTarget[]>();
			for (const target of blockTargets) {
				const key = target.decoration.spec.attributionKey ?? '';
				blocksByContributor.set(key, [...(blocksByContributor.get(key) ?? []), target]);
			}

			for (const contributorBlocks of blocksByContributor.values()) {
				// Block ranges nest rather than partially overlap, so ascending `from` then descending `to`
				// reaches every block after the ones containing it. A stack of the blocks still open at
				// this position then yields each block's container in one pass, rather than rescanning
				// every block for the widest that contains it.
				const nested = [...contributorBlocks].sort(
					(left, right) =>
						left.decoration.from - right.decoration.from ||
						right.decoration.to - left.decoration.to,
				);
				const open: TagTarget[] = [];

				for (const target of nested) {
					while (
						open.length > 0 &&
						// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
						!containsBlock(open[open.length - 1].decoration, target.decoration)
					) {
						open.pop();
					}
					// Outermost first, so the bottom of the stack is the block the tag survives on.
					if (open.length > 0) {
						// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
						fold(open[0], target);
					}
					open.push(target);
				}
			}
		}

		// One tag per contributor in the stop: remaining members fold into the leader (EDITOR-8971).
		if (inStop) {
			const byContributor = new Map<string, TagTarget[]>();
			for (const target of stopTargets.filter((target) => !folded.has(target))) {
				const key = target.decoration.spec.attributionKey ?? '';
				byContributor.set(key, [...(byContributor.get(key) ?? []), target]);
			}

			for (const members of byContributor.values()) {
				const leader = navigationLeader(members);
				members.filter((target) => target !== leader).forEach((target) => fold(leader, target));
			}
		}
	};

	if (consolidated) {
		const targetsByStop = new Map<number, TagTarget[]>();
		for (const target of targets) {
			const stopIndex = stopOfMember.get(memberKey(target.decoration.spec));
			if (stopIndex === undefined) {
				continue;
			}
			targetsByStop.set(stopIndex, [...(targetsByStop.get(stopIndex) ?? []), target]);
		}

		for (const stopTargets of targetsByStop.values()) {
			foldStop(stopTargets, true);
		}
	} else {
		foldStop(targets, false);

		// One tag per contributor per stop, folding into the leading tag (EDITOR-8971).
		if (stops?.length) {
			const byStopAndContributor = new Map<string, TagTarget[]>();
			for (const target of targets.filter((target) => !folded.has(target))) {
				const stop = owningStop(target, stops);
				if (stop === undefined) {
					continue;
				}
				const key = `${stop.from}-${stop.to}|${target.decoration.spec.attributionKey ?? ''}`;
				byStopAndContributor.set(key, [...(byStopAndContributor.get(key) ?? []), target]);
			}

			for (const members of byStopAndContributor.values()) {
				const leader = navigationLeader(members);
				members.filter((target) => target !== leader).forEach((target) => fold(leader, target));
			}
		}
	}

	const surviving = targets.filter((target) => !folded.has(target));
	const activeTarget =
		activeIndexPos === undefined ? undefined : resolveActiveTarget(surviving, activeIndexPos);
	return surviving.map((target) => {
		const {
			contributor,
			decoration: { spec },
		} = target;
		const connected = contributor.connectedToKey
			? contributors[contributor.connectedToKey]
			: undefined;
		const connectedContributor = connected ? toTagContributor(connected) : undefined;
		const linked = linkedDiffIds.get(target);
		// Only the navigated tag reveals; with no active range, the decoration's own state stands.
		const isActive = activeIndexPos === undefined ? spec.isActive : target === activeTarget;

		return {
			contributor: toTagContributor(contributor),
			diffId: spec.diffId,
			...(connectedContributor ? { connectedContributor } : {}),
			...(spec.colorScheme ? { colorScheme: spec.colorScheme } : {}),
			...(isActive !== undefined ? { isActive } : {}),
			...(spec.isInserted !== undefined ? { isInserted: spec.isInserted } : {}),
			...(linked ? { linkedDiffIds: linked } : {}),
		};
	});
};
