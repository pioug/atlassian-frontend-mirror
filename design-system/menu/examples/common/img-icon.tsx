/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

// Compiled supports the existing 3px radius, which is not an ADS radius token.
import { cssMap, jsx } from '@compiled/react';

const styles = cssMap({
	icon: { borderRadius: '3px' },
});

type ImgIconProps = {
	src: string;
	alt: string;
};

const ImgIcon = ({ src, alt }: ImgIconProps): React.JSX.Element => {
	return <img alt={alt} src={src} height={24} width={24} css={styles.icon} />;
};

export default ImgIcon;
