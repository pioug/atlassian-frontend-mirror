import { expect, test, type Page } from '@af/integration-testing';

const exampleName =
	'renderer-to-editor-initial-focus' as keyof typeof import('../../../../examples/renderer-to-editor-initial-focus.tsx');

const CODE_BLOCK_EXPERIMENT = JSON.stringify({
	platform_renderer_code_block_start_pos: { isEnabled: true },
});
const KEEP_POSITION_EXPERIMENT = JSON.stringify({
	platform_editor_view_to_edit_keep_position: { isEnabled: true },
});

type ClickTarget = { lineTop: number; textBefore: string; x: number; y: number };

/** Scrolls the read-view block starting with `prefix` to mid-screen and picks a point 40% into its first line. */
const readViewTarget = (page: Page, prefix: string): Promise<ClickTarget> =>
	page.evaluate((prefix) => {
		const readView = document.querySelector('[data-testid="read-view"]');
		const block = Array.from(readView?.querySelectorAll('p, code') ?? []).find((element) =>
			(element.textContent ?? '').startsWith(prefix),
		);
		if (!block) {
			throw new Error(`No read-view block starts with "${prefix}"`);
		}
		block.scrollIntoView({ block: 'center', behavior: 'instant' });
		// The first line box, from the block's first character (a code block's own box spans every line).
		const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
		const firstText = walker.nextNode();
		if (!firstText) {
			throw new Error(`"${prefix}" has no text`);
		}
		const firstLine = document.createRange();
		firstLine.setStart(firstText, 0);
		firstLine.setEnd(firstText, Math.min(1, firstText.textContent?.length ?? 0));
		const firstRect = firstLine.getBoundingClientRect();
		const blockRect = block.getBoundingClientRect();
		const line = {
			left: blockRect.left,
			width: blockRect.width,
			top: firstRect.top,
			height: firstRect.height,
		};
		const x = line.left + line.width * 0.4;
		const y = line.top + line.height / 2;
		// Firefox implements only caretPositionFromPoint; WebKit only caretRangeFromPoint.
		const position =
			typeof document.caretPositionFromPoint === 'function'
				? document.caretPositionFromPoint(x, y)
				: null;
		const legacyRange =
			!position && typeof document.caretRangeFromPoint === 'function'
				? document.caretRangeFromPoint(x, y)
				: null;
		const caretNode = position?.offsetNode ?? legacyRange?.startContainer;
		const caretOffset = position?.offset ?? legacyRange?.startOffset ?? 0;
		if (!caretNode) {
			throw new Error('No caret at the click point');
		}
		const caret = document.createRange();
		caret.setStart(caretNode, caretOffset);
		caret.collapse(true);
		const before = document.createRange();
		before.setStart(block, 0);
		before.setEnd(caretNode, caretOffset);
		return { lineTop: caret.getBoundingClientRect().top, textBefore: before.toString(), x, y };
	}, prefix);

/** How long the editor's layout must stay unchanged to count as settled, and the most the spec waits for it. */
const LAYOUT_SETTLED_MS = 500;
const LAYOUT_MAX_WAIT_MS = 3000;

/**
 * After the swap: the text before the editor caret in its block, and the caret line's viewport top until the
 * editor's layout has been stable for LAYOUT_SETTLED_MS (at most LAYOUT_MAX_WAIT_MS; node views such as tables settle their
 * size after mount, later on slow machines). The line can only move when layout changes, so it is
 * sampled whenever the editor or an ancestor resizes, from a ResizeObserver created after the editor's own:
 * it runs after the editor's correction in the same rendering step, so it sees what is painted. Sampling
 * from animation frames instead reads layout before that step and reports frames no one sees (WebKit).
 */
const editorCaretOverTime = (page: Page, prefix: string) =>
	page.evaluate(
		({ prefix, SETTLED_MS, MAX_WAIT_MS }) =>
			new Promise<{ caretOnScreen: boolean; lineTops: number[]; textBefore: string }>((resolve) => {
				const clean = (text: string) => text.replace(/[​﻿]/gu, '');
				// Text the user can edit: widgets such as code block line numbers are contenteditable=false.
				const editableText = (root: Node, end?: { node: Node; offset: number }) => {
					const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
					let text = '';
					for (let node = walker.nextNode(); node; node = walker.nextNode()) {
						if (node.parentElement?.closest('[contenteditable="false"]')) {
							continue;
						}
						if (end && node === end.node) {
							return clean(text + (node.textContent ?? '').slice(0, end.offset));
						}
						text += node.textContent ?? '';
					}
					return clean(text);
				};
				const lineTops: number[] = [];
				const caretLineTop = () => {
					const selection = window.getSelection();
					const range = selection && selection.rangeCount ? selection.getRangeAt(0) : null;
					return range ? Math.round(range.getBoundingClientRect().top) : NaN;
				};
				const editorDom = document.querySelector('.ProseMirror');
				let settleTimer = 0;
				const observer = new ResizeObserver(() => {
					lineTops.push(caretLineTop());
					// Each layout change restarts the wait for the layout to settle.
					clearTimeout(settleTimer);
					settleTimer = window.setTimeout(finish, SETTLED_MS);
				});
				// Observing delivers one callback per element straight away, so the first sample is painted state too.
				for (let element = editorDom; element; element = element.parentElement) {
					observer.observe(element);
				}
				let finished = false;
				const finish = () => {
					if (finished) {
						return;
					}
					finished = true;
					clearTimeout(settleTimer);
					observer.disconnect();
					lineTops.push(caretLineTop());
					const scrollContainer = document
						.querySelector('[data-testid="scroll-container"]')
						?.getBoundingClientRect();
					const finalTop = lineTops[lineTops.length - 1];
					const caretOnScreen = Boolean(
						scrollContainer &&
						// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
						finalTop >= scrollContainer.top &&
						// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
						finalTop <= scrollContainer.bottom,
					);
					const selection = window.getSelection();
					const anchor = selection?.anchorNode ?? null;
					const element = anchor instanceof Element ? anchor : anchor?.parentElement;
					// The caret's block is the nearest ancestor whose editable text starts with the prefix (code blocks
					// add wrappers and line-number widgets around the text).
					let block: Element | null | undefined = element;
					while (
						block &&
						!block.matches('.ProseMirror') &&
						!editableText(block).startsWith(prefix)
					) {
						block = block.parentElement;
					}
					const found = block && !block.matches('.ProseMirror') ? block : null;
					resolve({
						lineTops,
						caretOnScreen,
						textBefore:
							found && anchor
								? editableText(found, { node: anchor, offset: selection?.anchorOffset ?? 0 })
								: `(caret in "${clean(element?.textContent ?? '').slice(0, 30)}")`,
					});
				};
				window.setTimeout(finish, MAX_WAIT_MS);
			}),
		{ prefix, SETTLED_MS: LAYOUT_SETTLED_MS, MAX_WAIT_MS: LAYOUT_MAX_WAIT_MS },
	);

const openEditorAt = async (page: Page, prefix: string, params: Record<string, string> = {}) => {
	await page.visitExample<
		typeof import('../../../../examples/renderer-to-editor-initial-focus.tsx')
	>('editor', 'editor-core', exampleName, params);
	await page.getByTestId('read-view').waitFor();
	const target = await readViewTarget(page, prefix);
	await page.mouse.click(target.x, target.y);
	// Keep the pointer off the content, so no hover UI opens on whatever ends up under it.
	await page.mouse.move(1, 1);
	await page.locator('.ProseMirror[contenteditable="true"]').waitFor();
	return { target, after: await editorCaretOverTime(page, prefix) };
};

test.describe('renderer to editor with initialFocus', () => {
	for (const prefix of ['Paragraph 8:', 'Work item view', 'Second item in a list']) {
		test(`opens at the clicked character and keeps its line in place: "${prefix}"`, async ({
			page,
		}) => {
			const { target, after } = await openEditorAt(page, prefix);

			expect(after.textBefore).toBe(target.textBefore);
			const drift = after.lineTops.map((top) => Math.abs(top - target.lineTop));
			expect(Math.max(...drift)).toBeLessThanOrEqual(2);
		});

		test(`without a line to align, opens at the clicked character and keeps it on screen: "${prefix}"`, async ({
			page,
		}) => {
			const { target, after } = await openEditorAt(page, prefix, { alignLine: 'off' });

			expect(after.textBefore).toBe(target.textBefore);
			expect(after.caretOnScreen).toBe(true);
		});
	}

	test('keeps the clicked line in place without animating in a container that scrolls smoothly', async ({
		page,
	}) => {
		const { target, after } = await openEditorAt(page, 'Paragraph 8:', {
			scrollBehavior: 'smooth',
			platformExperimentOverrides: KEEP_POSITION_EXPERIMENT,
		});

		expect(after.textBefore).toBe(target.textBefore);
		const drift = after.lineTops.map((top) => Math.abs(top - target.lineTop));
		expect(Math.max(...drift)).toBeLessThanOrEqual(2);
	});

	test('opens at the clicked character in a code block', async ({ page }) => {
		const { target, after } = await openEditorAt(page, 'const anchor', {
			platformExperimentOverrides: CODE_BLOCK_EXPERIMENT,
		});

		expect(after.textBefore).toBe(target.textBefore);
	});

	test('without initialFocus the caret does not follow the click', async ({ page }) => {
		const { target, after } = await openEditorAt(page, 'Paragraph 8:', { initialFocus: 'off' });

		expect(after.textBefore).not.toBe(target.textBefore);
	});
});
