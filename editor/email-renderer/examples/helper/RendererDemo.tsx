/* eslint-disable no-console */

import React, { useCallback, useEffect, useRef, useState } from 'react';

import { getSchemaBasedOnStage } from '@atlaskit/adf-schema/schema-default';
import { token } from '@atlaskit/tokens';

import EmailSerializer from '../../src';
import type { MetaDataContext } from '../../src/interfaces';
import { document as storyDataDocument } from './story-data';

export interface DemoRendererProps {
	document?: object;
	maxHeight?: number;
	serializer: 'email';
	truncationEnabled?: boolean;
}

export interface DemoRendererState {
	input: string;
}
const context: MetaDataContext = {
	hydration: {
		mediaMetaData: {
			'media-type-image': {
				name: 'Dark wallpaper theme.jpg',
				mediaType: 'image',
				mimeType: 'image/jpeg',
				size: 54981,
			},
			'media-type-doc': {
				name: 'My bachelor thesis.pdf',
				mediaType: 'doc',
				mimeType: 'application/pdf',
				size: 12345,
			},
			'media-type-video': {
				name: 'Metallica full concert.mpeg',
				mediaType: 'video',
				mimeType: 'vide/mpeg',
				size: 982347,
			},
			'media-type-audio': {
				name: 'The sound of silence.mp3',
				mediaType: 'audio',
				mimeType: 'audio/mpeg',
				size: 98734,
			},
			'media-type-archive': {
				name: 'The Slackening.zip',
				mediaType: 'archive',
				mimeType: 'application/zip',
				size: 4383,
			},
			'media-type-unknown': {
				name: '',
				mediaType: 'unknown',
				mimeType: 'unknown',
				size: 54981,
			},
		},
	},
};

const defaultSchema = getSchemaBasedOnStage('stage0');

/**
 * Text area holding an ADF document with the serialised e-mail HTML rendered below it.
 */
export default function RendererDemo({
	document: documentProp,
	serializer,
}: DemoRendererProps): React.JSX.Element {
	const [emailSerializer] = useState(
		() =>
			new EmailSerializer(defaultSchema, {
				isImageStubEnabled: true,
				isInlineCSSEnabled: true,
			}),
	);
	const emailRef = useRef<HTMLIFrameElement | undefined>(undefined);
	const inputBox = useRef<HTMLTextAreaElement | null>(null);
	const emailTextareaRef = useRef<any>(undefined);

	const [input, setInput] = useState<DemoRendererState['input']>(() =>
		JSON.stringify(!!documentProp ? documentProp : storyDataDocument, null, 2),
	);

	// The iframe ref callback and the effect below serialise the input of the latest render, as
	// `this.state.input` was.
	const latestInput = useRef(input);
	latestInput.current = input;

	const onComponentRendered = useCallback(() => {
		try {
			const doc = JSON.parse(latestInput.current);
			const node = defaultSchema.nodeFromJSON(doc);
			const { result: html } = emailSerializer.serializeFragmentWithImages(node.content, context);

			if (emailRef.current && emailRef.current.contentDocument && html) {
				emailRef.current.contentDocument.body.innerHTML = html;
				emailTextareaRef.current.value = html;
			}
		} catch (ex) {
			console.error(ex);
			// pass
		}
	}, [emailSerializer]);

	const onEmailRef = useCallback(
		(ref: HTMLIFrameElement | null) => {
			emailRef.current = ref || undefined;

			if (ref && ref.contentDocument) {
				// reset padding/margin for empty iframe with about:src URL
				ref.contentDocument.body.style.padding = '0';
				ref.contentDocument.body.style.margin = '0';

				onComponentRendered();
			}
		},
		[onComponentRendered],
	);

	// After every render, as `componentDidMount` and `componentDidUpdate` did.
	useEffect(() => {
		onComponentRendered();
	});

	const renderEmail = () => {
		if (serializer !== 'email') {
			return null;
		}

		try {
			JSON.parse(input);

			return (
				<div>
					<h1>E-mail HTML</h1>
					<iframe
						ref={onEmailRef}
						frameBorder="0"
						src="about:blank"
						// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
						style={{ width: '100%', height: '800px' }}
						title="Email HTML Preview"
					/>
				</div>
			);
		} catch (ex) {
			console.error(ex instanceof Error ? ex.stack : ex);
			return null;
		}
	};

	const copyHTMLToClipboard = () => {
		if (!emailTextareaRef.current) {
			return;
		}
		emailTextareaRef.current.select();
		document.execCommand('copy');
	};

	const onDocumentChange = () => {
		if (inputBox.current) {
			setInput(inputBox.current.value);
		}
	};

	return (
		<div
			// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
			style={{ padding: token('space.250') }}
		>
			{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
			<fieldset style={{ marginBottom: token('space.250') }}>
				<legend>Input</legend>
				{/* eslint-disable-next-line @atlaskit/design-system/no-html-textarea */}
				<textarea
					id="renderer-value-input"
					style={{
						// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
						boxSizing: 'border-box',
						border: `${token('border.width')} solid lightgray`,
						// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
						fontFamily: 'monospace',
						// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
						fontSize: 16,
						// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
						padding: token('space.150'),
						// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
						width: '100%',
						// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
						height: 320,
					}}
					ref={inputBox}
					onChange={onDocumentChange}
					value={input}
				/>
				<span>
					<button onClick={copyHTMLToClipboard}>Copy HTML to clipboard</button>
					{/* eslint-disable-next-line @atlaskit/design-system/no-html-textarea */}
					<textarea
						// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
						style={{ width: '0px', height: '0px' }}
						ref={emailTextareaRef}
					/>
				</span>
			</fieldset>
			{renderEmail()}
		</div>
	);
}
