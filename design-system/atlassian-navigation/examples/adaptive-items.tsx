/**
 * @jsxRuntime classic
 * @jsx jsx
 * @jsxFrag React.Fragment
 */
import React, { useEffect, useState } from 'react';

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

const sizes = ['100%', '75%', '50%', '25%'];

export default (): React.JSX.Element => {
	const [size, setSize] = useState(0);
	const [items, setItems] = useState<JSX.Element[]>([]);
	const sizeIndex = size % sizes.length;
	useEffect(() => {
		setItems([
			<ResponsivePrimaryButton>Explore</ResponsivePrimaryButton>,
			<ResponsivePrimaryButton>Projects</ResponsivePrimaryButton>,
			<ResponsivePrimaryButton>Dashboards</ResponsivePrimaryButton>,
			<ResponsivePrimaryButton>Apps</ResponsivePrimaryButton>,
			<ResponsivePrimaryButton>Plans</ResponsivePrimaryButton>,
		]);
	}, []);

	return (
		<>
			{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
			<div style={{ width: sizes[sizeIndex], minWidth: 180 }}>
				<AtlassianNavigation
					label="site"
					renderProductHome={() => null}
					renderCreate={() => <Create onClick={console.log} text="Create" />}
					primaryItems={items}
					moreLabel="More"
				/>
			</div>

			<div css={styles.root}>
				<Button onClick={() => setSize((prev) => prev + 1)}>
					Set width to {sizes[(sizeIndex + 1) % sizes.length]}
				</Button>
			</div>
		</>
	);
};
