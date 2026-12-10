/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { Fragment, type HTMLAttributes } from 'react';

import { cssMap, jsx } from '@compiled/react';

import Link from '@atlaskit/link/link';
import Tag from '@atlaskit/tag/removable-tag';

// Use unbounded styles to preserve the custom link's example color unchanged.
const styles = cssMap({
	link: {
		color: 'red',
	},
});

const StyledExample = ({ children, ...props }: HTMLAttributes<HTMLAnchorElement>) => {
	return (
		// eslint-disable-next-line @repo/internal/react/no-unsafe-spread-props
		<a {...props} css={styles.link} target="_blank">
			{children}
		</a>
	);
};

interface SpreadExampleProps {
	children: string;
	className: string;
	href: string;
	tabIndex?: number;
}

const SpreadExample = ({ children, className, href }: SpreadExampleProps) => {
	const props = { className, href };
	return (
		<Link {...props} target="_blank">
			{children}
		</Link>
	);
};

export default (): React.JSX.Element => {
	return (
		<Fragment>
			<Tag
				href="https://www.atlassian.com/search?query=Carrot%20cake"
				text="Carrot cake"
				isRemovable={false}
			/>
			<p>
				You can also provide your own custom link component, which will have the appropriate styles
				applied to it. There are two ways of doing this while ensure that unneeded props are not
				pass to the anchor. See the code example for both approaches.
			</p>
			<Tag
				href="https://www.atlassian.com/search?query=Carrot%20cake"
				text="Blank target styled"
				linkComponent={StyledExample}
				isRemovable={false}
			/>
			<Tag
				href="https://www.atlassian.com/search?query=Carrot%20cake"
				text="Blank target spread"
				linkComponent={SpreadExample}
				isRemovable={false}
			/>
		</Fragment>
	);
};
