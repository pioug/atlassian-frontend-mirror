import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';

interface Transformer<T> {
	encode: (node: PMNode) => T;
	parse: (content: T) => PMNode;
}

import { MarkdownSerializer } from './serializer';
import { marks } from './serializer-marks';
import { nodes } from './serializer-nodes';

export class SlackTransformer implements Transformer<string> {
	private serializer = new MarkdownSerializer(nodes, marks);

	encode(node: PMNode): string {
		return this.serializer.serialize(node);
	}

	parse(_slackMarkdown: string): PMNode {
		throw new Error('This is not implemented yet');
	}
}
