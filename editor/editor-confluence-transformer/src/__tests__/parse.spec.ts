import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import parse from '../parse';

describe('Confluence storage parsing', () => {
	it('imports multilined code from rendered syntax highlighter and noformat blocks', () => {
		const doc = parse(
			'<div><div class="syntaxhighlighter js"><div class="container"><div>one</div><div>two</div></div></div></div>' +
				'<div class="preformatted"><pre>raw\n  line</pre></div>',
			schema,
		);

		expect(doc.childCount).toBe(2);
		expect(doc.child(0).attrs.language).toBe('js');
		expect(doc.child(0).textContent).toBe('one\ntwo');
		expect(doc.child(1).type).toBe(schema.nodes.codeBlock);
		expect(doc.child(1).textContent).toBe('raw\n  line');
	});

	it('reads mention identifiers and labels from bare and linked storage mentions', () => {
		const bare = '<fab:mention atlassian-id="user-id"><![CDATA[Alex]]></fab:mention>';
		const doc = parse('<p>' + bare + '<fab:link>' + bare + '</fab:link></p>', schema);

		expect(doc.child(0).childCount).toBe(2);
		expect(doc.child(0).child(0).attrs).toMatchObject({ id: 'user-id', text: 'Alex' });
		expect(doc.child(0).child(1).eq(doc.child(0).child(0))).toBe(true);
	});

	it('rejects invalid media container cardinality and child types', () => {
		expect(() => parse('<fab:media-group/>', schema)).toThrow('at least one <fab:media>');
		expect(() => parse('<fab:media-group><p>x</p></fab:media-group>', schema)).toThrow(
			'can only have <fab:media>',
		);
		expect(() => parse('<fab:media-single/>', schema)).toThrow('must have only one <fab:media>');
		expect(() => parse('<fab:media-single><p>x</p></fab:media-single>', schema)).toThrow(
			'can only have <fab:media>',
		);
	});

	it('imports editor-view code macros with their title and original lines', () => {
		const parsed = parse(
			'<table class="wysiwyg-macro" data-macro-name="code" data-macro-parameters="language=js|title=Sample">' +
				'<tbody><tr><td><pre>first\n  second</pre></td></tr></tbody></table>',
			schema,
		);

		expect(parsed.childCount).toBe(2);
		expect(parsed.child(0).type).toBe(schema.nodes.heading);
		expect(parsed.child(0).attrs.level).toBe(5);
		expect(parsed.child(0).textContent).toBe('Sample');
		expect(parsed.child(1).attrs.language).toBe('js');
		expect(parsed.child(1).textContent).toBe('first\n  second');
	});

	it('imports a block extension with its rich body, parameters, and placeholder metadata', () => {
		const parsed = parse(
			'<ac:structured-macro ac:name="diagram" ac:macro-id="m1" ac:schema-version="2">' +
				'<ac:parameter ac:name="theme">dark</ac:parameter><fab:display-type>BLOCK</fab:display-type>' +
				'<fab:placeholder-url>/preview</fab:placeholder-url><ac:rich-text-body><p>caption</p></ac:rich-text-body>' +
				'</ac:structured-macro>',
			schema,
		);
		const extension = parsed.child(0);

		expect(extension.type).toBe(schema.nodes.bodiedExtension);
		expect(extension.textContent).toBe('caption');
		expect(extension.attrs).toMatchObject({
			extensionType: 'com.atlassian.confluence.macro.core',
			extensionKey: 'diagram',
			parameters: {
				macroParams: { theme: { value: 'dark' } },
				macroMetadata: {
					macroId: { value: 'm1' },
					schemaVersion: { value: '2' },
					placeholder: [{ type: 'image', data: { url: '/preview' } }],
				},
			},
		});
	});

	it('retains task identifiers, states, and marked text while ignoring other list children', () => {
		const doc = parse(
			'<ac:task-list><ignored/><ac:task><ac:task-id>42</ac:task-id>' +
				'<ac:task-status>complete</ac:task-status><ac:task-body><b>review</b></ac:task-body></ac:task>' +
				'<ac:task><ac:task-id>43</ac:task-id><ac:task-status>incomplete</ac:task-status></ac:task></ac:task-list>',
			schema,
		);

		const list = doc.child(0);
		expect(list.type).toBe(schema.nodes.taskList);
		expect(list.childCount).toBe(2);
		expect(list.child(0).attrs).toMatchObject({ localId: '42', state: 'DONE' });
		expect(
			list
				.child(0)
				.child(0)
				.eq(schema.text('review', [schema.marks.strong.create()])),
		).toBe(true);
		expect(list.child(1).attrs).toMatchObject({ localId: '43', state: 'TODO' });
		expect(list.child(1).childCount).toBe(0);
	});

	it('decodes embedded ADF while retaining surrounding native paragraphs', () => {
		const doc = parse(
			'<p>before</p><fab:adf><![CDATA[{"type":"rule"}]]></fab:adf><p>after</p>',
			schema,
		);

		expect(doc.childCount).toBe(3);
		expect(doc.child(0).textContent).toBe('before');
		expect(doc.child(1).type).toBe(schema.nodes.rule);
		expect(doc.child(2).textContent).toBe('after');
	});
});
