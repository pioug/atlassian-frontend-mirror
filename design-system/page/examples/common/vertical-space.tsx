/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { cssMap, jsx } from '@atlaskit/css';
import { Box } from '@atlaskit/primitives/compiled/box';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	verticalSpace: {
		marginBlockEnd: token('space.300'),
	},
});

const VerticalSpace: () => JSX.Element = () => <Box xcss={styles.verticalSpace} />;

export default VerticalSpace;
