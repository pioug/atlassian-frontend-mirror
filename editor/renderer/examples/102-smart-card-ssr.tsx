/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { useEffect } from 'react';

import { hydrateRoot } from 'react-dom/client';
import ReactDOMServer from 'react-dom/server';
import { IntlProvider } from 'react-intl';

import type { DocNode } from '@atlaskit/adf-schema/doc';
import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { cssMap, jsx } from '@atlaskit/css';
import CardClient from '@atlaskit/link-provider/client';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import {
	url,
	cardState,
	atlassianProjectUrl,
	atlassianProjectCardState,
} from '@atlaskit/media-test-helpers/smart-card-state';
import type { RendererProps } from '@atlaskit/renderer/core';
import { Renderer } from '@atlaskit/renderer/default';
import { token } from '@atlaskit/tokens';

import smartCardAdf from './helper/ssr-smart-card.json';

const styles = cssMap({
	frame: {
		width: '1200px',
		marginTop: token('space.150'),
		marginRight: token('space.150'),
		marginBottom: token('space.150'),
		marginLeft: token('space.150'),
	},
	title: {
		display: 'flex',
		justifyContent: 'center',
	},
});

type PageProps = {
	title: string;
};

const Page = ({ title }: PageProps) => {
	const rendererProps: Partial<RendererProps> = {
		smartLinks: {
			ssr: true,
		},
	};
	const storeOptions = {
		initialState: {
			[url]: cardState,
			[atlassianProjectUrl]: atlassianProjectCardState,
		},
	};
	return (
		<div css={styles.frame} style={{ border: `${token('border.width')} solid` }}>
			<div css={styles.title}>
				<h3>{title}</h3>
			</div>
			<IntlProvider locale="en">
				<SmartCardProvider storeOptions={storeOptions} client={new CardClient('staging')}>
					<Renderer
						document={smartCardAdf as DocNode}
						schema={defaultSchema}
						appearance="full-page"
						enableSsrInlineScripts={true}
						{...rendererProps}
					/>
				</SmartCardProvider>
			</IntlProvider>
		</div>
	);
};

const runSSR = (containerId: string, hydrate?: boolean) => {
	const title = hydrate ? 'Renderer SSR + Hydration' : 'Renderer SSR Only';
	const txt = ReactDOMServer.renderToString(<Page title={title} />);
	const container = document.querySelector(`#${containerId}`);

	if (container) {
		container.innerHTML = txt;
		hydrate && hydrateRoot(container, <Page title={title} />);
	}
};

export default (): React.JSX.Element => {
	const serverOnlyId = 'container-ssr';
	const hydrationId = 'container-hydration';

	useEffect(() => {
		runSSR(serverOnlyId);
		runSSR(hydrationId, true);
	}, []);

	return (
		<div>
			<div id={serverOnlyId}></div>
			<div id={hydrationId}></div>
			<div>
				<Page title="SPA" />
			</div>
		</div>
	);
};
