import React, { useEffect, useRef } from 'react';

import { hydrateRoot, type Root } from 'react-dom/client';
import ReactDOMServer from 'react-dom/server';
import { IntlProvider } from 'react-intl';

import type { DocNode } from '@atlaskit/adf-schema/doc';
import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import type { SSR } from '@atlaskit/media-common/main-types';
import type { MediaClientConfig } from '@atlaskit/media-core/auth';
import { createStorybookMediaClientConfig } from '@atlaskit/media-test-helpers/mediaClientProvider';
import { Renderer } from '@atlaskit/renderer/default';

import doc from './helper/ssr-media-adf.json';

const getMediaClientConfig = async () => {
	const mediaClientConfig = createStorybookMediaClientConfig();
	const initialAuth = await mediaClientConfig.authProvider();
	return {
		...mediaClientConfig,
		initialAuth,
	};
};

type PageProps = {
	mediaClientConfig: MediaClientConfig;
	ssr: SSR;
	title: string;
};

const Page = ({ ssr, title, mediaClientConfig }: PageProps) => {
	const rendererProps = {
		media: {
			enableSyncMediaCard: true,
			ssr: {
				mode: ssr,
				config: mediaClientConfig, // TODO: MEX-1260 - update example to use Media Mock
			},
		},
	};
	return (
		// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
		<div style={{ width: 1200 }}>
			{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
			<div style={{ display: 'flex', justifyContent: 'center' }}>
				<h3>{title}</h3>
			</div>
			<IntlProvider locale="en">
				<Renderer
					document={doc as DocNode}
					schema={defaultSchema}
					appearance="full-page"
					{...rendererProps}
				/>
			</IntlProvider>
		</div>
	);
};

export default function MediaSsrExample(): React.JSX.Element {
	const serverOnly = useRef<HTMLDivElement>(null);
	const hydration = useRef<HTMLDivElement>(null);

	useEffect(() => {
		let cancelled = false;
		let root: Root | undefined;

		const renderExamples = async () => {
			const mediaClientConfig = await getMediaClientConfig();
			if (cancelled || !serverOnly.current || !hydration.current) {
				return;
			}

			serverOnly.current.innerHTML = ReactDOMServer.renderToString(
				<Page ssr="server" title="Renderer SSR Only" mediaClientConfig={mediaClientConfig} />,
			);
			const hydrationTitle = 'Renderer SSR + Hydration';
			hydration.current.innerHTML = ReactDOMServer.renderToString(
				<Page ssr="server" title={hydrationTitle} mediaClientConfig={mediaClientConfig} />,
			);
			root = hydrateRoot(
				hydration.current,
				<Page ssr="client" title={hydrationTitle} mediaClientConfig={mediaClientConfig} />,
			);
		};
		void renderExamples();

		return () => {
			cancelled = true;
			const mountedRoot = root;
			if (mountedRoot) {
				// Let React finish unmounting the outer example before disposing its nested root.
				queueMicrotask(() => mountedRoot.unmount());
			}
		};
	}, []);

	return (
		<div>
			<div id="container-ssr" ref={serverOnly} />
			<div id="container-hydration" ref={hydration} />
		</div>
	);
}
