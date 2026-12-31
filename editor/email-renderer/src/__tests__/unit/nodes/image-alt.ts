import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import type { MediaMetaDataContextItem, MetaDataContext } from '../../../interfaces';
import decisionItem from '../../../nodes/decision-item';
import expand from '../../../nodes/expand';
import media from '../../../nodes/media';
import mediaInline from '../../../nodes/media-inline';
import panel from '../../../nodes/panel';
import taskItem from '../../../nodes/task-item';

const GATE = 'platform_ally_emoji_fixes_various_2';

const serialize = (json: Record<string, unknown>, text?: string, context?: MetaDataContext) => {
	const node = defaultSchema.nodeFromJSON(json);
	return { node, attrs: node.attrs, marks: node.marks, text, context };
};

const withMeta = (id: string, item: MediaMetaDataContextItem): MetaDataContext => ({
	hydration: { mediaMetaData: { [id]: item } },
});

const fileMeta = (mediaType: MediaMetaDataContextItem['mediaType'], name = 'file.bin') => ({
	mediaType,
	mimeType: 'application/octet-stream',
	name,
	size: 10,
});

const renderPanel = () =>
	panel(
		serialize(
			{
				type: 'panel',
				attrs: { panelType: 'info' },
				content: [{ type: 'paragraph', content: [{ type: 'text', text: 'x' }] }],
			},
			'Panel text',
		),
	);

const renderExpand = () =>
	expand(
		serialize(
			{
				type: 'expand',
				attrs: { title: 'More detail' },
				content: [{ type: 'paragraph', content: [{ type: 'text', text: 'x' }] }],
			},
			'Expand body',
		),
	);

const renderDecision = () =>
	decisionItem(
		serialize({ type: 'decisionItem', attrs: { localId: 'd1', state: 'DECIDED' } }, 'Decided'),
	);

const renderTask = (state: 'TODO' | 'DONE') =>
	taskItem(serialize({ type: 'taskItem', attrs: { localId: 't1', state } }, 'Do the thing'));

// Image metadata is what makes the serializer render a real <img> rather than a file lozenge.
const renderMediaImage = (attrs: Record<string, unknown> = {}) =>
	media(
		serialize(
			{ type: 'media', attrs: { collection: 'c', id: 'm1', type: 'file', ...attrs } },
			undefined,
			withMeta('m1', fileMeta('image', 'photo.png')),
		),
	);

// A doc renders as a preview image with the file name beneath it, not as a lozenge.
const renderMediaPreview = () =>
	media(
		serialize(
			{ type: 'media', attrs: { collection: 'c', id: 'm1', type: 'file' } },
			undefined,
			withMeta('m1', fileMeta('doc', 'notes.pdf')),
		),
	);

// Anything that is not an image, video or doc falls through to the generic file lozenge.
const renderMediaLozenge = () =>
	media(
		serialize(
			{ type: 'media', attrs: { collection: 'c', id: 'm1', type: 'file' } },
			undefined,
			withMeta('m1', fileMeta('archive', 'notes.zip')),
		),
	);

const renderMediaInlineLozenge = () =>
	mediaInline(
		serialize(
			{ type: 'mediaInline', attrs: { id: 'm1', type: 'file', collection: 'c' } },
			undefined,
			withMeta('m1', fileMeta('doc', 'notes.pdf')),
		),
	);

// type 'image' is what makes mediaInline render an inline image rather than a lozenge.
const renderMediaInlineImage = (attrs: Record<string, unknown> = {}, context?: MetaDataContext) =>
	mediaInline(
		serialize(
			{ type: 'mediaInline', attrs: { id: 'm1', type: 'image', collection: 'c', ...attrs } },
			undefined,
			context,
		),
	);

describe('image alt text', () => {
	describe('when the accessibility fix is enabled', () => {
		beforeEach(() => {
			passGate(GATE);
		});

		it.each([
			['panel type icon', renderPanel],
			['expand chevron', renderExpand],
			['decision bullet', renderDecision],
			['media preview image and its icon', renderMediaPreview],
			['media lozenge icon', renderMediaLozenge],
			['inline media lozenge icon', renderMediaInlineLozenge],
		])('marks the %s as decorative', (_name, render) => {
			const html = render();

			expect(html).toContain('<img');
			// Every image in the output carries an alt attribute.
			expect(html.match(/<img(?![^>]*\balt=)/gu)).toBeNull();
			expect(html).toContain('alt=""');
		});

		it.each([
			['TODO' as const, 'Incomplete action item'],
			['DONE' as const, 'Completed action item'],
		])('describes a %s action item checkbox', (state, label) => {
			expect(renderTask(state)).toContain(`alt="${label}"`);
		});

		it('prefers the author alt text on a media image', () => {
			expect(renderMediaImage({ alt: 'A graph of usage' })).toContain('alt="A graph of usage"');
		});

		it('falls back to the file name on a media image with no alt text', () => {
			const html = renderMediaImage();

			expect(html).toContain('class="csg-media-img"');
			expect(html).toContain('alt="photo.png"');
		});

		// An inline image took no alt attribute at all without author text, so the fallback chain is
		// the part of the fix that only this case covers.
		it.each<[string, Record<string, unknown>, MetaDataContext | undefined, string]>([
			['prefers the author alt text', { alt: 'A logo' }, undefined, 'A logo'],
			[
				'falls back to the file name',
				{},
				withMeta('m1', fileMeta('image', 'photo.png')),
				'photo.png',
			],
			['leaves an unnamed image decorative', {}, undefined, ''],
		])('%s on an inline media image', (_name, attrs, context, expected) => {
			const html = renderMediaInlineImage(attrs, context);

			expect(html).toContain('<img');
			expect(html).toContain(`alt="${expected}"`);
		});
	});

	describe('when the accessibility fix is disabled', () => {
		beforeEach(() => {
			failGate(GATE);
		});

		it.each([
			['panel type icon', renderPanel],
			['expand chevron', renderExpand],
			['decision bullet', renderDecision],
			['media preview image and its icon', renderMediaPreview],
			['media lozenge icon', renderMediaLozenge],
			['inline media lozenge icon', renderMediaInlineLozenge],
			['TODO action item', () => renderTask('TODO')],
			['media image', () => renderMediaImage()],
			['inline media image', () => renderMediaInlineImage()],
		])('leaves the %s without an alt attribute', (_name, render) => {
			const html = render();

			expect(html).toContain('<img');
			expect(html).not.toContain('alt=');
		});

		it('still passes through author alt text on an inline media image', () => {
			expect(renderMediaInlineImage({ alt: 'A logo' })).toContain('alt="A logo"');
		});

		// The file name only reaches the alt attribute behind the gate.
		it('ignores the file name on an inline media image with no alt text', () => {
			const html = renderMediaInlineImage({}, withMeta('m1', fileMeta('image', 'photo.png')));

			expect(html).toContain('<img');
			expect(html).not.toContain('alt=');
		});
	});
});
