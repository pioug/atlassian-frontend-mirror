/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import Breadcrumbs from '@atlaskit/breadcrumbs/breadcrumbs';
import { BreadcrumbsItem } from '@atlaskit/breadcrumbs/breadcrumbs-item';
import ButtonGroup from '@atlaskit/button/button-group';
import Button from '@atlaskit/button/default/button';
import { cssMap, jsx } from '@atlaskit/css';
import __noop from '@atlaskit/ds-lib/noop';
import PageHeader from '@atlaskit/page-header/page-header';
import { Text } from '@atlaskit/primitives/compiled/text';
import Select from '@atlaskit/select/default';
import TextField from '@atlaskit/textfield/text-field';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	root: {
		display: 'flex',
	},
});

const breadcrumbs = (
	<Breadcrumbs onExpand={__noop}>
		<BreadcrumbsItem text="Teams" key="Teams" />
		<BreadcrumbsItem text="Design System Team" key="Design System Team" />
	</Breadcrumbs>
);
const actionsContent = (
	<ButtonGroup label="Content actions">
		<Button appearance="primary">Edit page</Button>
		<Button>Share</Button>
		<Button aria-label="More actions">...</Button>
	</ButtonGroup>
);
const barContent = (
	<div css={styles.root}>
		{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
		<div style={{ flex: '0 0 200px' }}>
			<TextField isCompact aria-label="Filter" />
		</div>
		{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
		<div style={{ flex: '0 0 200px', marginLeft: token('space.100') }}>
			<Select spacing="compact" label="Choose an option" />
		</div>
	</div>
);

const PageHeaderComplexExample = (): React.JSX.Element => {
	return (
		<React.Fragment>
			<Text as="p">
				Controls on this page do not have any interactions and are for example only.
			</Text>
			<PageHeader breadcrumbs={breadcrumbs} actions={actionsContent} bottomBar={barContent}>
				Introducing the Design System Team
			</PageHeader>
		</React.Fragment>
	);
};

export default PageHeaderComplexExample;
