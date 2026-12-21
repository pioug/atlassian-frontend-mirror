// Preserve the metadata patch installed when this entrypoint is evaluated.
import './transform-override';

export type { Mappable } from 'prosemirror-transform';

export type { MetadataStep, Metadata } from './transform-override';

export {
	AddMarkStep,
	AddNodeMarkStep,
	AttrStep,
	DocAttrStep,
	MapResult,
	Mapping,
	RemoveMarkStep,
	RemoveNodeMarkStep,
	ReplaceAroundStep,
	ReplaceStep,
	StepMap,
	StepResult,
	Transform,
	canJoin,
	canSplit,
	dropPoint,
	findWrapping,
	insertPoint,
	joinPoint,
	liftTarget,
	replaceStep,
} from 'prosemirror-transform';
