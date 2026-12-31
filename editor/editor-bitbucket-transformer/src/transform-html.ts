import { renderExpandBody } from './expand-markdown';
import { parseMarkdownFormatting, unescapeHtmlAttribute } from './util';

const TRAILING_NEWLINE_REGEX = /\n$/u;

const AT_MENTION_TITLE_REGEX = /^@(.*?)$/u;

const EMOJI_SRC_ID_REGEX = /([^\/]+)\.[^\/]+$/u;

const SPECIAL_CHARACTERS = /\u200c|↵/gu;
function removeSpecialCharacters(node: Node) {
	if (node.nodeType === 3 && node.textContent) {
		node.textContent = node.textContent.replace(SPECIAL_CHARACTERS, '');
	}

	Array.from(node.childNodes).forEach((child) => removeSpecialCharacters(child));
}

function parseExpand(text: string): { body: string; title: string } | null {
	const newlineIndex = text.indexOf('\n');

	if (newlineIndex === -1) {
		// skip rendering the expand if it doesn’t have multiple lines
		return null;
	}

	const title = text.substring(0, newlineIndex).trim();
	const body = text.substring(newlineIndex + 1);

	if (!body.trim()) {
		return null;
	}

	return {
		title,
		body,
	};
}

function createExpandElement(
	source: Element,
	type: 'expand' | 'nestedExpand',
	title: string,
): HTMLElement {
	const element = source.ownerDocument.createElement('div');
	element.setAttribute('data-node-type', type);
	element.setAttribute('data-title', title);
	if (type === 'expand') {
		element.setAttribute('data-expanded', 'false');
	}
	return element;
}

function appendLegacyExpandBody(expand: HTMLElement, body: string): void {
	// eslint-disable-next-line @atlassian/perf-linting/no-expensive-split-replace -- Ignored via go/ees017 (to be fixed)
	for (const line of body.trim().split('\n')) {
		if (line.trim()) {
			const paragraph = expand.ownerDocument.createElement('p');
			paragraph.textContent = line;
			expand.appendChild(paragraph);
		}
	}
}

function transformExpand(
	source: Element,
	parseExpandMarkdown = false,
	supportsTaskList?: boolean,
): HTMLElement | null {
	const text = source.textContent || '';
	const parsed = parseExpand(text);
	if (!parsed) {
		if (!parseExpandMarkdown) {
			return null;
		}
		// Keep incomplete fences editable as code rather than dropping the user's text.
		const pre = source.ownerDocument.createElement('pre');
		pre.setAttribute('data-language', 'expand');
		pre.textContent = text;
		return pre;
	}

	const expand = createExpandElement(source, 'expand', parsed.title);
	if (!parseExpandMarkdown) {
		appendLegacyExpandBody(expand, parsed.body);
		return expand;
	}

	const body = renderExpandBody(source.ownerDocument, parsed.body, 'expand', supportsTaskList);
	for (const code of body.querySelectorAll('pre > code.language-expand')) {
		const pre = code.parentElement;
		if (pre?.parentNode !== body) {
			continue;
		}
		const child = parseExpand(code.textContent || '');
		if (child) {
			const nested = createExpandElement(code, 'nestedExpand', child.title);
			nested.appendChild(
				renderExpandBody(source.ownerDocument, child.body, 'nestedExpand', supportsTaskList),
			);
			pre.replaceWith(nested);
		}
	}
	expand.appendChild(body);
	return expand;
}

/**
 * This function gets markup rendered by Bitbucket server and transforms it into markup that
 * can be consumed by Prosemirror HTML parser, conforming to our schema.
 */
export function transformHtml(
	html: string,
	options: {
		disableBitbucketLinkStripping?: boolean;
		parseExpandMarkdown?: boolean;
		shouldParseCaptions?: boolean;
		shouldParseCodeSuggestions?: boolean;
		shouldParseImageResizingAttributes?: boolean;
		supportsTaskList?: boolean;
	},
): HTMLElement {
	const el = document.createElement('div');
	el.innerHTML = html;

	// Remove zero-width-non-joiner
	Array.from(el.querySelectorAll('p')).forEach((p: HTMLParagraphElement) => {
		removeSpecialCharacters(p);
	});

	if (options.shouldParseCodeSuggestions) {
		// convert suggestion code block to a suggestion div
		Array.from(el.querySelectorAll('div.language-suggestion')).forEach(function (div, index) {
			// convert to suggestion view mode extension
			const suggestionDiv = document.createElement('div');
			suggestionDiv.setAttribute('data-node-type', 'extension');
			suggestionDiv.setAttribute('data-extension-type', 'com.atlassian.bbc.code-suggestions');
			suggestionDiv.setAttribute('data-extension-key', 'codesuggestions:suggestion-node');
			suggestionDiv.setAttribute('data-local-id', index.toString());
			// remove trailing newline from suggestion text
			const textContent = div.textContent;
			// eslint-disable-next-line @atlassian/perf-linting/no-expensive-split-replace -- Ignored via go/ees017 (to be fixed)
			const suggestionText = textContent ? textContent.replace(TRAILING_NEWLINE_REGEX, '') : '';
			suggestionDiv.setAttribute(
				'data-parameters',
				JSON.stringify({
					suggestionIndex: index,
					suggestionText: suggestionText,
					extensionTitle: 'Suggesting',
				}),
			);
			if (div.parentNode) {
				div.parentNode.insertBefore(suggestionDiv, div);
				div.parentNode.removeChild(div);
			}
		});
	}

	for (const div of el.querySelectorAll('div.language-expand')) {
		const replacement = transformExpand(div, options.parseExpandMarkdown, options.supportsTaskList);
		if (replacement) {
			div.replaceWith(replacement);
		} else {
			div.remove();
		}
	}

	// Convert mention containers, i.e.:
	//   <a href="/abodera/" rel="nofollow" title="@abodera" class="mention mention-me">Artur Bodera</a>
	Array.from(el.querySelectorAll<HTMLLinkElement>('a.mention, a.ap-mention')).forEach(
		(a: HTMLLinkElement) => {
			const span = document.createElement('span');
			span.setAttribute('class', 'editor-entity-mention');
			span.setAttribute('contenteditable', 'false');

			const atlassianId = a.getAttribute('data-atlassian-id') || '';
			if (atlassianId) {
				// Atlassian ID is wrapped in curlies so that it get serialized as @{aid-id} instead of @aid-id
				span.setAttribute('data-mention-id', `{${atlassianId}}`);
			} else {
				const title = a.getAttribute('title') || '';
				if (title) {
					const usernameMatch = title.match(AT_MENTION_TITLE_REGEX);
					if (usernameMatch) {
						const username = usernameMatch[1];
						// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
						span.setAttribute('data-mention-id', username);
					}
				}
			}

			const text = a.textContent || '';
			if (text.indexOf('@') === 0) {
				span.textContent = a.textContent;
			} else {
				span.textContent = `@${a.textContent}`;
			}

			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			a.parentNode!.insertBefore(span, a);
			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			a.parentNode!.removeChild(a);
		},
	);

	// Convert mention containers, i.e.:
	//   <span class="ap-mention" data-atlassian-id="5c09bf77ec71bd223bbe866f">@Scott Demo</span>
	Array.from(el.querySelectorAll<HTMLSpanElement>('span.ap-mention')).forEach(
		(s: HTMLSpanElement) => {
			const span = document.createElement('span');
			span.setAttribute('class', 'editor-entity-mention');
			span.setAttribute('contenteditable', 'false');

			const atlassianId = s.getAttribute('data-atlassian-id') || '';
			span.setAttribute('data-mention-id', `{${atlassianId}}`);

			const text = s.textContent || '';
			span.textContent = text.indexOf('@') === 0 ? text : `@${text}`;

			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			s.parentNode!.insertBefore(span, s);
			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			s.parentNode!.removeChild(s);
		},
	);

	// Parse emojis i.e.
	//     <img src="https://d301sr5gafysq2.cloudfront.net/207268dc597d/emoji/img/diamond_shape_with_a_dot_inside.svg" alt="diamond shape with a dot inside" title="diamond shape with a dot inside" class="emoji">
	Array.from(el.querySelectorAll<HTMLImageElement>('img.emoji')).forEach(
		(img: HTMLImageElement) => {
			const span = document.createElement('span');
			let shortName = img.getAttribute('data-emoji-short-name') || '';

			if (!shortName) {
				// Fallback to parsing Bitbucket's src attributes to find the
				// short name
				const src = img.getAttribute('src');
				const idMatch = !src ? false : src.match(EMOJI_SRC_ID_REGEX);

				if (idMatch) {
					shortName = `:${
						// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
						decodeURIComponent(idMatch[1])
					}:`;
				}
			}

			if (shortName) {
				span.setAttribute('data-emoji-short-name', shortName);
			}

			const id = img.getAttribute('data-emoji-id') || '';
			if (id) {
				span.setAttribute('data-emoji-id', id);
			}

			const text = img.getAttribute('data-emoji-text') || '';
			if (text) {
				span.setAttribute('data-emoji-text', text);
			}

			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			img.parentNode!.insertBefore(span, img);
			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			img.parentNode!.removeChild(img);
		},
	);

	if (!options.disableBitbucketLinkStripping) {
		// Convert all automatic links to plain text, because they will be re-created on render by the server
		Array.from(el.querySelectorAll('a'))
			// Don't convert external links (i.e. not automatic links)
			.filter(
				(a: HTMLAnchorElement) =>
					a.getAttribute('data-is-external-link') !== 'true' &&
					a.getAttribute('data-inline-card') === null,
			)
			.forEach((a: HTMLAnchorElement) => {
				Array.from(a.childNodes).forEach((child) => {
					// Ignored via go/ees005
					// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
					a.parentNode!.insertBefore(child, a);
				});
				// Ignored via go/ees005
				// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
				a.parentNode!.removeChild(a);
			});
	}

	// Convert Bitbucket task lists into the actionList/taskItem markup the ProseMirror schema
	// expects, i.e. rewrite:
	//   <ul class="task-list">
	//     <li class="task-list-item"><input type="checkbox" disabled> todo text</li>
	//     <li class="task-list-item"><input type="checkbox" checked disabled> done text</li>
	//   </ul>
	// into:
	//   <div data-node-type="actionList">
	//     <div data-task-local-id="local-task" data-task-state="TODO">todo text</div>
	//     <div data-task-local-id="local-task" data-task-state="DONE">done text</div>
	//   </div>
	// A `checked` attribute on the <input> marks the item done (DONE), otherwise it is a to-do
	// (TODO).
	// Only rewrite task lists when the injected schema actually supports task nodes. With a schema
	// that lacks them (e.g. the deprecated bitbucketSchema), rewriting the <ul>/<li> into actionList
	// divs the parser can't match would drop the list formatting; leaving it alone keeps it a plain
	// bullet list.
	if (options.supportsTaskList) {
		// Inline-level tags a taskItem can faithfully carry. taskItem holds inline content only, so
		// any other element — a block such as <pre>, <blockquote>, <ol> or a plain <ul>, or an <img>
		// that later becomes a block mediaSingle — has no valid home inside it. An item containing one
		// is therefore left as a plain bullet list rather than converted and lifted out by ProseMirror.
		const INLINE_TASK_ITEM_TAGS = new Set([
			'A',
			'ABBR',
			'B',
			'BR',
			'CITE',
			'CODE',
			'DEL',
			'DFN',
			'EM',
			'I',
			'INS',
			'KBD',
			'MARK',
			'Q',
			'S',
			'SAMP',
			'SMALL',
			'SPAN',
			'STRIKE',
			'STRONG',
			'SUB',
			'SUP',
			'TIME',
			'U',
			'VAR',
			'WBR',
		]);

		// Finds a task item's *own* checkbox. In a tight list it is a direct child of the <li>; in a
		// loose list (items separated by blank lines) Markdown wraps the content in a paragraph, so
		// the checkbox is the first child of a leading <p>. Both forms are accepted, but a checkbox
		// that belongs to a nested task list is never matched (it lives under a nested <ul>/<li>, not
		// a direct-child <input> or leading <p>).
		const getOwnCheckbox = (li: Element): Element | null => {
			// Tight list: the checkbox is a direct child of the <li>.
			const directCheckbox = li.querySelector(':scope > input[type="checkbox"]');
			if (directCheckbox) {
				return directCheckbox;
			}
			const firstElement = li.firstElementChild;
			if (firstElement && firstElement.tagName === 'P') {
				return firstElement.querySelector(':scope > input[type="checkbox"]');
			}
			return null;
		};

		// A task item can be represented faithfully only when its content fits an inline-only
		// taskItem: inline content, optionally followed by a single nested task list (parsed as a
		// following sibling taskList) as its final content. Anything else — no own checkbox, block
		// content taskItem cannot hold, a nested task list that is itself not convertible, or any
		// content after the nested list (which ProseMirror would reparse as a separate task) — makes
		// the item ineligible, so the list it belongs to is left as a plain bullet list instead.
		const isConvertibleTaskItem = (li: Element): boolean => {
			const ownCheckbox = getOwnCheckbox(li);
			if (!ownCheckbox) {
				return false;
			}

			// An element is inline-safe only when it *and every element in its subtree* is an allowed
			// inline tag. Walking the whole subtree (not just the top tag) matters because an allowed
			// wrapper such as <a>, <strong> or <code> can itself contain an <img> — which the image
			// step below turns into a block mediaSingle — or other block content; converting the item
			// would then lift that block out of the inline-only taskItem. The item's own checkbox
			// <input> is the single permitted exception.
			const isInlineSubtree = (element: Element): boolean => {
				if (element !== ownCheckbox && !INLINE_TASK_ITEM_TAGS.has(element.tagName)) {
					return false;
				}
				return Array.from(element.children).every(isInlineSubtree);
			};

			let seenNestedTaskList = false;
			return Array.from(li.childNodes).every((node) => {
				// Element nodes.
				if (node.nodeType === 1) {
					const element = node as Element;
					if (element === ownCheckbox) {
						return true;
					}
					if (element.tagName === 'UL' && element.classList.contains('task-list')) {
						// One nested task list is allowed as the item's final content, and it must itself
						// be convertible so it never leaves a bullet list trapped inside the inline taskItem.
						if (seenNestedTaskList || !isConvertibleTaskList(element)) {
							return false;
						}
						seenNestedTaskList = true;
						return true;
					}
					// Nothing may follow the nested task list — it would become a separate task item.
					if (seenNestedTaskList) {
						return false;
					}
					if (element.tagName === 'P') {
						// A loose list wraps content in <p>; it is unwrapped to inline on conversion, so
						// every element in it (and their subtrees) must be inline-safe. The leading <p>
						// may also carry the item's own checkbox.
						return Array.from(element.children).every(isInlineSubtree);
					}
					// A direct inline element: it and its whole subtree must be inline-safe.
					return isInlineSubtree(element);
				}
				// Text nodes: whitespace between block elements is noise, but real text after the nested
				// task list cannot be represented faithfully.
				if (node.nodeType === 3) {
					return !(seenNestedTaskList && (node.textContent || '').trim() !== '');
				}
				// Comments and other node types are harmless.
				return true;
			});
		};

		// A <ul class="task-list"> is convertible only when it has at least one task item, every
		// direct child is a task item (no mixed ordinary list items), and every item is itself
		// convertible. This is mutually recursive with isConvertibleTaskItem via nested task lists.
		const isConvertibleTaskList = (ul: Element): boolean => {
			const children = Array.from(ul.children);
			const taskItems = children.filter(
				(child) => child.tagName === 'LI' && child.classList.contains('task-list-item'),
			);
			if (taskItems.length === 0 || taskItems.length !== children.length) {
				return false;
			}
			return taskItems.every(isConvertibleTaskItem);
		};

		const convertTaskList = (ul: Element): void => {
			const { ownerDocument, parentNode } = ul;
			if (!ownerDocument || !parentNode) {
				return;
			}

			const actionList = ownerDocument.createElement('div');
			actionList.setAttribute('data-node-type', 'actionList');

			Array.from(ul.querySelectorAll(':scope > li.task-list-item')).forEach((li) => {
				const checkbox = getOwnCheckbox(li);
				// Eligibility was verified up front, so every item has its own checkbox; guard for types.
				if (!checkbox) {
					return;
				}
				const state = checkbox.hasAttribute('checked') ? 'DONE' : 'TODO';

				// Remove the <input>; its only purpose was to carry the checked state.
				checkbox.remove();

				const taskItem = ownerDocument.createElement('div');
				taskItem.setAttribute('data-task-local-id', 'local-task');
				taskItem.setAttribute('data-task-state', state);

				// A loose list wraps each item's content in paragraph(s). taskItem only allows inline
				// content, so unwrap every direct-child <p> in place, separating consecutive paragraphs
				// with a hard break. This preserves a continuation paragraph instead of leaving a stray
				// <p> that would otherwise be parsed as a separate blockTaskItem.
				const paragraphs = Array.from(li.children).filter((child) => child.tagName === 'P');
				paragraphs.forEach((paragraph, paragraphIndex) => {
					if (paragraphIndex > 0) {
						li.insertBefore(ownerDocument.createElement('br'), paragraph);
					}
					while (paragraph.firstChild) {
						li.insertBefore(paragraph.firstChild, paragraph);
					}
					paragraph.remove();
				});

				// Move the remaining item content (the text, and any nested task list) into the task item.
				while (li.firstChild) {
					taskItem.appendChild(li.firstChild);
				}

				actionList.appendChild(taskItem);
			});

			parentNode.insertBefore(actionList, ul);
			parentNode.removeChild(ul);
		};

		// Convert each task list that can be represented faithfully. Lists are visited in document
		// order (outermost first), so a nested task list is moved into its parent taskItem before it
		// is itself converted, ending up as a sibling taskList. An unconvertible list is skipped and
		// left as a plain bullet list; a convertible list never contains an unconvertible nested one,
		// so a bullet list can never end up trapped inside an inline-only taskItem.
		Array.from(el.querySelectorAll('ul.task-list')).forEach((ul: Element) => {
			// taskList is not valid ADF content inside a blockquote; converting one there produces a
			// corrupt document (ProseMirror cannot place the taskList and mangles it into a stray
			// ordered list), so leave a quoted task list as a plain bullet list.
			if (ul.closest('blockquote')) {
				return;
			}
			if (isConvertibleTaskList(ul)) {
				convertTaskList(ul);
			}
		});
	}

	// Parse images
	// Not using :pseudo because of IE11 bug:
	// https://developer.microsoft.com/en-us/microsoft-edge/platform/issues/16104908/
	Array.from(el.querySelectorAll('img'))
		.filter((img) => !img.classList.contains('emoji'))
		.forEach((img: HTMLImageElement) => {
			const { parentNode } = img;

			if (!parentNode) {
				return;
			}

			// Parse caption BEFORE potentially lifting the image node
			// This ensures we can still find the figcaption when the image is inside a figure
			let captionText = '';
			if (options.shouldParseCaptions) {
				// Option 1: Check for figcaption sibling (if img is inside figure)
				const figure = img.closest('figure');
				if (figure) {
					const figcaption = figure.querySelector('figcaption');
					if (figcaption) {
						captionText = figcaption.textContent || '';
					}
				}

				// Option 2: Check for title attribute
				if (!captionText && img.getAttribute('title')) {
					captionText = img.getAttribute('title') || '';
				}

				// Option 3: Check for data-caption attribute
				if (!captionText && img.getAttribute('data-caption')) {
					captionText = img.getAttribute('data-caption') || '';
					// Properly unescape HTML entities that were escaped during serialization
					captionText = unescapeHtmlAttribute(captionText);
				}
			}

			/**
			 * Lift image node if parent isn't the root-element
			 */
			if (parentNode !== el) {
				const isValidPath = validateImageNodeParent(parentNode);
				if (!isValidPath) {
					liftImageNode(parentNode, img);
				}
			}

			/**
			 * Replace image with media node
			 */
			const mediaSingle = document.createElement('div');
			mediaSingle.setAttribute('data-node-type', 'mediaSingle');

			// parses media resizing attributes and adds them to the mediaSingle node
			if (options.shouldParseImageResizingAttributes) {
				const dataLayout = img.getAttribute('data-layout');
				const dataWidth = img.getAttribute('data-width');
				const dataWidthType = img.getAttribute('data-width-type');

				if (dataLayout && dataLayout !== 'null' && dataLayout !== 'undefined') {
					mediaSingle.setAttribute('data-layout', dataLayout);
				}

				if (dataWidth && dataWidth !== 'null' && dataWidth !== 'undefined') {
					mediaSingle.setAttribute('data-width', dataWidth);
				}

				if (dataWidthType && dataWidthType !== 'null' && dataWidthType !== 'undefined') {
					mediaSingle.setAttribute('data-width-type', dataWidthType);
				}
			}

			const media = document.createElement('div');
			media.setAttribute('data-node-type', 'media');
			media.setAttribute('data-type', 'external');
			media.setAttribute('data-alt', img.getAttribute('alt') || '');
			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			media.setAttribute('data-url', img.getAttribute('src')!);

			mediaSingle.appendChild(media);

			// Create caption node if we have caption text (parsed earlier)
			if (options.shouldParseCaptions && captionText.trim()) {
				const caption = document.createElement('div');
				caption.setAttribute('data-node-type', 'caption');

				// Parse markdown formatting into HTML elements
				// This converts common markdown patterns to their HTML equivalents
				// which ProseMirror can then parse into the correct ADF nodes
				let parsedContent = captionText;

				// Escape HTML entities first to prevent XSS
				// eslint-disable-next-line @atlassian/perf-linting/no-expensive-split-replace -- Ignored via go/ees017 (to be fixed)
				parsedContent = parsedContent
					.replace(/&/gu, '&amp;')
					.replace(/</gu, '&lt;')
					.replace(/>/gu, '&gt;')
					.replace(/"/gu, '&quot;')
					.replace(/'/gu, '&#39;');

				// Parse different marks that may exist in markdown using pre-compiled patterns
				parsedContent = parseMarkdownFormatting(parsedContent);

				caption.innerHTML = parsedContent;

				mediaSingle.appendChild(caption);
			}

			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			img.parentNode!.insertBefore(mediaSingle, img);
			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			img.parentNode!.removeChild(img);
		});

	function validateImageNodeParent(node: Node): boolean {
		const ALLOWED_PARENTS = ['LI', 'UL', 'OL', 'TD', 'TH', 'TR', 'TBODY', 'THEAD', 'TABLE'];

		if (
			options.parseExpandMarkdown &&
			node instanceof HTMLElement &&
			node.matches('[data-node-type="expand"], [data-node-type="nestedExpand"]')
		) {
			return true;
		}
		if (node === el) {
			return true;
		}

		if (ALLOWED_PARENTS.indexOf(node.nodeName) === -1) {
			return false;
		}

		if (!node.parentNode) {
			return false;
		}

		return validateImageNodeParent(node.parentNode);
	}

	function liftImageNode(node: Node, img: HTMLImageElement) {
		let foundParent = false;
		let parent = node;
		while (!foundParent) {
			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			foundParent = validateImageNodeParent(parent.parentNode!);
			if (!foundParent) {
				// Ignored via go/ees005
				// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
				parent = parent.parentNode!;
			}
		}

		const cloned = parent.cloneNode();
		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
		const target = parent !== el ? parent.parentNode! : el;

		while (img.nextSibling) {
			cloned.appendChild(img.nextSibling);
		}

		if (node !== parent) {
			while (node.nextSibling) {
				cloned.appendChild(node.nextSibling);
			}
		}

		if (parent.nextSibling) {
			target.insertBefore(cloned, parent.nextSibling);
			target.insertBefore(img, cloned);
		} else {
			target.appendChild(img);
			target.appendChild(cloned);
		}

		/**
		 * If the splitting operation results in
		 * the old parent being empty, remove it
		 */
		if (node.childNodes.length === 0) {
			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			node.parentNode!.removeChild(node);
		}

		/**
		 * Remove cloned element if it's empty.
		 */
		if (cloned.childNodes.length === 0) {
			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			cloned.parentNode!.removeChild(cloned);
		}
	}

	// Remove any remaining figcaption elements to prevent them from being parsed as paragraphs
	// This handles cases where figcaptions exist but weren't processed by the image logic above
	Array.from(el.querySelectorAll('figcaption')).forEach((figcaption: HTMLElement) => {
		figcaption.remove();
	});

	return el;
}
