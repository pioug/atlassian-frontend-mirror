/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { jsx } from '@compiled/react';

import { cssMap } from '@atlaskit/css';
import Image from '@atlaskit/image';
import { Inline } from '@atlaskit/primitives/compiled/inline';

import ExampleImage from './images/Celebration.png';

const styles = cssMap({
	container: {
		height: '100%',
	},
});

const _default: () => JSX.Element = () => (
	<Inline alignBlock="center" alignInline="center" xcss={styles.container}>
		<Image src={ExampleImage} alt="Simple example" testId="image" />
	</Inline>
);
export default _default;
