/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { jsx } from '@compiled/react';

import { cssMap } from '@atlaskit/css';
import Image from '@atlaskit/image';
import { Inline } from '@atlaskit/primitives/compiled/inline';

import Dark from '../images/SpotDark.png';
import Light from '../images/SpotLight.png';

const styles = cssMap({
	container: {
		height: '100%',
	},
});

const ImageThemedExample = (): JSX.Element => {
	return (
		<Inline alignBlock="center" alignInline="center" xcss={styles.container}>
			<Image src={Light} srcDark={Dark} alt="Theming in action" testId="image" />
		</Inline>
	);
};

export default ImageThemedExample;
