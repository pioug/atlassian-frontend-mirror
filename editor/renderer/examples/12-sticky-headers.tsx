/**
 * @jsxRuntime classic
 * @jsx jsx
 * @jsxFrag React.Fragment
 */
import React from 'react';

import { cssMap, jsx } from '@compiled/react';

import type { DocNode } from '@atlaskit/adf-schema/doc';
import ProviderFactory from '@atlaskit/editor-common/provider-factory/provider-factory';
import { storyMediaProviderFactory } from '@atlaskit/editor-test-helpers/media-provider';
import { Renderer } from '@atlaskit/renderer/default';

import Sidebar from './helper/NavigationNext';
import document from './helper/sticky-headers.adf.json';

const styles = cssMap({
	header: {
		position: 'fixed',
		top: 0,
		width: '100%',
		background: 'green',
		color: 'white',
		textAlign: 'center',
		lineHeight: '30px',
		zIndex: 99,
	},
});

const mediaProvider = storyMediaProviderFactory();
const providerFactory = ProviderFactory.create({ mediaProvider });

export default function Example(): React.JSX.Element {
	const [height, setHeight] = React.useState(30);
	return (
		<>
			<div css={styles.header} style={{ height: `${height}px` }}>
				Hello world <button onClick={() => setHeight(height * 1.5)}>bigger</button>{' '}
				<button onClick={() => setHeight(height * 0.8)}>smaller</button>
			</div>
			<Sidebar showSidebar={true}>
				{(additionalProps: object) => (
					<Renderer
						dataProviders={providerFactory}
						document={document as DocNode}
						allowColumnSorting
						stickyHeaders={{
							offsetTop: height,
							show: true,
						}}
						{...additionalProps}
					/>
				)}
			</Sidebar>
		</>
	);
}
