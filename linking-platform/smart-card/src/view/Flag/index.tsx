/* eslint-disable @atlaskit/volt-strict-mode/no-multiple-exports -- exports reassign shared mutable module local(s) [flagGroupState, pendingFirstRender, root]; splitting would fork the singleton and is forbidden by TS2632 */
/**
 * Smart Link flag module — imperative singleton pattern.
 *
 * ## Why not a React context provider?
 *
 * The natural approach would be to render a `<FlagProvider>` inside the Card
 * component tree, managing flag state via React context. This was the original
 * implementation. However, it caused a critical bug:
 *
 * When a parent component of smart card changed, either swap or unmount,
 * it unmounts the entire card subtree including `FlagsProvider`.
 * Any flag that was visible at that moment is instantly destroyed and lost.
 *
 * ## Why an injected React root?
 *
 * This module manages a persistent `FlagGroup` at `document.body` via its own
 * `createRoot` — completely independent of any card component tree. The root is created
 * lazily on the first `showFlag` call and kept alive indefinitely, re-rendering with
 * the current flags array on every change.
 *
 * Benefits:
 * - Flags survive any card unmount/remount cycle
 * - No provider needed anywhere in the component tree
 * - Works identically for all card paths (Card, CardSSR)
 * - Same pattern as `EmbedModal/utils.tsx` but for a persistent group
 *
 * Usage: import `showFlag` and call it directly — no provider needed.
 */

import React from 'react';
import { flushSync } from 'react-dom';

import { createRoot, type Root } from 'react-dom/client';
import { IntlProvider } from 'react-intl';

import AutoDismissFlag from '@atlaskit/flag/auto-dismiss-flag';
import FlagGroup from '@atlaskit/flag/flag-group';
import type { FlagProps } from '@atlaskit/flag/types';

import AIPrism from '../common/ai-prism';

const FLAG_GROUP_MOUNT_POINT_ID = 'smart-link-flags-mount';

// ---------------------------------------------------------------------------
// Module-level singleton state
// Lives for the entire page session — independent of any React component tree.
//
// The sequence:
// 1. ensureRoot()
//    └── flushSync(() => root.render(<empty FlagGroup>))
//        └── ExitingPersistence mounts with appear=false
//        └── pendingFirstRender = true
//
// 2. showFlag() detects pendingFirstRender=true
//    └── pendingFirstRender = false
//    └── setTimeout(0, () => renderToRoot())
//        ← deferred: runs AFTER useEffect fires
//
// 3. [async] ExitingPersistence's useEffect fires
//    └── appear flips false → true
//
// 4. [async] setTimeout(0) fires → renderToRoot()
//    └── FlagGroup receives flag as new child
//    └── ExitingPersistence sees new child with appear=true → ANIMATES
// ---------------------------------------------------------------------------
type FlagContent = {
	content: React.ReactElement;
	id: FlagProps['id'];
	onDismiss: () => void;
};

let flagGroupState: (FlagProps | FlagContent)[] = [];
const connectPresentations = new Set<React.ReactElement>();
let root: Root | null = null;
// True after ensureRoot() creates a new root but before ExitingPersistence's useEffect
// has flipped `appear` to true. While pending, the first renderToRoot is deferred via
// setTimeout so that the enter animation fires correctly.
let pendingFirstRender = false;

const removeFlag = (id: string | number) => {
	const remaining = flagGroupState.filter((flag) => flag.id !== id);
	if (remaining.length !== flagGroupState.length) {
		flagGroupState = remaining;
		renderToRoot();
	}
};

const dismissFlag = (id: FlagProps['id']) => {
	const flag = flagGroupState.find((flag) => flag.id === id);
	removeFlag(id);
	if (flag && 'content' in flag) {
		flag.onDismiss();
	}
};

const renderToRoot = () => {
	if (!root) {
		return;
	}

	root.render(
		<IntlProvider locale="en">
			<FlagGroup onDismissed={dismissFlag}>
				{flagGroupState.map((flagProps) => {
					if ('content' in flagProps) {
						return React.cloneElement(flagProps.content, { key: flagProps.id });
					}
					return (
						<AIPrism borderRadius={'large'} isVisible={true} key={flagProps.id}>
							<AutoDismissFlag {...flagProps} key={flagProps.id} />
						</AIPrism>
					);
				})}
			</FlagGroup>
			{Array.from(connectPresentations)}
		</IntlProvider>,
	);
};

const ensureRoot = (mountSynchronously: boolean) => {
	if (root !== null || typeof document === 'undefined') {
		return;
	}

	let container = document.getElementById(FLAG_GROUP_MOUNT_POINT_ID);
	if (!container) {
		container = document.createElement('div');
		container.id = FLAG_GROUP_MOUNT_POINT_ID;
		document.body.appendChild(container);
	}

	root = createRoot(container);

	const locale = typeof navigator !== 'undefined' ? navigator.language || 'en' : 'en';

	// Render an empty FlagGroup immediately so React has a "before" state to diff against.
	// Without this, the first flag has no previous render to compare to — React mounts it
	// directly and the FlagGroup animation library sees it as "already present" rather than
	// "just entered", skipping the slide-in animation.
	// Subsequent flags always have the previous (possibly empty) render to diff against,
	// which is why they animate correctly.
	const renderEmptyFlagGroup = () =>
		root!.render(
			<IntlProvider locale={locale}>
				<FlagGroup onDismissed={dismissFlag} />
			</IntlProvider>,
		);

	// Mount ExitingPersistence in an empty state before queuing the first flag's animation.
	if (mountSynchronously) {
		try {
			flushSync(renderEmptyFlagGroup);
		} catch {
			renderEmptyFlagGroup();
		}
	} else {
		// Connect flags register from an effect, where flushSync cannot force a commit.
		renderEmptyFlagGroup();
	}
	pendingFirstRender = true;
};

const registerFlag = (flag: FlagProps | FlagContent) => {
	const index = flagGroupState.findIndex(({ id }) => id === flag.id);
	if (index === -1) {
		flagGroupState = [flag, ...flagGroupState];
	} else {
		flagGroupState = flagGroupState.map((existing, i) => (i === index ? flag : existing));
	}

	ensureRoot(!('content' in flag));

	if (pendingFirstRender) {
		// Give the empty FlagGroup time to mount so the first flag can animate in.
		pendingFirstRender = false;
		setTimeout(() => {
			renderToRoot();
		}, 0);
	} else {
		renderToRoot();
	}
};

/** Register or update Connect content in the standalone Smart Links flag group. */
export const showFlagContent = (flag: FlagContent): (() => void) => {
	registerFlag(flag);
	return () => removeFlag(flag.id);
};

/** Hosts without a SmartCardProvider use the existing standalone flag root. */
export const mountConnectAuthFlag = (flag: React.ReactElement): (() => void) => {
	connectPresentations.add(flag);
	ensureRoot(false);
	renderToRoot();
	return () => {
		if (connectPresentations.delete(flag)) {
			renderToRoot();
		}
	};
};

/**
 * Show a flag notification. The FlagGroup root is created lazily on first call
 * and persists for the lifetime of the page — it is never torn down by card unmounts.
 *
 * If a flag with the same `id` already exists it is replaced in-place (idempotent).
 */
type ShowFlagOptions = Omit<FlagProps, 'id'> & { id?: FlagProps['id'] };
export const showFlag = (options: ShowFlagOptions): void => {
	registerFlag({
		...options,
		id: options.id || crypto.randomUUID(),
	});
};

/**
 * Resets all module-level singleton state and removes the DOM container.
 *
 * Only intended for use in tests — do not call in production code.
 * The `_` prefix signals this is a test-only utility.
 *
 * Why exported from this file rather than a separate test helper:
 * This module manages private `let` variables (`flagsState`, `root`, etc.) that cannot
 * be accessed from outside the module closure. Exporting a reset function is the only
 * clean way to reset them without using `jest.resetModules()` (which requires all tests
 * to use `require()` instead of top-level imports and is significantly slower).
 */
export const _resetFlagsForTesting = (): void => {
	connectPresentations.clear();
	flagGroupState = [];
	pendingFirstRender = false;
	if (root) {
		root.unmount();
		root = null;
	}
	if (typeof document !== 'undefined') {
		document.getElementById(FLAG_GROUP_MOUNT_POINT_ID)?.remove();
	}
};
