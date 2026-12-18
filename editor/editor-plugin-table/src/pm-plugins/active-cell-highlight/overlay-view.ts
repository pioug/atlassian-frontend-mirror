import { bind } from 'bind-event-listener';
import type { UnbindFn } from 'bind-event-listener';

import type { EditorState } from '@atlaskit/editor-prosemirror/state';
import { findParentNode } from '@atlaskit/editor-prosemirror/utils';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';

import { TableCssClassName as ClassName } from '../../types';

const findTable = findParentNode((node) => node.type.spec.tableRole === 'table');

const CORNER_TL_ATTR = 'data-corner-tl';
const CORNER_TR_ATTR = 'data-corner-tr';
const CORNER_BL_ATTR = 'data-corner-bl';
const CORNER_BR_ATTR = 'data-corner-br';
const STICKY_ATTR = 'data-sticky';

/**
 * The legacy `::after` highlight is inset `-1px` from the cell's padding box. With collapsed 1px
 * borders, each cell's border box already holds half of every shared border, so that box is the
 * cell rect grown by 0.5px. Cells on the table's bottom edge hold no bottom border, so the legacy
 * box reaches a full 1px below them (measured in Chromium).
 */
const CELL_OUTSET = 0.5;
const TABLE_BOTTOM_CELL_OUTSET = 1;

const STICKY_ROW_SELECTOR = `tr.${ClassName.NATIVE_STICKY}, tr.sticky`;
const ACTIVE_STICKY_ROW_SELECTOR = `tr.${ClassName.NATIVE_STICKY}.${ClassName.NATIVE_STICKY_ACTIVE}, tr.sticky`;

/**
 * `offsetWidth`/`offsetHeight` are the layout border box rounded to an integer, so they can sit up
 * to 0.5px from the ResizeObserver's border-box size without the cell having resized. A full pixel
 * of tolerance keeps the unchanged case from ever being read as a resize.
 */
const SIZE_TOLERANCE = 1;

const syncBoolAttr = (el: HTMLElement, attr: string, active: boolean): void => {
	if (active) {
		if (!el.hasAttribute(attr)) {
			el.setAttribute(attr, 'true');
		}
	} else if (el.hasAttribute(attr)) {
		el.removeAttribute(attr);
	}
};

/**
 * Renders the active-cell highlight as a single floating sibling `<div>` inside
 * `.pm-table-wrapper` (outside `<table>`), so moving the cursor between cells
 * never mutates `<td>`/`<th>` or triggers whole-table layout/repaint.
 */
export class ActiveCellHighlightOverlayView {
	private readonly view: EditorView;
	private readonly getPluginState: (state: EditorState) => { cellPos: number } | undefined;
	private overlay: HTMLDivElement | null = null;
	private wrapper: HTMLElement | null = null;
	private cellDom: HTMLElement | null = null;
	private resizeObserver: ResizeObserver | null = null;
	private skipNextResizeNotification = false;
	private unbindScroll: UnbindFn | null = null;
	private rafId: number | null = null;
	private isHidden = true;
	private lastLeft = Number.NaN;
	private lastTop = Number.NaN;
	private lastWidth = Number.NaN;
	private lastHeight = Number.NaN;
	/**
	 * Layout border-box size of the active cell when the overlay was last positioned. Kept in
	 * layout units (not the client rect) so it stays comparable with ResizeObserver sizes under
	 * ancestor transforms or zoom.
	 */
	private measuredCellWidth = Number.NaN;
	private measuredCellHeight = Number.NaN;

	constructor(
		view: EditorView,
		getPluginState: (state: EditorState) => { cellPos: number } | undefined,
	) {
		this.view = view;
		this.getPluginState = getPluginState;
		this.sync(false);
	}

	update(view: EditorView, prevState: EditorState): void {
		const prev = this.getPluginState(prevState);
		const next = this.getPluginState(view.state);
		const docChanged = prevState.doc !== view.state.doc;
		const needsInitialMount =
			next !== undefined &&
			next.cellPos !== -1 &&
			(!this.overlay || this.isHidden || !this.overlay.isConnected);

		if (prev === next && !docChanged && !needsInitialMount) {
			return;
		}

		if (
			docChanged &&
			!needsInitialMount &&
			prev &&
			next &&
			prev.cellPos !== -1 &&
			next.cellPos !== -1 &&
			this.cellDom !== null
		) {
			const currentCellDom = this.resolveCellDom(next.cellPos);
			if (currentCellDom === this.cellDom) {
				// Typing in the active cell or edits earlier in the document that keep the
				// same <td> DOM in place: avoid synchronous getBoundingClientRect() while
				// layout is dirty. ResizeObserver updates the overlay if the cell or table
				// resizes; only schedule a rAF refresh for edits inside the table that
				// changed structure, cell attrs, or content outside this cell.
				if (this.needsDeferredRefresh(prevState, view.state, prev.cellPos, next.cellPos)) {
					this.scheduleRefresh();
				}
				return;
			}
		}

		this.sync(docChanged);
	}

	destroy(): void {
		this.cancelScheduledRefresh();
		this.detachScrollListener();
		this.disconnectResizeObserver();
		this.overlay?.remove();
		this.overlay = null;
		this.wrapper = null;
		this.cellDom = null;
	}

	private resolveCellDom(cellPos: number): HTMLElement | null {
		if (cellPos === -1) {
			return null;
		}
		try {
			const dom = this.view.nodeDOM(cellPos);
			return dom instanceof HTMLElement ? dom : null;
		} catch {
			return null;
		}
	}

	private needsDeferredRefresh(
		prevState: EditorState,
		nextState: EditorState,
		prevCellPos: number,
		nextCellPos: number,
	): boolean {
		const prevCell = prevState.doc.nodeAt(prevCellPos);
		const nextCell = nextState.doc.nodeAt(nextCellPos);
		if (!prevCell || !nextCell) {
			return true;
		}
		if (prevCell.attrs !== nextCell.attrs) {
			return true;
		}
		const prevTable = findTable(prevState.selection);
		const nextTable = findTable(nextState.selection);
		if (prevTable?.node === nextTable?.node) {
			return false;
		}
		if (prevCell.content === nextCell.content) {
			return true;
		}
		if (
			prevTable?.node.childCount !== nextTable?.node.childCount ||
			prevTable?.node.firstChild?.childCount !== nextTable?.node.firstChild?.childCount
		) {
			return true;
		}
		return false;
	}

	private ensureOverlay(): HTMLDivElement {
		if (!this.overlay) {
			const el = this.view.dom.ownerDocument.createElement('div');
			el.className = ClassName.ACTIVE_CELL_OVERLAY;
			el.setAttribute('aria-hidden', 'true');
			el.setAttribute('contenteditable', 'false');
			this.overlay = el;
		}
		return this.overlay;
	}

	private sync(docChanged: boolean, allowRetry = true): void {
		const cellPos = this.getPluginState(this.view.state)?.cellPos ?? -1;
		const nextCellDom = this.resolveCellDom(cellPos);
		const nextWrapper =
			nextCellDom?.closest<HTMLElement>(`.${ClassName.TABLE_NODE_WRAPPER}`) ?? null;

		if (!nextCellDom || !nextWrapper || !nextCellDom.isConnected || !nextWrapper.isConnected) {
			this.cellDom = null;
			this.wrapper = null;
			this.cancelScheduledRefresh();
			this.detachScrollListener();
			this.disconnectResizeObserver();
			this.hideOverlay();
			// ReactNodeView portals mount `.pm-table-wrapper` asynchronously after EditorView
			// construction. If a cell is active but its wrapper is not yet in the DOM, retry once on rAF.
			if (allowRetry && cellPos !== -1) {
				this.scheduleRetrySync();
			}
			return;
		}

		this.cancelScheduledRefresh();

		const cellChanged = nextCellDom !== this.cellDom;
		const wrapperChanged = nextWrapper !== this.wrapper;
		this.cellDom = nextCellDom;
		this.wrapper = nextWrapper;

		const overlay = this.ensureOverlay();
		if (overlay.parentElement !== nextWrapper) {
			// Append after <table> so wrapper.firstChild remains <table> (preserving TableView.ignoreMutation).
			nextWrapper.appendChild(overlay);
			this.resetCachedGeometry();
		}

		if (cellChanged || wrapperChanged) {
			this.observeActiveTargets(nextCellDom, nextWrapper);
		}

		this.syncScrollListener(nextCellDom);
		this.syncAttributes(nextCellDom, overlay);
		this.positionOverlay(nextCellDom, nextWrapper, overlay);

		// Structural doc edits may update cell data-reaches-* attrs or layout on the next rAF
		// (e.g. RoundedTableEdges.handleUpdate). Schedule one follow-up refresh to stay in sync.
		if (docChanged) {
			this.scheduleRefresh();
		}
	}

	private hideOverlay(): void {
		if (this.overlay && !this.isHidden) {
			this.overlay.style.display = 'none';
			this.isHidden = true;
		}
	}

	private showOverlay(overlay: HTMLDivElement): void {
		if (this.isHidden) {
			overlay.style.display = '';
			this.isHidden = false;
		}
	}

	private resetCachedGeometry(): void {
		this.lastLeft = Number.NaN;
		this.lastTop = Number.NaN;
		this.lastWidth = Number.NaN;
		this.lastHeight = Number.NaN;
	}

	private syncAttributes(cellDom: HTMLElement, overlay: HTMLDivElement): void {
		const reachesTop = cellDom.hasAttribute('data-reaches-top');
		const reachesBottom = cellDom.hasAttribute('data-reaches-bottom');
		const reachesLeft = cellDom.hasAttribute('data-reaches-left');
		const reachesRight = cellDom.hasAttribute('data-reaches-right');

		syncBoolAttr(overlay, CORNER_TL_ATTR, reachesTop && reachesLeft);
		syncBoolAttr(overlay, CORNER_TR_ATTR, reachesTop && reachesRight);
		syncBoolAttr(overlay, CORNER_BL_ATTR, reachesBottom && reachesLeft);
		syncBoolAttr(overlay, CORNER_BR_ATTR, reachesBottom && reachesRight);

		const isInActiveStickyRow = cellDom.closest(ACTIVE_STICKY_ROW_SELECTOR) !== null;
		syncBoolAttr(overlay, STICKY_ATTR, isInActiveStickyRow);
	}

	private positionOverlay(
		cellDom: HTMLElement,
		wrapper: HTMLElement,
		overlay: HTMLDivElement,
	): void {
		const cellRect = cellDom.getBoundingClientRect();
		// Layout was just flushed by getBoundingClientRect(), so these reads are free.
		this.measuredCellWidth = cellDom.offsetWidth;
		this.measuredCellHeight = cellDom.offsetHeight;
		const wrapperRect = wrapper.getBoundingClientRect();

		// Snap edges to device pixels, like layout does for the legacy ::after. A fractional
		// translate would anti-alias the 1px border across two pixel rows.
		const dpr = cellDom.ownerDocument.defaultView?.devicePixelRatio || 1;
		const snap = (value: number) => Math.round(value * dpr) / dpr;
		const originLeft = snap(wrapperRect.left + wrapper.clientLeft - wrapper.scrollLeft);
		const originTop = snap(wrapperRect.top + wrapper.clientTop - wrapper.scrollTop);
		const bottomOutset = cellDom.hasAttribute('data-reaches-bottom')
			? TABLE_BOTTOM_CELL_OUTSET
			: CELL_OUTSET;
		const cellLeft = snap(cellRect.left - CELL_OUTSET);
		const cellTop = snap(cellRect.top - CELL_OUTSET);

		const left = cellLeft - originLeft;
		const top = cellTop - originTop;
		const width = snap(cellRect.right + CELL_OUTSET) - cellLeft;
		const height = snap(cellRect.bottom + bottomOutset) - cellTop;

		if (left !== this.lastLeft || top !== this.lastTop) {
			overlay.style.transform = `translate3d(${left}px, ${top}px, 0)`;
			this.lastLeft = left;
			this.lastTop = top;
		}
		if (width !== this.lastWidth) {
			overlay.style.width = `${width}px`;
			this.lastWidth = width;
		}
		if (height !== this.lastHeight) {
			overlay.style.height = `${height}px`;
			this.lastHeight = height;
		}

		this.showOverlay(overlay);
	}

	private observeActiveTargets(cellDom: HTMLElement, wrapper: HTMLElement): void {
		if (typeof ResizeObserver === 'undefined') {
			return;
		}
		if (!this.resizeObserver) {
			this.resizeObserver = new ResizeObserver((entries) => {
				if (this.skipNextResizeNotification) {
					this.skipNextResizeNotification = false;
					// The initial notification from observe() normally repeats the size we just
					// measured. If the cell resized between that measurement and this delivery
					// (e.g. the click that activated the cell also opened an expand inside it),
					// the resize is folded into this notification and must not be dropped.
					if (!this.hasCellResizedSinceMeasured(entries)) {
						return;
					}
				}
				this.refreshCurrentCell();
			});
		} else {
			this.resizeObserver.disconnect();
		}
		this.skipNextResizeNotification = true;
		this.resizeObserver.observe(cellDom);
		const table = cellDom.closest('table');
		this.resizeObserver.observe(table ?? wrapper);
	}

	private hasCellResizedSinceMeasured(entries: ResizeObserverEntry[]): boolean {
		const cellEntry = entries.find((entry) => entry.target === this.cellDom);
		const size = cellEntry?.borderBoxSize?.[0];
		if (!size) {
			return false;
		}
		return (
			Math.abs(size.inlineSize - this.measuredCellWidth) > SIZE_TOLERANCE ||
			Math.abs(size.blockSize - this.measuredCellHeight) > SIZE_TOLERANCE
		);
	}

	private disconnectResizeObserver(): void {
		this.resizeObserver?.disconnect();
		this.resizeObserver = null;
	}

	private readonly handleScroll = (): void => {
		this.scheduleRefresh();
	};

	private syncScrollListener(cellDom: HTMLElement): void {
		if (typeof window === 'undefined') {
			return;
		}
		const needsScrollTracking = cellDom.closest(STICKY_ROW_SELECTOR) !== null;
		if (needsScrollTracking && !this.unbindScroll) {
			this.unbindScroll = bind(window, {
				type: 'scroll',
				listener: this.handleScroll,
				options: { passive: true, capture: true },
			});
		} else if (!needsScrollTracking && this.unbindScroll) {
			this.detachScrollListener();
		}
	}

	private detachScrollListener(): void {
		this.unbindScroll?.();
		this.unbindScroll = null;
	}

	private scheduleRefresh(): void {
		if (this.rafId !== null || typeof window === 'undefined') {
			return;
		}
		this.rafId = window.requestAnimationFrame(() => {
			this.rafId = null;
			this.refreshCurrentCell();
		});
	}

	private scheduleRetrySync(): void {
		if (this.rafId !== null || typeof window === 'undefined') {
			return;
		}
		this.rafId = window.requestAnimationFrame(() => {
			this.rafId = null;
			this.sync(false, false);
		});
	}

	private cancelScheduledRefresh(): void {
		if (this.rafId !== null && typeof window !== 'undefined') {
			window.cancelAnimationFrame(this.rafId);
			this.rafId = null;
		}
	}

	private refreshCurrentCell(): void {
		if (!this.cellDom || !this.wrapper || !this.overlay) {
			return;
		}
		if (!this.cellDom.isConnected || !this.wrapper.isConnected) {
			this.hideOverlay();
			return;
		}
		this.syncScrollListener(this.cellDom);
		this.syncAttributes(this.cellDom, this.overlay);
		this.positionOverlay(this.cellDom, this.wrapper, this.overlay);
	}
}
