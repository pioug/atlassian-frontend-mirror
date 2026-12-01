import React from 'react';

import CodeBlock from '@atlaskit/code/code-block';

const query = `MATCH (issue { ari: $ari })
RETURN issue
LIMIT 1`;

export default function CypherExample(): React.JSX.Element {
	return <CodeBlock language="cypher" text={query} />;
}
