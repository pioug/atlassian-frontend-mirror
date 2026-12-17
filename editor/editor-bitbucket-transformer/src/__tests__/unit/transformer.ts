import { bitbucketSchema } from '@atlaskit/adf-schema/schema-bitbucket';
import { JSONTransformer } from '@atlaskit/editor-json-transformer/JSONTransformer-2';
import type { JSONDocNode } from '@atlaskit/editor-json-transformer/types';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';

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
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(root.children[1].getAttribute('data-title')).toBe('valid');
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(Array.from(root.children[1].children, (p) => p.textContent)).toEqual(['one', ' two']);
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
});
