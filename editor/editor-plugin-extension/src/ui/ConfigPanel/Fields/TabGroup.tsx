/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { useState } from 'react';

// eslint-disable-next-line @atlaskit/ui-styling-standard/use-compiled -- Ignored via go/DSP-18766
import { css, jsx } from '@emotion/react';
import type { WithIntlProps, WrappedComponentProps } from 'react-intl';
import { injectIntl } from 'react-intl';

import type { TabField, TabGroupField } from '@atlaskit/editor-common/extensions/field-definitions';
import Tab from '@atlaskit/tabs/tab';
import TabList from '@atlaskit/tabs/tab-list';
import TabPanel from '@atlaskit/tabs/tab-panel';
import Tabs from '@atlaskit/tabs/tabs';

const panelWrapperStyles = css({
	flexGrow: 1,
	maxWidth: '100%',
});

type Props = {
	field: TabGroupField;
	renderPanel: (tabField: TabField) => JSX.Element;
} & WrappedComponentProps;

const TabGroupImpl = (props: Props) => {
	const { field, renderPanel } = props;
	const { fields } = field;

	const [activeTab, setActiveTab] = useState<number>(() => {
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		const activeTabName = field.defaultTab || fields[0].name;
		const index = fields.findIndex((f) => f.name === activeTabName);
		return Math.max(index, 0);
	});

	const onChange = React.useCallback(
		(index: number) => {
			setActiveTab(index);
		},
		[setActiveTab],
	);

	return (
		<Tabs id={`configPanelTabs-${field.name}`} onChange={onChange} selected={activeTab}>
			<TabList>
				{fields.map(({ name, label }) => (
					<Tab key={`tab-${name}`}>{label}</Tab>
				))}
			</TabList>
			{fields.map((field) => (
				<TabPanel key={`panel-${field.name}`}>
					<div css={panelWrapperStyles}>{renderPanel(field)}</div>
				</TabPanel>
			))}
		</Tabs>
	);
};
TabGroupImpl.displayName = 'TabGroup';

// eslint-disable-next-line @typescript-eslint/no-restricted-types
const TabGroup: React.FC<WithIntlProps<Props>> & {
	WrappedComponent: React.ComponentType<Props>;
} = injectIntl(TabGroupImpl);
export default TabGroup;
