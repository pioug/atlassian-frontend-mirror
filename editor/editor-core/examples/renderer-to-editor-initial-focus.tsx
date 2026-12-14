/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import type { JSX } from 'react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { bind } from 'bind-event-listener';
import { IntlProvider } from 'react-intl';

import type { DocNode } from '@atlaskit/adf-schema/doc';
import {
	bulletList,
	codeBlock,
	doc,
	heading,
	listItem,
	p,
	table,
	tableCell,
	tableHeader,
	tableRow,
	text,
} from '@atlaskit/adf-utils/builders';
import { css, jsx } from '@atlaskit/css';
import { ComposableEditor } from '@atlaskit/editor-core/composable-editor';
import type { EditorProps } from '@atlaskit/editor-core/editor';
import { usePreset } from '@atlaskit/editor-core/use-preset';
import { analyticsPlugin } from '@atlaskit/editor-plugins/analytics';
import { basePlugin } from '@atlaskit/editor-plugins/base';
import { blockTypePlugin } from '@atlaskit/editor-plugins/block-type';
import { codeBlockPlugin } from '@atlaskit/editor-plugins/code-block';
import { compositionPlugin } from '@atlaskit/editor-plugins/composition';
import { contentInsertionPlugin } from '@atlaskit/editor-plugins/content-insertion';
import { copyButtonPlugin } from '@atlaskit/editor-plugins/copy-button';
import { decorationsPlugin } from '@atlaskit/editor-plugins/decorations';
import { editorDisabledPlugin } from '@atlaskit/editor-plugins/editor-disabled';
import { floatingToolbarPlugin } from '@atlaskit/editor-plugins/floating-toolbar';
import { guidelinePlugin } from '@atlaskit/editor-plugins/guideline';
import { listPlugin } from '@atlaskit/editor-plugins/list';
import { selectionPlugin } from '@atlaskit/editor-plugins/selection';
import { tablesPlugin } from '@atlaskit/editor-plugins/table';
import { typeAheadPlugin } from '@atlaskit/editor-plugins/type-ahead';
import { widthPlugin } from '@atlaskit/editor-plugins/width';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { Renderer } from '@atlaskit/renderer/default';
import { getPositionFromPoint } from '@atlaskit/renderer/position-from-point';
import { token } from '@atlaskit/tokens';

type InitialFocus = NonNullable<EditorProps['initialFocus']>;

/**
 * A read view that swaps to the editor on click, the way Jira's description does: the click is mapped to a
 * document position with `getPositionFromPoint` and passed to the editor as `initialFocus`, so the caret lands
 * on the clicked character and its line stays where it was. `?alignLine=off` passes only the position (the
 * caret is kept on screen, but its line can move).
 *
 * The editor uses an outset layout so its text sits exactly where the read view's did; `?outset=off` shows the
 * editor's default layout (text moves right by the gutter).
 *
 * `?initialFocus=off` mounts the editor without it (the caret goes to the end), for comparison.
 *
 * `?scrollBehavior=smooth` makes the scroll container scroll smoothly, like the full-page editor's.
 * The toolbar is sticky, as hosts with a pinned toolbar have it; `?stickyToolbar=off` lets it scroll with the content.
 *
 * Save keeps the edits and returns to the read view; Cancel or Escape discards them.
 */

const filler = (from: number, count: number) =>
	Array.from({ length: count }, (_, index) =>
		p(
			`Paragraph ${from + index}: long descriptions collect notes over weeks, so readers scroll to the part they care about before they edit it.`,
		),
	);

export const document: DocNode = doc(
	heading({ level: 2 })(text('Background')),
	...filler(1, 6),
	table(
		tableRow([tableHeader()(p('Surface')), tableHeader()(p('Status'))]),
		tableRow([tableCell()(p('Work item view')), tableCell()(p('Reproduced'))]),
		tableRow([tableCell()(p('Board side panel')), tableCell()(p('Needs check'))]),
	),
	...filler(7, 4),
	codeBlock({ language: 'javascript' })(
		text(
			'const anchor = getPositionFromPoint(root, x, y);\nmountEditor({ initialFocus: anchor });',
		),
	),
	bulletList(listItem([p('First item in a list')]), listItem([p('Second item in a list')])),
	...filler(11, 14),
);

const styles = {
	scrollContainer: css({
		height: '600px',
		overflowY: 'auto',
		// Room around the field for the outset editor frame.
		paddingInline: token('space.600'),
		borderColor: token('color.border'),
		borderStyle: 'solid',
		borderWidth: token('border.width'),
		borderRadius: token('radius.small'),
	}),
	smoothScroll: css({
		scrollBehavior: 'smooth',
	}),
};

const useExamplePreset = () =>
	usePreset((builder) =>
		builder
			.add(basePlugin)
			.add(editorDisabledPlugin)
			.add([analyticsPlugin, {}])
			.add(compositionPlugin)
			.add(blockTypePlugin)
			.add(copyButtonPlugin)
			.add(decorationsPlugin)
			.add(floatingToolbarPlugin)
			.add(typeAheadPlugin)
			.add(selectionPlugin)
			.add(widthPlugin)
			.add(contentInsertionPlugin)
			.add(guidelinePlugin)
			.add(listPlugin)
			.add(codeBlockPlugin)
			.add(tablesPlugin),
	);

/** The read view's text column, captured on click, before the editor replaces it. */
type ReadColumn = { left: number; right: number };

/**
 * Outset layout: the editor keeps its left gutter (drag handle and insert button) but its frame moves out by
 * it, and the right gutter (no controls) is trimmed, so the editor's text column is exactly the read view's.
 * The gutter is responsive and changes after mount, so it is re-measured on every resize, before paint.
 */
const useOutsetLayout = (
	wrapperRef: React.RefObject<HTMLDivElement | null>,
	readColumn: ReadColumn | null,
) => {
	useLayoutEffect(() => {
		const wrapper = wrapperRef.current;
		if (!wrapper || !readColumn) {
			return;
		}
		let marginLeft = 0;
		const align = () => {
			const frame = wrapper.querySelector<HTMLElement>('.akEditor');
			const content = wrapper.querySelector<HTMLElement>(
				'[data-testid="editor-content-container"]',
			);
			const text = wrapper.querySelector<HTMLElement>('.ProseMirror');
			if (!frame || !content || !text) {
				return;
			}
			text.style.setProperty('margin-right', '0', 'important');
			const shift = text.getBoundingClientRect().left - readColumn.left;
			if (Math.abs(shift) >= 0.5) {
				marginLeft -= shift;
				frame.style.marginLeft = `${marginLeft}px`;
			}
			const frameRect = frame.getBoundingClientRect();
			const borderRight = Number.parseFloat(getComputedStyle(frame).borderRightWidth);
			const paddingRight = frameRect.right - borderRight - readColumn.right;
			content.style.setProperty('padding-right', `${Math.max(0, paddingRight)}px`, 'important');
		};
		const resizeObserver = new ResizeObserver(align);
		// The editor renders its frame asynchronously; observe what exists once it appears.
		const mutationObserver = new MutationObserver(() => {
			wrapper
				.querySelectorAll('.akEditor, [data-testid="editor-content-container"], .ProseMirror')
				.forEach((element) => resizeObserver.observe(element));
			align();
		});
		mutationObserver.observe(wrapper, { childList: true, subtree: true });
		return () => {
			mutationObserver.disconnect();
			resizeObserver.disconnect();
		};
	}, [wrapperRef, readColumn]);
};

const Editor = ({
	content,
	initialFocus,
	readColumn,
	stickyToolbar,
	onExit,
}: {
	content: DocNode;
	initialFocus: InitialFocus | undefined;
	/** Called with the edited document on save, or without one on cancel. */
	onExit: (savedContent?: DocNode) => void;
	readColumn: ReadColumn | null;
	stickyToolbar: boolean;
}) => {
	const { preset } = useExamplePreset();
	const wrapperRef = useRef<HTMLDivElement>(null);
	useOutsetLayout(wrapperRef, readColumn);
	const onSave = useCallback(
		(editorView: EditorView) => onExit(editorView.state.doc.toJSON() as DocNode),
		[onExit],
	);
	const onCancel = useCallback(() => onExit(), [onExit]);
	useEffect(() => {
		const wrapper = wrapperRef.current;
		if (!wrapper) {
			return;
		}
		return bind(wrapper, {
			type: 'keydown',
			listener: (event: KeyboardEvent) => {
				if (event.key === 'Escape') {
					onExit();
				}
			},
			// The editor's keymap handles Escape itself, so listen before it does.
			options: { capture: true },
		});
	}, [onExit]);
	return (
		<div ref={wrapperRef}>
			<ComposableEditor
				appearance="comment"
				preset={preset}
				defaultValue={content}
				shouldFocus
				initialFocus={initialFocus}
				useStickyToolbar={stickyToolbar}
				onSave={onSave}
				onCancel={onCancel}
			/>
		</div>
	);
};

/** Renderer read view that opens the editor at the clicked point. */
export default function RendererToEditorInitialFocus(): JSX.Element {
	const [initialFocus, setInitialFocus] = useState<InitialFocus | undefined | null>(null);
	const [readColumn, setReadColumn] = useState<ReadColumn | null>(null);
	const [content, setContent] = useState<DocNode>(document);
	const readViewRef = useRef<HTMLDivElement>(null);
	const params = new URLSearchParams(window.location.search);
	const useInitialFocus = params.get('initialFocus') !== 'off';
	const useOutset = params.get('outset') !== 'off';
	const alignLine = params.get('alignLine') !== 'off';
	const smoothScroll = params.get('scrollBehavior') === 'smooth';
	const stickyToolbar = params.get('stickyToolbar') !== 'off';

	const captureReadColumn = useCallback(() => {
		const column = readViewRef.current
			?.querySelector('.ak-renderer-document')
			?.getBoundingClientRect();
		setReadColumn(useOutset && column ? { left: column.left, right: column.right } : null);
	}, [useOutset]);

	// Keyboard users open the editor too; there is no point to map, so the editor keeps its default caret.
	const onReadViewKeyDown = useCallback(
		(event: React.KeyboardEvent<HTMLDivElement>) => {
			if (event.key === 'Enter') {
				captureReadColumn();
				setInitialFocus(undefined);
			}
		},
		[captureReadColumn],
	);

	const onReadViewClick = useCallback(
		(event: React.MouseEvent<HTMLDivElement>) => {
			const anchor = readViewRef.current
				? getPositionFromPoint(readViewRef.current, event.clientX, event.clientY)
				: null;
			captureReadColumn();
			if (!useInitialFocus || !anchor) {
				setInitialFocus(undefined);
				return;
			}
			setInitialFocus(alignLine ? anchor : { pos: anchor.pos });
		},
		[captureReadColumn, useInitialFocus, alignLine],
	);

	const onExit = useCallback((savedContent?: DocNode) => {
		if (savedContent) {
			setContent(savedContent);
		}
		setInitialFocus(null);
	}, []);

	return (
		<IntlProvider locale="en">
			<div
				css={[styles.scrollContainer, smoothScroll && styles.smoothScroll]}
				data-testid="scroll-container"
			>
				{initialFocus === null ? (
					// eslint-disable-next-line @atlaskit/design-system/prefer-primitives
					<div
						ref={readViewRef}
						role="button"
						tabIndex={0}
						aria-label="Edit document"
						onClick={onReadViewClick}
						onKeyDown={onReadViewKeyDown}
						data-testid="read-view"
					>
						<Renderer document={content} appearance="comment" />
					</div>
				) : (
					<Editor
						content={content}
						initialFocus={initialFocus}
						readColumn={readColumn}
						stickyToolbar={stickyToolbar}
						onExit={onExit}
					/>
				)}
			</div>
		</IntlProvider>
	);
}
