import { DROPPED_PARAM_VALUE } from '../params/constants';
import { LINK_DRAFT_CONTENT_KEYS } from './linkDraftContentKeys';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MAX_DAYS_UNTIL_EXPIRY = 90;

const ENTRY_ID_SHAPE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const EXPIRY_SHAPE = /^(\d{4})-(\d{2})-(\d{2})$/;
// A mention needs an `@`. A slash command is a `/` at the start of a word.
const MENTION_OR_SLASH_COMMAND = /@|(^|\s)\//;
// Characters a reviewer cannot see or tell apart: control, format and private-use characters,
// line and paragraph separators, every code point Unicode marks as default ignorable (zero-width
// and directional marks, variation selectors, fillers, tag characters), the narrow no-break
// space, and a surrogate that is not part of a pair.
const INVISIBLE_OR_LINE_BREAK =
	/[\p{Cc}\p{Cf}\p{Cs}\p{Co}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}\u202F]/u;

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null && !Array.isArray(value);

const hasOnlyKeys = (value: Record<string, unknown>, keys: readonly string[]): boolean =>
	Object.keys(value).every((key) => keys.includes(key));

const getPromptProblem = (prompt: unknown): string | undefined => {
	if (typeof prompt !== 'string' || prompt.length === 0) {
		return 'promptMissing';
	}
	if (prompt !== prompt.trim() || prompt === DROPPED_PARAM_VALUE) {
		return 'promptNotUsable';
	}
	if (INVISIBLE_OR_LINE_BREAK.test(prompt)) {
		return 'promptHasInvisibleCharacter';
	}
	if (MENTION_OR_SLASH_COMMAND.test(prompt)) {
		return 'promptHasMentionOrSlashCommand';
	}
	return undefined;
};

// A skill or a mode is compared as an exact value, so it has to be one a reviewer can read.
const isUsableValue = (value: unknown): boolean =>
	typeof value === 'string' &&
	value.length > 0 &&
	value === value.trim() &&
	value !== DROPPED_PARAM_VALUE &&
	!INVISIBLE_OR_LINE_BREAK.test(value);

const getLinkProblem = (link: unknown): string | undefined => {
	// A parameter this list does not compare must not be dropped silently.
	if (!isRecord(link) || !hasOnlyKeys(link, LINK_DRAFT_CONTENT_KEYS)) {
		return 'linkInvalid';
	}
	const promptProblem = getPromptProblem(link.rovoChatPrompt);
	if (promptProblem) {
		return promptProblem;
	}
	if ('rovoChatSkill' in link && !isUsableValue(link.rovoChatSkill)) {
		return 'skillNotUsable';
	}
	if ('rovoChatMode' in link && !isUsableValue(link.rovoChatMode)) {
		return 'modeNotUsable';
	}
	return undefined;
};

// The first millisecond after the entry's last day, or undefined when the date is not a real one.
const getExpiryEnd = (expires: unknown): number | undefined => {
	const match = typeof expires === 'string' ? EXPIRY_SHAPE.exec(expires) : null;
	if (!match) {
		return undefined;
	}
	const [year, month, day] = match.slice(1).map(Number);
	// @ts-expect-error - TS18048/TS2769 - Multiple new diagnostics on this line: TS18048, TS2769.
	const start = Date.UTC(year, month - 1, day);
	const date = new Date(start);
	// Date.UTC rolls an impossible date, such as 31 February, over into the next month.
	// @ts-expect-error - TS18048 - Value is possibly undefined.
	if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
		return undefined;
	}
	return start + MS_PER_DAY;
};

/**
 * Why Chat ignores an entry, or undefined when it can approve a draft at the given time. The
 * reason is for tests and reviews. Chat acts only on whether there is one.
 */
export const getApprovedLinkDraftEntryProblem = (
	entry: unknown,
	now: number,
): string | undefined => {
	if (!isRecord(entry)) {
		return 'notAnEntry';
	}
	// A field this check does not know, such as an audience rule, must not be dropped silently.
	if (!hasOnlyKeys(entry, ['id', 'expires', 'links'])) {
		return 'unknownField';
	}
	const { id, expires, links } = entry;
	if (typeof id !== 'string' || id.length > 64 || !ENTRY_ID_SHAPE.test(id)) {
		return 'idInvalid';
	}
	const expiryEnd = getExpiryEnd(expires);
	if (expiryEnd === undefined) {
		return 'expiryInvalid';
	}
	if (now >= expiryEnd) {
		return 'expired';
	}
	if (expiryEnd - MS_PER_DAY > now + MAX_DAYS_UNTIL_EXPIRY * MS_PER_DAY) {
		return 'expiryTooFarAway';
	}
	if (!Array.isArray(links) || links.length === 0) {
		return 'linksMissing';
	}
	for (const link of links) {
		const linkProblem = getLinkProblem(link);
		if (linkProblem) {
			return linkProblem;
		}
	}
	return undefined;
};
