import React from 'react';

import { Renderer } from '../../entry-points/renderer-default';
import {
	adfHeadingInsideTable,
	adfHeadingNestedExpand,
	adfHeadingNestedLayout,
	adfHeadingsNestedPanel,
} from '../__fixtures__/heading-links';

export const HeadingInsidePanel = (): React.JSX.Element => {
	return (
		<Renderer
			allowHeadingAnchorLinks={{
				allowNestedHeaderLinks: true,
			}}
			adfStage={'stage0'}
			appearance={'full-page'}
			document={adfHeadingsNestedPanel}
		/>
	);
};

export const SimpleHeadingInsideExpand = (): React.JSX.Element => {
	return (
		<Renderer
			allowHeadingAnchorLinks={{
				allowNestedHeaderLinks: true,
			}}
			adfStage={'stage0'}
			appearance={'full-page'}
			document={adfHeadingNestedExpand}
		/>
	);
};

export const SimpleHeadingInsideTable = (): React.JSX.Element => {
	return (
		<Renderer
			allowHeadingAnchorLinks={{
				allowNestedHeaderLinks: true,
			}}
			adfStage={'stage0'}
			appearance={'full-page'}
			allowColumnSorting={true}
			document={adfHeadingInsideTable}
		/>
	);
};

export const SimpleHeadingInsideLayout = (): React.JSX.Element => {
	return (
		<Renderer
			allowHeadingAnchorLinks={{
				allowNestedHeaderLinks: true,
			}}
			adfStage={'stage0'}
			appearance={'full-page'}
			document={adfHeadingNestedLayout}
		/>
	);
};
