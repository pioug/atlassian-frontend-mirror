/**
 * @jsxRuntime classic
 * @jsx jsx
 * @jsxFrag React.Fragment
 */
import React, { useState } from 'react';

import { AtlassianNavigation } from '@atlaskit/atlassian-navigation/atlassian-navigation';
import { Create } from '@atlaskit/atlassian-navigation/create';
import { useOverflowStatus } from '@atlaskit/atlassian-navigation/overflow';
import { PrimaryButton } from '@atlaskit/atlassian-navigation/primary-button';
import type { PrimaryButtonProps } from '@atlaskit/atlassian-navigation/primary-button/types';
import Button from '@atlaskit/button/default/button';
import { cssMap, jsx } from '@atlaskit/css';
import ButtonItem from '@atlaskit/menu/button-item';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	root: {
		marginTop: token('space.250'),
		textAlign: 'center',
	},
});

const ResponsivePrimaryButton = (props: PrimaryButtonProps) => {
	const overflowStatus = useOverflowStatus();

	return overflowStatus.isVisible ? (
		<PrimaryButton>{props.children}</PrimaryButton>
	) : (
		<ButtonItem>{props.children}</ButtonItem>
	);
};

export default (): React.JSX.Element => {
	const [items, setItems] = useState<JSX.Element[]>([]);

	const insertItems = () =>
		setItems([
			<ResponsivePrimaryButton>Explore</ResponsivePrimaryButton>,
			<ResponsivePrimaryButton>Projects</ResponsivePrimaryButton>,
			<ResponsivePrimaryButton>Dashboards</ResponsivePrimaryButton>,
			<ResponsivePrimaryButton>Apps</ResponsivePrimaryButton>,
			<ResponsivePrimaryButton>Plans</ResponsivePrimaryButton>,
		]);

	const insertSingleItem = () =>
		setItems([...items, <ResponsivePrimaryButton>Foo</ResponsivePrimaryButton>]);
	const clearItems = () => setItems([]);

	return (
		<>
			<AtlassianNavigation
				label="site"
				renderProductHome={() => null}
				renderCreate={() => <Create onClick={console.log} text="Create" />}
				primaryItems={items}
				moreLabel="More"
			/>
			<div css={styles.root}>
				<Button onClick={insertItems}>Insert 5</Button>
				<Button onClick={insertSingleItem}>Insert 1</Button>
				<Button onClick={clearItems}>Clear</Button>
			</div>
		</>
	);
};
