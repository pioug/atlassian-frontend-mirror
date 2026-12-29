import React, { useState } from 'react';

import Button from '@atlaskit/button/default/button';
import { FullPageEditor } from '@atlaskit/editor-core/appearance-editor-full-page';
import { FullWidthEditor } from '@atlaskit/editor-core/appearance-editor-full-width';
import { usePreset } from '@atlaskit/editor-core/use-preset';

import { addCommentAndFullPagePlugins } from './utils/comment-and-full-page-plugins';

export default function Editor(): React.JSX.Element {
	const { preset } = usePreset(addCommentAndFullPagePlugins);
	const [fullWidth, setFullWidth] = useState(false);

	return (
		<>
			<Button
				onClick={() => {
					setFullWidth((current) => !current);
				}}
			>
				{fullWidth ? 'Use full-page' : 'Use full-width'}
			</Button>
			{fullWidth ? (
				<FullWidthEditor preset={preset} />
			) : (
				<FullPageEditor appearance="full-page" preset={preset} />
			)}
		</>
	);
}
