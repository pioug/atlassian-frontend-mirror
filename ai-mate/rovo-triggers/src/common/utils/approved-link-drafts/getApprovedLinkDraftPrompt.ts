import {
	APPROVED_LINK_DRAFTS,
	type ApprovedLinkDraftEntry,
	type ApprovedLinkDraftLink,
} from './approvedLinkDrafts';
import { getApprovedLinkDraftEntryProblem } from './getApprovedLinkDraftEntryProblem';
import { type LinkDraftInput, readLinkDraftContent } from './readLinkDraftContent';

// The same content parameters with the same values, code point for code point: no case folding,
// normalization or trimming. The entry check leaves an approved link nothing but content.
const isSameLink = (approved: ApprovedLinkDraftLink, launched: ApprovedLinkDraftLink): boolean => {
	const keys = Object.keys(approved) as (keyof ApprovedLinkDraftLink)[];
	return (
		keys.length === Object.keys(launched).length &&
		keys.every((key) => approved[key] === launched[key])
	);
};

/**
 * The approved wording for a launch's draft, or undefined when the draft keeps its review banner.
 *
 * `source` is the launch's original input, read before any of it is cleaned up or converted, and
 * `prompt` is the prompt the launch will insert. The wording is returned from the entry, so the
 * caller inserts what was reviewed. The rules are in `approvedLinkDrafts.ts`.
 *
 * No gate or rollout control is read here.
 */
export const getApprovedLinkDraftPrompt = (
	source: LinkDraftInput,
	prompt: string | undefined,
	now: number = Date.now(),
	entries: readonly ApprovedLinkDraftEntry[] = APPROVED_LINK_DRAFTS,
): string | undefined => {
	if (typeof prompt !== 'string' || !Array.isArray(entries)) {
		return undefined;
	}
	const content = readLinkDraftContent(source);
	if (!content) {
		return undefined;
	}
	// The launch inserts `prompt`, so that is the wording compared with the list.
	const launched: ApprovedLinkDraftLink = { ...content, rovoChatPrompt: prompt };
	const usable: ApprovedLinkDraftEntry[] = entries.filter(
		(entry) => getApprovedLinkDraftEntryProblem(entry, now) === undefined,
	);
	const matches: string[] = [];
	usable.forEach((entry) => {
		// An id names one entry, so that removing the entry withdraws its approval.
		if (usable.some((other) => other !== entry && other.id === entry.id)) {
			return;
		}
		entry.links.forEach((approved) => {
			if (isSameLink(approved, launched)) {
				matches.push(approved.rovoChatPrompt);
			}
		});
	});
	// The same link approved twice is ambiguous: removing one entry would not withdraw it.
	return matches.length === 1 ? matches[0] : undefined;
};
