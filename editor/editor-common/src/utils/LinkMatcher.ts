import type { Match } from '@atlaskit/adf-schema/url';
import { linkify } from '@atlaskit/adf-schema/url';

import { DONTLINKIFY_REGEXP } from './hyperlink';

/* eslint-enable require-unicode-regexp */
/**
 * Instance of class LinkMatcher are used in autoformatting in place of Regex.
 * Hence it has been made similar to regex with an exec method.
 * Extending it directly from class Regex was introducing some issues, thus that has been avoided.
 */
export class LinkMatcher {
	static create(): RegExp {
		class LinkMatcherRegex {
			exec(str: string): Match | null {
				const stringsBySpace = str.slice(0, str.length - 1).split(' ');
				const lastStringBeforeSpace = stringsBySpace[stringsBySpace.length - 1];
				// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
				const isLastStringValid = lastStringBeforeSpace.length > 0;

				if (!str.endsWith(' ') || !isLastStringValid) {
					return null;
				}

				// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
				if (DONTLINKIFY_REGEXP.test(lastStringBeforeSpace)) {
					return null;
				}

				// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
				const links: null | Match[] = linkify.match(lastStringBeforeSpace);
				if (!links || links.length === 0) {
					return null;
				}
				const lastMatch = links[links.length - 1];
				// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
				const lastLink: Match = links[links.length - 1];

				// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
				lastLink.input = str.substring(lastMatch.index);
				lastLink.length = lastLink.lastIndex - lastLink.index + 1;
				// @ts-expect-error TS18048,TS2345 (FUN-1770 migration; preserve existing behavior)
				lastLink.index = str.lastIndexOf(lastStringBeforeSpace) + lastMatch.index;

				return lastLink;
			}
		}

		return new LinkMatcherRegex() as RegExp;
	}
}
