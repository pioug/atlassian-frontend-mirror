import React, { Fragment, useCallback, useLayoutEffect, useRef, useState } from 'react';

import type { IntlShape } from 'react-intl';
import { useIntl } from 'react-intl';
import { keyName as keyNameNormalized } from 'w3c-keyname';

import { AssistiveText } from '@atlaskit/editor-common/AssistiveText';
import { getBrowserInfo } from '@atlaskit/editor-common/browser';
import type { RegisteredMenuInteraction } from '@atlaskit/editor-common/registered-menu';
import { SelectItemMode } from '@atlaskit/editor-common/type-ahead';
import { typeAheadListMessages } from '@atlaskit/editor-common/type-ahead/messages';
import type { TypeAheadItem } from '@atlaskit/editor-common/types/type-ahead';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import {
	CloseSelectionOptions,
	TYPE_AHEAD_DECORATION_ELEMENT_ID,
	TYPE_AHEAD_POPUP_CONTENT_CLASS,
} from '../pm-plugins/constants';
import { getPluginState } from '../pm-plugins/utils';
import { typeAheadLoadingMessages } from './loading-messages';
import { MentionQuery } from './MentionQuery';
import type { MentionQueryOptions } from './MentionQuery';
import { QuerySpanWrapper } from './styled/QuerySpanWrapper';

const isNavigationKey = (event: KeyboardEvent): boolean => {
	return ['Enter', 'Tab', 'ArrowDown', 'ArrowUp'].includes(event.key);
};

const isUndoRedoShortcut = (event: KeyboardEvent): 'historyUndo' | 'historyRedo' | false => {
	const key = keyNameNormalized(event);

	if (event.ctrlKey && key === 'y') {
		return 'historyRedo';
	}

	if ((event.ctrlKey || event.metaKey) && event.shiftKey && key === 'Z') {
		return 'historyRedo';
	}

	if ((event.ctrlKey || event.metaKey) && key === 'z') {
		return 'historyUndo';
	}

	return false;
};

const getAriaLabel = (triggerPrefix: string, _intl: IntlShape) => {
	switch (triggerPrefix) {
		case '@':
			return typeAheadListMessages.mentionInputLabel;
		case '/':
			return typeAheadListMessages.quickInsertInputLabel;
		case ':':
			return typeAheadListMessages.emojiInputLabel;
		default:
			return typeAheadListMessages.quickInsertInputLabel;
	}
};

export const scheduleFocusAfterAttachment = (
	queryRef: React.RefObject<HTMLElement>,
	focusQuery: () => void,
): (() => void) => {
	let animationFrameId: number | undefined;
	let cancelled = false;
	const focus = () => {
		if (!cancelled) {
			focusQuery();
		}
	};

	// React can render the decoration before ProseMirror attaches it. The microtask runs after that
	// synchronous attachment, while the animation frame remains a fallback for asynchronous mounts.
	window.queueMicrotask(() => {
		if (cancelled) {
			return;
		}

		if (queryRef.current?.isConnected) {
			focus();
			return;
		}

		animationFrameId = requestAnimationFrame(focus);
	});

	return () => {
		cancelled = true;
		if (animationFrameId !== undefined) {
			cancelAnimationFrame(animationFrameId);
		}
	};
};

type InputQueryProps = {
	activeDescendantId?: string;
	cancel: (props: {
		addPrefixTrigger: boolean;
		forceFocusOnEditor: boolean;
		setSelectionAt: CloseSelectionOptions;
		text: string;
	}) => void;
	editorView: EditorView;
	forceFocus: boolean;
	inputLabel?: string;
	/** Announce that suggestions are loading instead of "no results" while the list is empty. */
	isLoading?: boolean;
	/**
	 * @private
	 * @deprecated Pass `optionCount` instead.
	 */
	items?: TypeAheadItem[];
	listId?: string;
	mentionQuery?: MentionQueryOptions;
	menuInteraction?: RegisteredMenuInteraction;
	onItemSelect: (mode: SelectItemMode) => void;
	onQueryChange: (query: string) => void;
	onQueryFocus: () => void;
	onUndoRedo?: (inputType: 'historyUndo' | 'historyRedo') => boolean;
	optionCount?: number;
	reopenQuery?: string;
	selectNextItem: () => void;
	selectPreviousItem: () => void;
	shouldKeepOpenOnRegisteredMenu?: boolean;
	triggerQueryPrefix: string;
};

export const InputQuery: React.MemoExoticComponent<
	({
		activeDescendantId,
		triggerQueryPrefix,
		cancel,
		onQueryChange,
		onItemSelect,
		selectNextItem,
		selectPreviousItem,
		forceFocus,
		reopenQuery,
		onQueryFocus,
		onUndoRedo,
		editorView,
		items,
		inputLabel,
		isLoading,
		menuInteraction,
		mentionQuery,
		listId,
		optionCount,
		shouldKeepOpenOnRegisteredMenu,
	}: InputQueryProps) => React.JSX.Element
> = React.memo(
	({
		activeDescendantId,
		triggerQueryPrefix,
		cancel,
		onQueryChange,
		onItemSelect,
		selectNextItem,
		selectPreviousItem,
		forceFocus,
		reopenQuery,
		onQueryFocus,
		onUndoRedo,
		editorView,
		items,
		inputLabel,
		isLoading,
		menuInteraction,
		mentionQuery,
		listId,
		optionCount,
		shouldKeepOpenOnRegisteredMenu,
	}: InputQueryProps): React.JSX.Element => {
		const resolvedOptionCount = menuInteraction?.optionCount ?? optionCount ?? items?.length ?? 0;
		const resolvedActiveDescendantId = menuInteraction
			? menuInteraction.activeDescendantId
			: activeDescendantId;
		const resolvedListId = menuInteraction?.listId ?? listId ?? TYPE_AHEAD_DECORATION_ELEMENT_ID;
		const ref = useRef<HTMLSpanElement>(document.createElement('span'));
		const inputRef = useRef<HTMLInputElement | null>(null);
		const [query, setQuery] = useState<string | null>(null);
		const [hasQuery, setHasQuery] = useState(false);
		const isComposingRef = useRef(false);
		const cleanedInputContent = useCallback(() => {
			const raw = ref.current?.textContent || '';
			return raw;
		}, []);

		const updateQueryPresence = useCallback(() => {
			setHasQuery(isComposingRef.current || cleanedInputContent().length > 0);
		}, [cleanedInputContent]);

		const onKeyUp = useCallback(
			(_event: React.KeyboardEvent<HTMLSpanElement>) => {
				const text = cleanedInputContent();

				onQueryChange(text);
				if (mentionQuery) {
					updateQueryPresence();
				}
			},
			[onQueryChange, cleanedInputContent, mentionQuery, updateQueryPresence],
		);

		const [isInFocus, setInFocus] = useState(false);

		const checkKeyEvent = useCallback(
			(event: KeyboardEvent) => {
				const key = keyNameNormalized(event);
				const sel = document.getSelection();
				const raw = ref.current?.textContent || '';
				const text = cleanedInputContent();
				let stopDefault = false;
				const { selectedIndex, removePrefixTriggerOnCancel } =
					getPluginState(editorView.state) || {};
				setInFocus(true);

				switch (key) {
					case ' ': // space key
						if (text.length === 0) {
							cancel({
								forceFocusOnEditor: true,
								text: ' ',
								addPrefixTrigger: !removePrefixTriggerOnCancel,
								setSelectionAt: CloseSelectionOptions.AFTER_TEXT_INSERTED,
							});
							stopDefault = true;
						}
						break;
					case 'Escape':
					case 'PageUp':
					case 'PageDown':
					case 'Home':
						cancel({
							text,
							forceFocusOnEditor: true,
							addPrefixTrigger: !removePrefixTriggerOnCancel,
							setSelectionAt: CloseSelectionOptions.AFTER_TEXT_INSERTED,
						});
						stopDefault = true;
						break;
					case 'Backspace':
						if (raw.length === 0 || sel?.anchorOffset === 0) {
							event.stopPropagation();
							event.preventDefault();
							cancel({
								forceFocusOnEditor: true,
								text,
								addPrefixTrigger: false,
								setSelectionAt: CloseSelectionOptions.BEFORE_TEXT_INSERTED,
							});
						}
						break;
					case 'Enter':
						// TODO: ED-14758 - Under the W3C specification, any keycode sent under IME would return a keycode 229
						// event.isComposing can't be used alone as this also included a virtual keyboard under a keyboardless device, therefore, it seems the best practice would be intercepting the event as below.
						// Some suggested the other workaround maybe listen on`keypress` instead of `keydown`
						if (
							!menuInteraction &&
							!event.isComposing &&
							event.which !== 229 &&
							event.keyCode !== 229
						) {
							if (selectedIndex === -1) {
								/**
								 * TODO DTR-1401: (also see ED-17200) There are two options
								 * here, either
								 * - set the index directly to 1 in WrapperTypeAhead.tsx's
								 *   `insertSelectedItem` at the cost of breaking some of the a11y
								 *   focus changes,
								 * - or do this jank at the cost of some small analytics noise.
								 *
								 * The focus behaviour still needs cleanup
								 */
								selectPreviousItem();
								selectNextItem();
							}
							onItemSelect(event.shiftKey ? SelectItemMode.SHIFT_ENTER : SelectItemMode.ENTER);
						}
						break;
					case 'Tab':
						if (menuInteraction) {
							break;
						}
						event.shiftKey ? selectPreviousItem() : selectNextItem();
						break;
					case 'ArrowDown':
						if (menuInteraction) {
							break;
						}
						selectNextItem();
						break;
					case 'ArrowUp':
						if (menuInteraction) {
							break;
						}
						selectPreviousItem();
						break;
				}

				const undoRedoType = isUndoRedoShortcut(event);
				if (onUndoRedo && undoRedoType && onUndoRedo(undoRedoType)) {
					stopDefault = true;
				}

				if ((!menuInteraction && isNavigationKey(event)) || stopDefault) {
					event.stopPropagation();
					event.preventDefault();
					return false;
				}
			},
			[
				onUndoRedo,
				menuInteraction,
				onItemSelect,
				selectNextItem,
				selectPreviousItem,
				cancel,
				cleanedInputContent,
				editorView.state,
			],
		);

		useLayoutEffect(() => {
			if (!ref.current) {
				return;
			}

			const browser = getBrowserInfo();
			const { current: element } = ref;
			const { removePrefixTriggerOnCancel } = getPluginState(editorView.state) || {};
			const onFocusIn = (_event: FocusEvent) => {
				onQueryFocus();
			};

			const keyDown = (event: KeyboardEvent) => {
				const isComposing = event.isComposing || event.which === 229 || event.keyCode === 229;
				if (menuInteraction && isComposing) {
					return;
				}

				if (menuInteraction && event.key === 'Tab') {
					event.shiftKey ? menuInteraction.selectPrevious() : menuInteraction.selectNext();
					event.stopPropagation();
					event.preventDefault();
					return;
				}

				if (menuInteraction?.onKeyDown(event)) {
					event.stopPropagation();
					event.preventDefault();
					return;
				}

				const key = keyNameNormalized(event);
				if (
					['ArrowLeft', 'ArrowRight'].includes(key) &&
					document.getSelection &&
					document.getSelection()
				) {
					const q = ref.current?.textContent || '';
					const sel = document.getSelection();

					const isMovingRight = sel && 'ArrowRight' === key && sel.anchorOffset === q.length;
					const isMovingLeft =
						sel && 'ArrowLeft' === key && (sel.anchorOffset === 0 || event.metaKey);

					if (!isMovingRight && !isMovingLeft) {
						return;
					}

					cancel({
						forceFocusOnEditor: true,
						addPrefixTrigger: !removePrefixTriggerOnCancel,
						text: cleanedInputContent(),
						setSelectionAt: isMovingRight
							? CloseSelectionOptions.AFTER_TEXT_INSERTED
							: CloseSelectionOptions.BEFORE_TEXT_INSERTED,
					});

					event.preventDefault();
					event.stopPropagation();
					return;
				}

				checkKeyEvent(event);
			};

			const onPaste = (event: ClipboardEvent) => {
				const html = event.clipboardData?.getData('text/html');
				const plainText = event.clipboardData?.getData('text/plain');

				if (html && plainText) {
					event.preventDefault();

					// insert the plain text into the type-ahead input field
					const selection = window.getSelection();
					if (selection && ref.current) {
						if (selection.rangeCount > 0) {
							const range = selection.getRangeAt(0);
							range.deleteContents();
							range.insertNode(document.createTextNode(plainText));
							range.collapse(false);
						}
					}
				}
			};

			const onFocusOut = (event: FocusEvent) => {
				const { relatedTarget } = event;
				// Given the user is changing focus, keep the popup open when the target belongs to its menu.
				const isInsideMenu = menuInteraction
					? relatedTarget instanceof Node && menuInteraction.containsTarget(relatedTarget)
					: relatedTarget instanceof HTMLElement &&
						(!!relatedTarget.closest(`.${TYPE_AHEAD_POPUP_CONTENT_CLASS}`) ||
							(shouldKeepOpenOnRegisteredMenu &&
								!!relatedTarget.closest('[data-registered-type-ahead-menu]')));
				if (isInsideMenu) {
					return;
				}

				// Chrome and Edge may emit focusout events without direct input.
				// This path handles dismissals that don't involve item selection, so we ignore these events.
				// In Edge this also lead to duplication in the trigger character (@, /, :) as `cancel` would be called twice
				if (
					(browser.ie || browser.chrome) &&
					!(window.getSelection()?.type === 'Range') &&
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
					!(event as any).sourceCapabilities
				) {
					return;
				}

				cancel({
					addPrefixTrigger: !removePrefixTriggerOnCancel,
					text: cleanedInputContent(),
					setSelectionAt: isExperimentEnabled('platform_editor_typeahead_caret_on_dismiss')
						? CloseSelectionOptions.AFTER_TEXT_INSERTED
						: CloseSelectionOptions.BEFORE_TEXT_INSERTED,
					forceFocusOnEditor: false,
				});
			};

			const close = () => {
				cancel({
					addPrefixTrigger: false,
					text: '',
					forceFocusOnEditor: true,
					setSelectionAt: CloseSelectionOptions.BEFORE_TEXT_INSERTED,
				});
			};

			const beforeinput = (e: InputEvent) => {
				setInFocus(false);
				const { target } = e;
				if (e.isComposing || !(target instanceof HTMLElement)) {
					return;
				}

				if (e.inputType === 'historyUndo' && target.textContent?.length === 0) {
					e.preventDefault();
					e.stopPropagation();
					close();
					return;
				}

				if (e.data != null && inputRef.current === null) {
					setQuery('');

					// We need to change the content on Safari
					// and set the cursor at the right place
					if (browser.safari) {
						e.preventDefault();
						const dataElement = document.createTextNode(e.data);
						element.appendChild(dataElement);
						const sel = window.getSelection();

						const range = document.createRange();
						range.setStart(dataElement, dataElement.length);
						range.collapse(true);
						sel?.removeAllRanges();
						sel?.addRange(range);
					}
				}
			};
			const onInput: (e: Event) => void = () => {};

			if (browser.safari) {
				// On Safari, for reasons beyond my understanding,
				// The undo behavior is totally different from other browsers
				// That why we need to have an specific branch only for Safari.
				const onInput = (e: Event) => {
					const { target } = e;
					if (!(e instanceof InputEvent) || e.isComposing || !(target instanceof HTMLElement)) {
						return;
					}

					if (e.inputType === 'historyUndo' && target.textContent?.length === 1) {
						e.preventDefault();
						e.stopPropagation();
						close();
						return;
					}
				};

				// Ignored via go/ees005
				// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
				element.addEventListener('input', onInput);
			}

			// Ignored via go/ees005
			// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
			element.addEventListener('focusout', onFocusOut);
			// Ignored via go/ees005
			// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
			element.addEventListener('focusin', onFocusIn);
			// Ignored via go/ees005
			// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
			element.addEventListener('keydown', keyDown);
			// Ignored via go/ees005
			// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
			element.addEventListener('beforeinput', beforeinput);
			// Ignored via go/ees005
			// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
			element.addEventListener('paste', onPaste);

			return () => {
				// Ignored via go/ees005
				// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
				element.removeEventListener('focusout', onFocusOut);
				// Ignored via go/ees005
				// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
				element.removeEventListener('focusin', onFocusIn);
				// Ignored via go/ees005
				// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
				element.removeEventListener('keydown', keyDown);
				// Ignored via go/ees005
				// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
				element.removeEventListener('beforeinput', beforeinput);
				// Ignored via go/ees005
				// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
				element.removeEventListener('paste', onPaste);

				if (browser.safari) {
					// Ignored via go/ees005
					// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
					element.removeEventListener('input', onInput);
				}
			};
		}, [
			triggerQueryPrefix,
			cleanedInputContent,
			onQueryFocus,
			cancel,
			checkKeyEvent,
			editorView.state,
			shouldKeepOpenOnRegisteredMenu,
			menuInteraction,
		]);

		useLayoutEffect(() => {
			const hasReopenQuery = typeof reopenQuery === 'string' && reopenQuery.trim().length > 0;
			if (ref.current && forceFocus) {
				// Ignored via go/ees005
				// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
				setQuery(hasReopenQuery ? reopenQuery! : null);
				setHasQuery(hasReopenQuery);

				const focusQuery = () => {
					if (!ref?.current) {
						return;
					}

					const sel = window.getSelection();
					if (sel && hasReopenQuery && ref.current.lastChild instanceof Text) {
						const lastChild = ref.current.lastChild;
						const range = document.createRange();
						range.setStart(ref.current.lastChild, lastChild.length);
						range.collapse(true);
						sel.removeAllRanges();
						sel.addRange(range);
					}

					ref.current.focus();
					setInFocus(true);
				};

				return scheduleFocusAfterAttachment(ref, focusQuery);
			}
		}, [forceFocus, reopenQuery]);

		const assistiveHintID = TYPE_AHEAD_DECORATION_ELEMENT_ID + '__assistiveHint';
		const intl = useIntl();

		const queryElement = (
			<QuerySpanWrapper
				contentEditable={true}
				ref={ref}
				onKeyUp={onKeyUp}
				onInput={
					mentionQuery
						? () => {
								updateQueryPresence();
								onQueryChange(cleanedInputContent());
							}
						: undefined
				}
				onPaste={
					mentionQuery
						? () =>
								queueMicrotask(() => {
									updateQueryPresence();
									onQueryChange(cleanedInputContent());
								})
						: undefined
				}
				onCompositionStart={
					mentionQuery
						? () => {
								isComposingRef.current = true;
								setHasQuery(true);
							}
						: undefined
				}
				onCompositionEnd={
					mentionQuery
						? () => {
								isComposingRef.current = false;
								updateQueryPresence();
							}
						: undefined
				}
				role="combobox"
				aria-activedescendant={resolvedActiveDescendantId}
				aria-controls={resolvedListId}
				aria-autocomplete="list"
				aria-expanded={menuInteraction?.expanded ?? resolvedOptionCount !== 0}
				aria-haspopup={menuInteraction ? 'listbox' : undefined}
				aria-label={menuInteraction?.label}
				aria-labelledby={menuInteraction ? undefined : assistiveHintID}
				suppressContentEditableWarning
				data-query-prefix={triggerQueryPrefix}
				data-place-holder={intl.formatMessage(
					typeAheadListMessages.quickInsertInputPlaceholderLabel,
				)}
			>
				{query === null ? (
					<input
						ref={inputRef}
						type="text"
						aria-label={
							menuInteraction?.label ??
							inputLabel ??
							intl.formatMessage(getAriaLabel(triggerQueryPrefix, intl))
						}
					/>
				) : (
					query
				)}
			</QuerySpanWrapper>
		);

		const emptyListAssistiveText = isLoading
			? intl.formatMessage(typeAheadLoadingMessages.loadingSuggestions)
			: intl.formatMessage(typeAheadListMessages.noSearchResultsLabel, {
					itemsLength: resolvedOptionCount,
				});

		return (
			<Fragment>
				{mentionQuery ? (
					<MentionQuery api={mentionQuery.api} isEmpty={!hasQuery} prefix={triggerQueryPrefix}>
						{queryElement}
					</MentionQuery>
				) : (
					<Fragment>
						{triggerQueryPrefix}
						{queryElement}
					</Fragment>
				)}
				{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
				<span id={assistiveHintID} style={{ display: 'none' }}>
					{intl.formatMessage(typeAheadListMessages.inputQueryAssistiveLabel)}
				</span>

				<AssistiveText
					assistiveText={resolvedOptionCount === 0 ? emptyListAssistiveText : ''}
					isInFocus={resolvedOptionCount === 0 || isInFocus}
					id={TYPE_AHEAD_DECORATION_ELEMENT_ID}
				/>
			</Fragment>
		);
	},
);

InputQuery.displayName = 'InputQuery';
