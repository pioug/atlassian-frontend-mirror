import type { NodeSerializerOpts } from '../interfaces';

export default function emoji({ attrs }: NodeSerializerOpts): string {
	return attrs.text || attrs.shortName;
}
