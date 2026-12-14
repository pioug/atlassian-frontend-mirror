// eslint-disable-next-line @atlaskit/platform/no-unsafe-react-apis -- React 19 migration compatibility
import type { ResizeDirection } from 're-resizable';

export type EnabledHandles = { bottom?: boolean; left?: boolean; right?: boolean };

export type Dimensions = {
	height: number;
	width: number;
};

export type Position = {
	x: number;
	y: number;
};
export type Snap = {
	x?: Array<number>;
	y?: Array<number>;
};

export type HandleResize = (
	newWidth: Position & Dimensions,
	delta: Dimensions,
	direction?: ResizeDirection,
) => void;

export type HandleResizeStart = () => void;

export type HandleStyles = {
	bottom?: React.CSSProperties;
	left?: React.CSSProperties;
	right?: React.CSSProperties;
};

export type HandleSize = 'small' | 'medium' | 'large' | 'clamped';

export type HandleAlignmentMethod = 'center' | 'sticky';

export type HandlePositioning = 'overlap' | 'adjacent';

export type ResizerAppearance = 'danger';
export type HandleHighlight = 'none' | 'shadow' | 'full-height';
