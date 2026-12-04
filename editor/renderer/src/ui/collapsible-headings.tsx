import React, { startTransition, useCallback, useEffect, useMemo, useState } from 'react';

import { bind } from 'bind-event-listener';
import isEqual from 'lodash/isEqual';

import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import {
	COLLAPSED_CONTENT_OWNERS_ATTRIBUTE,
	getCollapsedContentOwners,
	getOwnedRendererDocuments,
	reconcileCollapsedHeadingContent,
} from './collapsible-headings-dom';
import { buildTopLevelHeadingSections } from './collapsible-headings-section-model';

export type CollapsibleHeadingsController = {
	canCollapse: (headingPos: number) => boolean;
	collapse: (headingPos: number) => void;
	expand: (headingPos: number) => void;
	expandContainingPosition: (position: number) => void;
	expandMany: (headingPositions: Iterable<number>) => void;
	isCollapsed: (headingPos: number) => boolean;
	toggle: (headingPos: number) => void;
};

export type CollapsibleHeading = {
	isCollapsed: boolean;
	toggle: () => void;
};

type CollapsibleHeadingsContextValue = {
	/** Null until the post-mount browser support check passes. */
	controller: CollapsibleHeadingsController | null;
	/** Known from the first (SSR) render, so markup that depends on it matches on server and client. */
	isEnabled: boolean;
};

const CollapsibleHeadingsContext = React.createContext<CollapsibleHeadingsContextValue>({
	controller: null,
	isEnabled: false,
});
const emptyCollapsedHeadings = new Set<number>();

function isSameDocument(currentDocument?: PMNode, nextDocument?: PMNode): boolean {
	if (currentDocument === nextDocument) {
		return true;
	}
	if (!currentDocument || !nextDocument) {
		return false;
	}
	// Node.eq compares node-type identity. The shared schema cache can be evicted by another
	// renderer, producing different node types for identical content on the next render.
	return currentDocument.type.schema === nextDocument.type.schema
		? currentDocument.eq(nextDocument)
		: isEqual(currentDocument.toJSON(), nextDocument.toJSON());
}

function supportsHiddenUntilFound(rendererRef: React.RefObject<HTMLDivElement>): boolean {
	const body = rendererRef.current?.ownerDocument.body;
	return body ? 'onbeforematch' in body : false;
}

/** Provides collapse state and synchronizes hidden top-level renderer content. */
export function CollapsibleHeadingsProvider({
	children,
	isEnabled,
	pmDocument,
	rendererRef,
}: {
	children: React.ReactNode;
	isEnabled: boolean;
	pmDocument?: PMNode;
	rendererRef: React.RefObject<HTMLDivElement>;
}): React.JSX.Element {
	const [isBrowserFindSupported, setIsBrowserFindSupported] = useState(false);
	const [state, setState] = useState<{
		pmDocument?: PMNode;
		positions: Set<number>;
	}>({ pmDocument, positions: new Set() });
	const originalHiddenAttributes = React.useRef(new WeakMap<HTMLElement, string | null>()).current;
	const sections = useMemo(() => buildTopLevelHeadingSections(pmDocument), [pmDocument]);
	const allowEmptySections = isExperimentEnabled('platform_editor_empty_section_toggle');
	const collapsibleSectionPositions = useMemo(
		() =>
			new Set(
				sections
					.filter((section) => allowEmptySections || section.contentFrom < section.to)
					.map((section) => section.headingPos),
			),
		[sections, allowEmptySections],
	);
	const isCurrentDocument = isSameDocument(state.pmDocument, pmDocument);
	const collapsedHeadings = isCurrentDocument ? state.positions : emptyCollapsedHeadings;
	const isActive = isEnabled && isBrowserFindSupported && Boolean(pmDocument);

	useEffect(() => {
		const isSupported = isEnabled && supportsHiddenUntilFound(rendererRef);
		if (fg('platform_editor_collapsible_headings_vc_fix')) {
			// Low priority so this update never forces still-dehydrated boundaries under the
			// renderer to hydrate synchronously (or fall back to client rendering).
			startTransition(() => {
				setIsBrowserFindSupported(isSupported);
			});
		} else {
			setIsBrowserFindSupported(isSupported);
		}
	}, [isEnabled, rendererRef]);

	const updateCollapsedHeadings = useCallback(
		(update: (positions: Set<number>) => boolean) => {
			setState((currentState) => {
				const isStillCurrentDocument = isSameDocument(currentState.pmDocument, pmDocument);
				const positions = new Set(
					isStillCurrentDocument ? currentState.positions : emptyCollapsedHeadings,
				);
				if (!update(positions)) {
					return isStillCurrentDocument ? currentState : { pmDocument, positions };
				}
				return { pmDocument, positions };
			});
		},
		[pmDocument],
	);

	const collapse = useCallback(
		(headingPos: number) => {
			if (!collapsibleSectionPositions.has(headingPos)) {
				return;
			}
			updateCollapsedHeadings((positions) => {
				if (positions.has(headingPos)) {
					return false;
				}
				positions.add(headingPos);
				return true;
			});
		},
		[collapsibleSectionPositions, updateCollapsedHeadings],
	);

	const expand = useCallback(
		(headingPos: number) => {
			updateCollapsedHeadings((positions) => positions.delete(headingPos));
		},
		[updateCollapsedHeadings],
	);

	const expandMany = useCallback(
		(headingPositions: Iterable<number>) => {
			const positionsToExpand = new Set(headingPositions);
			updateCollapsedHeadings((positions) => {
				let didChange = false;
				positionsToExpand.forEach((headingPos) => {
					didChange = positions.delete(headingPos) || didChange;
				});
				return didChange;
			});
		},
		[updateCollapsedHeadings],
	);

	const expandContainingPosition = useCallback(
		(position: number) => {
			expandMany(
				sections
					.filter((section) => position >= section.contentFrom && position < section.to)
					.map((section) => section.headingPos),
			);
		},
		[expandMany, sections],
	);

	const toggle = useCallback(
		(headingPos: number) => {
			if (!collapsibleSectionPositions.has(headingPos)) {
				return;
			}
			updateCollapsedHeadings((positions) => {
				if (positions.has(headingPos)) {
					positions.delete(headingPos);
				} else {
					positions.add(headingPos);
				}
				return true;
			});
		},
		[collapsibleSectionPositions, updateCollapsedHeadings],
	);

	const controller = useMemo<CollapsibleHeadingsController | null>(
		() =>
			isActive
				? {
						canCollapse: (headingPos) => collapsibleSectionPositions.has(headingPos),
						collapse,
						expand,
						expandContainingPosition,
						expandMany,
						isCollapsed: (headingPos) => collapsedHeadings.has(headingPos),
						toggle,
					}
				: null,
		[
			collapse,
			collapsedHeadings,
			collapsibleSectionPositions,
			expand,
			expandContainingPosition,
			expandMany,
			isActive,
			toggle,
		],
	);

	const isEnabledForDocument =
		fg('platform_editor_collapsible_headings_vc_fix') && isEnabled && Boolean(pmDocument);
	const contextValue = useMemo<CollapsibleHeadingsContextValue>(
		() => ({ controller, isEnabled: isEnabledForDocument }),
		[controller, isEnabledForDocument],
	);

	useEffect(() => {
		const rendererRoot = rendererRef.current;
		if (!rendererRoot) {
			return;
		}

		const positions = isActive ? collapsedHeadings : emptyCollapsedHeadings;
		const sync = () =>
			reconcileCollapsedHeadingContent({
				collapsedHeadings: positions,
				originalHiddenAttributes,
				rendererRoot,
				sections,
			});
		sync();

		if (!isActive || positions.size === 0) {
			return;
		}

		const rendererDocuments = getOwnedRendererDocuments(rendererRoot);
		const rendererDocumentSet = new Set(rendererDocuments);
		const handleBeforeMatch = (event: Event) => {
			const target = event.target;
			const HTMLElementConstructor = rendererRoot.ownerDocument.defaultView?.HTMLElement;
			if (!HTMLElementConstructor || !(target instanceof HTMLElementConstructor)) {
				return;
			}

			const collapsedContent = target.closest<HTMLElement>(
				`[${COLLAPSED_CONTENT_OWNERS_ATTRIBUTE}]`,
			);
			if (!collapsedContent) {
				return;
			}
			const rendererDocument = collapsedContent.closest<HTMLElement>('.ak-renderer-document');
			if (!rendererDocument || !rendererDocumentSet.has(rendererDocument)) {
				return;
			}
			expandMany(getCollapsedContentOwners(collapsedContent));
		};

		const unbindBeforeMatchListeners = rendererDocuments.map((rendererDocument) =>
			bind(rendererDocument, {
				type: 'beforematch',
				listener: handleBeforeMatch,
				options: { capture: true },
			}),
		);

		const observer =
			typeof MutationObserver === 'undefined' ? undefined : new MutationObserver(sync);
		rendererDocuments.forEach((rendererDocument) => {
			observer?.observe(rendererDocument, { childList: true });
		});

		return () => {
			observer?.disconnect();
			unbindBeforeMatchListeners.forEach((unbindBeforeMatch) => unbindBeforeMatch());
		};
	}, [collapsedHeadings, expandMany, isActive, originalHiddenAttributes, rendererRef, sections]);

	useEffect(
		() => () => {
			const rendererRoot = rendererRef.current;
			if (rendererRoot) {
				reconcileCollapsedHeadingContent({
					collapsedHeadings: emptyCollapsedHeadings,
					originalHiddenAttributes,
					rendererRoot,
					sections: [],
				});
			}
		},
		[originalHiddenAttributes, rendererRef],
	);

	return (
		<CollapsibleHeadingsContext.Provider value={contextValue}>
			{children}
		</CollapsibleHeadingsContext.Provider>
	);
}

/**
 * Returns whether a top-level heading should reserve the collapsible heading wrapper layout.
 * Stable between SSR and hydration, so applying styles from it causes no post-hydration mutation.
 */
export function useIsCollapsibleHeadingsEnabled(isTopLevel: boolean): boolean {
	return React.useContext(CollapsibleHeadingsContext).isEnabled && isTopLevel;
}

/** Returns collapse state for a top-level heading when the provider is enabled. */
export function useCollapsibleHeading(
	startPos: number,
	isTopLevel: boolean,
): CollapsibleHeading | null {
	const context = React.useContext(CollapsibleHeadingsContext).controller;
	const contextToggle = context?.toggle;
	const isCollapsible = Boolean(context && isTopLevel && context.canCollapse(startPos));
	const isCollapsed = Boolean(isCollapsible && context?.isCollapsed(startPos));
	const toggle = useCallback(() => contextToggle?.(startPos), [contextToggle, startPos]);

	return useMemo(
		() => (isCollapsible ? { isCollapsed, toggle } : null),
		[isCollapsed, isCollapsible, toggle],
	);
}

/** Returns the collapse controller for integrations such as renderer Find. */
export function useCollapsibleHeadingsController(): CollapsibleHeadingsController | null {
	return React.useContext(CollapsibleHeadingsContext).controller;
}
