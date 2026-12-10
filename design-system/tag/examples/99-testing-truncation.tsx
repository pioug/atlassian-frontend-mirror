import React from 'react';

import { cssMap } from '@atlaskit/css';
import { Box } from '@atlaskit/primitives/compiled/box';
import TagGroup from '@atlaskit/tag-group/tag-group';
import Tag from '@atlaskit/tag/removable-tag';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	truncate: {
		width: '80px',
		borderWidth: token('border.width'),
		borderStyle: 'solid',
		borderColor: token('color.border.accent.red'),
	},
});

export default (): React.JSX.Element => (
	<Box xcss={styles.truncate} role="group" aria-label="Truncation examples">
		<TagGroup label="Tag types">
			<Tag text="Base Tag" testId="standard" isRemovable={false} />
			<Tag text="Linked Tag" href="/components/tag" isRemovable={false} />
			<Tag text="Rounded Tag" appearance="rounded" isRemovable={false} />
			<Tag text="Removable button" />
		</TagGroup>
		<TagGroup alignment="end" label="Tag types with alignment">
			<Tag text="Base Tag" isRemovable={false} />
			<Tag text="Linked Tag" href="/components/tag" isRemovable={false} />
			<Tag text="Rounded Tag" appearance="rounded" isRemovable={false} />
			<Tag text="Removable button" />
		</TagGroup>
	</Box>
);
