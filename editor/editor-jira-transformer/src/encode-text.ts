import type { Node as PMNode, Schema } from '@atlaskit/editor-prosemirror/model';

const FRAGMENT_HREF_REGEX = /^#/u;

/**
 * Encodes a text node and its marks as the HTML JIRA expects
 */
export function encodeText(doc: Document, schema: Schema, node: PMNode): DocumentFragment | Text {
	if (node.text) {
		const root = doc.createDocumentFragment();
		let elem: Node = root;
		const { code, em, link, typeAheadQuery, strike, strong, subsup, underline, textColor } =
			schema.marks;

		for (const mark of node.marks) {
			switch (mark.type) {
				case strong:
					elem = elem.appendChild(doc.createElement('b'));
					break;
				case em:
					elem = elem.appendChild(doc.createElement('em'));
					break;
				case code:
					elem = elem.appendChild(doc.createElement('tt'));
					break;
				case strike:
					elem = elem.appendChild(doc.createElement('del'));
					break;
				case underline:
					elem = elem.appendChild(doc.createElement('ins'));
					break;
				case subsup:
					elem = elem.appendChild(doc.createElement(mark.attrs['type']));
					break;
				case link:
					const linkElem = doc.createElement('a');
					const href = mark.attrs['href'];

					/** JIRA always expects external-link attribute set on links created via editor unless its #fragment */
					if (!href.match(FRAGMENT_HREF_REGEX)) {
						linkElem.setAttribute('class', 'external-link');
						linkElem.setAttribute('rel', 'nofollow');
					}

					linkElem.setAttribute('href', href);

					if (mark.attrs['title']) {
						linkElem.setAttribute('title', mark.attrs['title']);
					}

					elem = elem.appendChild(linkElem);
					break;
				case textColor:
					const fontElem = doc.createElement('font');
					fontElem.setAttribute('color', mark.attrs['color']);
					elem = elem.appendChild(fontElem);
					break;
				case typeAheadQuery:
					break;
				default:
					throw new Error(`Unable to encode mark '${mark.type.name}'`);
			}
		}

		elem.textContent = node.text;
		return root;
	} else {
		return doc.createTextNode('');
	}
}
