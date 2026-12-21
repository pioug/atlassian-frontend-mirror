import React from 'react';

import CodeBlock from '@atlaskit/code/code-block';

const snippet = `function formatIssueTitle(key: string, summary: string) {
  return key + ': ' + summary;
}`;

export default function CodeBlockExample(): React.JSX.Element {
	return <CodeBlock highlight="2" language="typescript" text={snippet} />;
}
