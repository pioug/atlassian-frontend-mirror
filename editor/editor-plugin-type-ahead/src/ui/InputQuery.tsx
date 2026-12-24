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

import { setItemPanel } from '../pm-plugins/commands/item-panel';
import {
	CloseSelectionOptions,
	TYPE_AHEAD_DECORATION_ELEMENT_ID,
	TYPE_AHEAD_POPUP_CONTENT_CLASS,
} from '../pm-plugins/constants';
import { getPluginState } from '../pm-plugins/utils';
import { typeAheadLoadingMessages } from './loading-messages';
import { MentionQuery } from './MentionQuery';
import type { MentionQueryOptions } from './MentionQuery';
import { SlashQuery } from './SlashQuery';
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

const placeCaretAtQueryEnd = (input: HTMLElement): void => {
	const text = input.lastChild;
	const selection = input.ownerDocument.getSelection();
	if (selection && text instanceof Text) {
		const range = input.ownerDocument.createRange();
		range.setStart(text, text.length);
		range.collapse(true);
		selection.removeAllRanges();
		selection.addRange(range);
	}
};

type InputQueryProps = {
	queryElementRef?: React.RefObject<HTMLSpanElement>;
	activePanel?: TypeAheadItem;
	activeDescendantId?: string;
	allowSpaceInEmptyQuery?: boolean;
	cancel: (props: {
		addPrefixTrigger: boolean;
		forceFocusOnEditor: boolean;
		setSelectionAt: CloseSelectionOptions;
		text: string;
	}) => void;
	editorView: EditorView;
	forceFocus: boolean;
	inlinePlaceholder?: string;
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
		activePanel,
		queryElementRef,
		activeDescendantId,
		allowSpaceInEmptyQuery,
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
		inlinePlaceholder,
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
		activePanel,
		queryElementRef,
		activeDescendantId,
		allowSpaceInEmptyQuery,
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
		inlinePlaceholder,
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
		React.useImperativeHandle(queryElementRef, () => ref.current);
		const inputRef = useRef<HTMLInputElement | null>(null);
		const [query, setQuery] = useState<string | null>(null);
		const [seededPanel, setSeededPanel] = useState<TypeAheadItem | 'closed'>();
		const openingPanel = !!activePanel && activePanel !== seededPanel;
		// Commit a new text child for each open, even when the previous draft was identical.
		const queryText = openingPanel ? '' : query;
		const [hasQuery, setHasQuery] = useState(false);
		const hasInlinePlaceholder = mentionQuery !== undefined || inlinePlaceholder !== undefined;
		const isComposingRef = useRef(false);
		const cleanedInputContent = useCallback(() => {
			const raw = ref.current?.textContent || '';
			return raw;
		}, []);

		const updateQueryPresence = useCallback(() => {
			setHasQuery(isComposingRef.current || cleanedInputContent().length > 0);
		}, [cleanedInputContent]);
		const onQueryInput = useCallback(() => {
			const edited = cleanedInputContent();
			const current = getPluginState(editorView.state)?.activePanel;
			if (
				current?.panel &&
				edited !== (current.panel.draft ?? current.panel.query) &&
				!current.panel.keepOpen?.(edited)
			) {
				setItemPanel(editorView, undefined, edited);
			}
			if (hasInlinePlaceholder) {
				updateQueryPresence();
			}
			if (current || hasInlinePlaceholder) {
				onQueryChange(edited);
			}
		}, [cleanedInputContent, editorView, hasInlinePlaceholder, onQueryChange, updateQueryPresence]);

		const onKeyUp = useCallback(
			(_event: React.KeyboardEvent<HTMLSpanElement>) => {
				const text = cleanedInputContent();

				onQueryChange(text);
				if (hasInlinePlaceholder) {
					updateQueryPresence();
				}
			},
			[onQueryChange, cleanedInputContent, hasInlinePlaceholder, updateQueryPresence],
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
						if (!allowSpaceInEmptyQuery && text.length === 0) {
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
				allowSpaceInEmptyQuery,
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
				const state = getPluginState(editorView.state);
				if ((state?.activePanel || menuInteraction) && isComposing) {
					return;
				}
				if (state?.activePanel) {
					if (state.panelRefs?.onKeyDown.current?.(event)) {
						event.stopPropagation();
						event.preventDefault();
						return;
					}
					// A panel has no list items for Enter or Tab to select.
					if (event.key === 'Enter' || event.key === 'Tab') {
						return;
					}
				} else if (menuInteraction) {
					if (event.key === 'Tab') {
						event.shiftKey ? menuInteraction.selectPrevious() : menuInteraction.selectNext();
						event.stopPropagation();
						event.preventDefault();
						return;
					}

					if (menuInteraction.onKeyDown(event)) {
						event.stopPropagation();
						event.preventDefault();
						return;
					}
				}

				const key = keyNameNormalized(event);
				const verticalPanelArrow = state?.activePanel && (key === 'ArrowUp' || key === 'ArrowDown');
				if (key === 'ArrowLeft' || key === 'ArrowRight' || verticalPanelArrow) {
					const sel = document.getSelection();
					let anchorOffset = sel?.anchorOffset;
					if (seededPanel !== undefined && sel?.anchorNode && element.contains(sel.anchorNode)) {
						// Returning focus from a panel control can put the caret on the span itself.
						// Its DOM offset counts child nodes. Measure text up to the caret instead.
						const beforeCaret = element.ownerDocument.createRange();
						beforeCaret.selectNodeContents(element);
						beforeCaret.setEnd(sel.anchorNode, sel.anchorOffset);
						anchorOffset = beforeCaret.toString().length;
					}
					const movingBefore =
						key === 'ArrowUp' ||
						(key === 'ArrowLeft' && sel && (anchorOffset === 0 || event.metaKey));
					const movingAfter =
						key === 'ArrowDown' ||
						(key === 'ArrowRight' && sel && anchorOffset === element.textContent?.length);
					if (!movingBefore && !movingAfter) {
						return;
					}

					cancel({
						forceFocusOnEditor: true,
						addPrefixTrigger: !removePrefixTriggerOnCancel,
						text: cleanedInputContent(),
						setSelectionAt: movingBefore
							? CloseSelectionOptions.BEFORE_TEXT_INSERTED
							: CloseSelectionOptions.AFTER_TEXT_INSERTED,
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
							if (!hasInlinePlaceholder) {
								onQueryInput();
							}
						}
					}
				}
			};

			const onFocusOut = (event: FocusEvent) => {
				// The plugin that owns the panel handles focus moving between the query, panel and editor.
				if (getPluginState(editorView.state)?.activePanel) {
					return;
				}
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
				if (getPluginState(editorView.state)?.activePanel) {
					return;
				}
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

				if (e.data != null && inputRef.current === null && seededPanel === undefined) {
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
			seededPanel,
			editorView,
			editorView.state,
			hasInlinePlaceholder,
			onQueryInput,
			shouldKeepOpenOnRegisteredMenu,
			menuInteraction,
		]);

		const shouldFocusPicker = forceFocus && !activePanel && seededPanel === undefined;
		useLayoutEffect(() => {
			const hasReopenQuery = typeof reopenQuery === 'string' && reopenQuery.trim().length > 0;
			if (ref.current && shouldFocusPicker) {
				setQuery(hasReopenQuery ? reopenQuery : null);
				setHasQuery(hasReopenQuery);

				const focusQuery = () => {
					if (!ref.current) {
						return;
					}
					if (hasReopenQuery) {
						placeCaretAtQueryEnd(ref.current);
					}

					ref.current.focus();
					setInFocus(true);
				};

				return scheduleFocusAfterAttachment(ref, focusQuery);
			}
		}, [shouldFocusPicker, reopenQuery]);

		const draftToSeed = openingPanel ? (reopenQuery ?? '') : undefined;
		useLayoutEffect(() => {
			if (!activePanel) {
				// Returning to results keeps the browser's live text and selection.
				if (seededPanel !== undefined && seededPanel !== 'closed') {
					setSeededPanel('closed');
				}
				return;
			}
			if (draftToSeed !== undefined) {
				setQuery(draftToSeed);
				setHasQuery(Boolean(draftToSeed.trim()));
				setSeededPanel(activePanel);
				return;
			}
			return scheduleFocusAfterAttachment(ref, () => {
				const input = ref.current;
				if (input) {
					input.focus();
					placeCaretAtQueryEnd(input);
					setInFocus(true);
				}
			});
		}, [activePanel, seededPanel, draftToSeed]);

		const assistiveHintID = TYPE_AHEAD_DECORATION_ELEMENT_ID + '__assistiveHint';
		const intl = useIntl();

		const panelId = activePanel
			? `${getPluginState(editorView.state)?.decorationElement?.id}-panel`
			: undefined;
		const queryElement = (
			<QuerySpanWrapper
				contentEditable={true}
				ref={ref}
				onKeyUp={onKeyUp}
				onInput={activePanel || hasInlinePlaceholder ? onQueryInput : undefined}
				onPaste={hasInlinePlaceholder ? () => queueMicrotask(onQueryInput) : undefined}
				onCompositionStart={
					hasInlinePlaceholder
						? () => {
								isComposingRef.current = true;
								setHasQuery(true);
							}
						: undefined
				}
				onCompositionEnd={
					hasInlinePlaceholder
						? () => {
								isComposingRef.current = false;
								updateQueryPresence();
							}
						: undefined
				}
				role="combobox"
				aria-activedescendant={activePanel ? undefined : resolvedActiveDescendantId}
				aria-controls={panelId ?? resolvedListId}
				aria-autocomplete={activePanel ? 'none' : 'list'}
				aria-expanded={
					!!activePanel || (menuInteraction?.expanded ?? (!isLoading && resolvedOptionCount !== 0))
				}
				aria-haspopup={activePanel ? 'dialog' : menuInteraction ? 'listbox' : undefined}
				aria-label={activePanel ? undefined : menuInteraction?.label}
				aria-labelledby={activePanel ? panelId : menuInteraction ? undefined : assistiveHintID}
				suppressContentEditableWarning
				data-query-prefix={triggerQueryPrefix}
				data-place-holder={intl.formatMessage(
					typeAheadListMessages.quickInsertInputPlaceholderLabel,
				)}
			>
				{queryText === null ? (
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
					queryText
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
				) : inlinePlaceholder !== undefined ? (
					<SlashQuery
						isEmpty={!hasQuery}
						placeholder={inlinePlaceholder}
						prefix={triggerQueryPrefix}
					>
						{queryElement}
					</SlashQuery>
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
					assistiveText={
						!activePanel && (isLoading || resolvedOptionCount === 0) ? emptyListAssistiveText : ''
					}
					isInFocus={resolvedOptionCount === 0 || isInFocus}
					id={TYPE_AHEAD_DECORATION_ELEMENT_ID}
				/>
			</Fragment>
		);
	},
);

InputQuery.displayName = 'InputQuery';
