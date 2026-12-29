/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import AppsIcon from '@atlaskit/icon/core/apps';
import ChangesIcon from '@atlaskit/icon/core/changes';
import { AtlassianIcon } from '@atlaskit/logo/atlassian-icon';
import { Flex } from '@atlaskit/primitives/compiled/flex';
import Tile from '@atlaskit/tile/tile';
import { token } from '@atlaskit/tokens';

import ImageIcon from '../../common/image-icon';

const styles = cssMap({
	atlassianTile: {
		backgroundColor: token('color.background.brand.bold'),
		borderRadius: token('radius.tile'),
		flexShrink: 0,
		height: '48px',
		width: '48px',
	},
});

type ProviderBrandingProps = {
	providerIcon?: React.ReactNode;
};

function renderProviderIcon(providerIcon: React.ReactNode): React.ReactNode {
	const fallback = <AppsIcon color={token('color.icon.subtle')} label="" />;
	if (typeof providerIcon !== 'string') {
		return providerIcon || fallback;
	}

	const url = providerIcon.trim();
	return url ? (
		<ImageIcon defaultIcon={fallback} hideLoadingSkeleton label="" url={url} />
	) : (
		fallback
	);
}

export default function ProviderBranding({
	providerIcon,
}: ProviderBrandingProps): React.JSX.Element {
	return (
		<Flex alignItems="center" gap="space.100" aria-hidden="true">
			<Flex alignItems="center" justifyContent="center" xcss={styles.atlassianTile}>
				<AtlassianIcon appearance="inverse" label="" size="medium" />
			</Flex>
			<ChangesIcon label="" />
			<Tile backgroundColor="white" hasBorder label="" size="xlarge">
				{renderProviderIcon(providerIcon)}
			</Tile>
		</Flex>
	);
}
