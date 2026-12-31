import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import { BitbucketTransformer } from '../..';

const transformer = new BitbucketTransformer(defaultSchema, { parseExpandMarkdown: true });

function parseExpand(content: string) {
	const code = document.createElement('code');
	code.textContent = content;
	const doc = transformer.parse('<div class="language-expand">' + code.outerHTML + '</div>');
	doc.check();
	return doc;
}

it.each([
	['* [x] done\n* [ ] open\n\n* ordinary', 0],
	['* ordinary\n\n* [x] done\n* [ ] open', 1],
] as const)(
	'keeps consecutive tasks separate from adjacent bullets across edits: %s',
	(body, index) => {
		let doc = parseExpand('Title\n' + body);
		for (let pass = 0; pass < 3; pass++) {
			const expand = doc.child(0);
			expect(expand.childCount).toBe(2);
			const tasks = expand.child(index);
			expect(tasks.type.name).toBe('taskList');
			expect(tasks.childCount).toBe(2);
			expect(tasks.child(0).attrs.state).toBe('DONE');
			expect(tasks.child(0).textContent).toBe('done');
			expect(tasks.child(1).attrs.state).toBe('TODO');
			expect(tasks.child(1).textContent).toBe('open');
			const bullets = expand.child(1 - index);
			expect(bullets.type.name).toBe('bulletList');
			expect(bullets.textContent).toBe('ordinary');
			doc = parseExpand(transformer.encode(doc).split('\n').slice(1, -1).join('\n'));
		}
	},
);

it('splits alternating runs without flattening nested tasks', () => {
	const expand = parseExpand('Title\n* before\n* [x] parent\n    * [ ] child\n* after').child(0);
	expect(expand.childCount).toBe(3);
	expect(expand.child(0).textContent).toBe('before');
	const tasks = expand.child(1);
	expect(tasks.child(0).attrs.state).toBe('DONE');
	expect(tasks.child(1).type.name).toBe('taskList');
	expect(tasks.child(1).child(0).attrs.state).toBe('TODO');
	expect(expand.child(2).textContent).toBe('after');
});

it.each([
	'* [x] keeps an image ![](https://example.org/a.png)',
	'* [x] parent\n    * normal bullet',
	'> * [x] quoted',
])('keeps the literal marker when a task cannot hold the content: %s', (body) => {
	expect(parseExpand('Title\n' + body).textContent).toContain('[x] ');
});
