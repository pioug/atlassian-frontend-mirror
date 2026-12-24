import { bitbucketSchema } from '@atlaskit/adf-schema/schema-bitbucket';
import { JSONTransformer } from '@atlaskit/editor-json-transformer/JSONTransformer-2';
import type { JSONDocNode } from '@atlaskit/editor-json-transformer/types';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import { defaultSchema } from '@atlaskit/editor-test-helpers/schema';

import { BitbucketTransformer } from '../..';

const transformer = new JSONTransformer();
const toJSON = (node: PMNode) => transformer.encode(node);

describe('Bitbucket Transformer', () => {
	it('drops incomplete expand blocks without dropping surrounding paragraphs', () => {
		const transformer = new BitbucketTransformer(bitbucketSchema);
		const root = transformer.buildDOMTree(
			'<p>before</p><div class="language-expand">title only</div>' +
				'<div class="language-expand">empty body\n  </div><div class="language-expand">valid\none\n\n two </div><p>after</p>',
		);

		expect(root.children).toHaveLength(3);
		expect(root.firstElementChild?.textContent).toBe('before');
		const expand = root.children.item(1);
		expect(expand?.getAttribute('data-title')).toBe('valid');
		expect(Array.from(expand?.children ?? [], (p) => p.textContent)).toEqual(['one', ' two']);
		expect(root.lastElementChild?.textContent).toBe('after');
	});

	it('combines constructor link options with per-call code suggestion parsing', () => {
		const transformer = new BitbucketTransformer(bitbucketSchema, {
			disableBitbucketLinkStripping: true,
		});
		const html =
			'<p><a href="/issue/1">issue</a></p><div class="language-suggestion">change\n</div>';
		const enabled = transformer.buildDOMTree(html, { shouldParseCodeSuggestions: true });
		const defaults = transformer.buildDOMTree(html);

		expect(enabled.querySelector('a')?.getAttribute('href')).toBe('/issue/1');
		expect(
			enabled.querySelector('[data-node-type="extension"]')?.getAttribute('data-parameters'),
		).toBe(
			JSON.stringify({
				suggestionIndex: 0,
				suggestionText: 'change',
				extensionTitle: 'Suggesting',
			}),
		);
		expect(defaults.querySelector('div.language-suggestion')?.textContent).toBe('change\n');
		expect(defaults.querySelector('[data-node-type="extension"]')).toBeNull();
	});

	describe('encode', () => {
		const standardEmptyAdf: JSONDocNode = {
			type: 'doc',
			version: 1,
			content: [],
		};

		it('should create a standard empty adf for empty Bitbucket', () => {
			const bitbucketTransformer = new BitbucketTransformer(bitbucketSchema);
			expect(toJSON(bitbucketTransformer.parse(''))).toEqual(standardEmptyAdf);
		});
	});

	describe('task list round-trip', () => {
		// Built with the default (editor-test-helpers) schema because it includes the task nodes
		// that the deprecated bitbucketSchema does not.
		const taskTransformer = new BitbucketTransformer(defaultSchema);

		it('round-trips server task-list HTML through parse and encode to GFM markdown', () => {
			const html =
				'<ul class="task-list">' +
				'<li class="task-list-item"><input type="checkbox" disabled> todo text</li>' +
				'<li class="task-list-item"><input type="checkbox" checked disabled> done text</li>' +
				'</ul>';

			const adf = taskTransformer.parse(html);

			expect(taskTransformer.encode(adf)).toEqual('* [ ] todo text\n* [x] done text\n\n');
		});

		it('only rewrites task lists when the injected schema supports task nodes', () => {
			const html =
				'<ul class="task-list">' +
				'<li class="task-list-item"><input type="checkbox" disabled> a</li>' +
				'<li class="task-list-item"><input type="checkbox" checked disabled> b</li>' +
				'</ul>';

			const collectTypes = (node: PMNode) => {
				const taskItemStates: string[] = [];
				let hasTaskList = false;
				node.descendants((child) => {
					if (child.type.name === 'taskList') {
						hasTaskList = true;
					}
					if (child.type.name === 'taskItem') {
						taskItemStates.push(child.attrs.state);
					}
					return true;
				});
				return { hasTaskList, taskItemStates };
			};

			// bitbucketSchema has no task nodes → left as a plain bullet list, content preserved.
			const bitbucketDoc = new BitbucketTransformer(bitbucketSchema).parse(html);
			expect(collectTypes(bitbucketDoc).hasTaskList).toBe(false);
			expect(bitbucketDoc.firstChild?.type.name).toBe('bulletList');
			expect(bitbucketDoc.textContent).toContain('a');
			expect(bitbucketDoc.textContent).toContain('b');

			// defaultSchema has task nodes → converted to a task list with the right states.
			const defaultDoc = new BitbucketTransformer(defaultSchema).parse(html);
			const { hasTaskList, taskItemStates } = collectTypes(defaultDoc);
			expect(hasTaskList).toBe(true);
			expect(taskItemStates).toEqual(['TODO', 'DONE']);
		});
	});
});
