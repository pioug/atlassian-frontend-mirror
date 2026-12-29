import React from 'react';

import { CommentEditor } from '@atlaskit/editor-core/appearance-editor-comment';
import { usePreset } from '@atlaskit/editor-core/use-preset';

import { addCommentAndFullPagePlugins } from './utils/comment-and-full-page-plugins';

export default function Editor(): React.JSX.Element {
	const { preset } = usePreset(addCommentAndFullPagePlugins);

	return <CommentEditor preset={preset} />;
}
