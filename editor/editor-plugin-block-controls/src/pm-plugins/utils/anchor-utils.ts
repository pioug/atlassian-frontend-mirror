import memoizeOne from 'memoize-one';
import type { MemoizedFn } from 'memoize-one';

import type { EditorView } from '@atlaskit/editor-prosemirror/view';

import { getAnchorAttrName } from '../../ui/utils/dom-attr-name';

export const isAnchorSupported: MemoizedFn<() => boolean> = memoizeOne((): boolean => {
	// directly use CSS would cause failed SSR tests.
	if (window.CSS && window.CSS.supports) {
		return window.CSS.supports('anchor-name: --a');
	}
	return false;
});

type RectInfo = {
	bottom: number;
	height: number;
	left: number;
	right: number;
	top: number;
	width: number;
};

export class AnchorRectCache {
	private anchorRectMap: { [key: string]: RectInfo } = {};
	private isAnchorSupported = isAnchorSupported();
	private isDirty = true;
	private view: EditorView | null = null;

	public clear(): void {
		this.isDirty = true;
		this.anchorRectMap = {};
	}

	private getRects() {
		if (this.isDirty) {
			const anchorElements: NodeListOf<HTMLElement> | never[] =
				this.view?.dom.querySelectorAll(`[${getAnchorAttrName()}]`) || [];
			this.anchorRectMap = Array.from(anchorElements).reduce((prev, curr) => {
				const anchorName = curr.getAttribute(getAnchorAttrName());

				if (anchorName) {
					return {
						...prev,
						[anchorName]: {
							height: curr.clientHeight,
							top: curr.offsetTop,
							left: curr.offsetLeft,
							right: curr.offsetLeft + curr.clientWidth,
							width: curr.clientWidth,
							bottom: curr.offsetTop + curr.clientHeight,
						},
					};
				}

				return prev;
			}, {});

			this.isDirty = false;
		}

		return this.anchorRectMap;
	}

	public setEditorView(view: EditorView): void {
		if (this.view !== view) {
			this.view = view;
		}
	}

	public getHeight(anchorName: string): number | null {
		if (this.isAnchorSupported) {
			return null;
		}

		const rects = this.getRects();
		// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
		return rects[anchorName]?.height;
	}

	public getWidth(anchorName: string): number | null {
		if (this.isAnchorSupported) {
			return null;
		}

		const rects = this.getRects();
		// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
		return rects[anchorName]?.width;
	}

	public getLeft(anchorName: string): number | null {
		if (this.isAnchorSupported) {
			return null;
		}

		const rects = this.getRects();
		// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
		return rects[anchorName]?.left;
	}

	public getTop(anchorName: string): number | null {
		if (this.isAnchorSupported) {
			return null;
		}

		const rects = this.getRects();
		// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
		return rects[anchorName]?.top;
	}

	public getRight(anchorName: string): number | null {
		if (this.isAnchorSupported) {
			return null;
		}

		const rects = this.getRects();
		// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
		return rects[anchorName]?.right;
	}

	public getRect(anchorName: string): RectInfo | null {
		if (this.isAnchorSupported) {
			return null;
		}

		const rects = this.getRects();
		// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
		return rects[anchorName];
	}
}
