/**
 * @jsxRuntime classic
 * @jsx jsx
 * @jsxFrag jsx
 */
import React from 'react';

import { CommentAuthor } from '@atlaskit/comment/author';
import Comment from '@atlaskit/comment/comment';
import { cssMap, jsx } from '@atlaskit/css';

import avatarImg from './images/avatar_400x400.jpg';

const styles = cssMap({
	root: {
		width: '500px',
	},
});

const getNonSpacedSampleText = () =>
	'Cookiemacaroonliquorice.Marshmallowdonutlemondropscandycanesmarshmallowtoppingchocolatecake.Croissantpastrysouffléwafflecakefruitcake.Brownieoatcakesugarplum.';

export default (): React.JSX.Element => (
	<div css={styles.root}>
		<Comment
			author={<CommentAuthor>John Smith</CommentAuthor>}
			avatar={<img src={avatarImg} alt="" height="40" width="40" />}
			content={<p>{getNonSpacedSampleText()}</p>}
		/>
		<Comment
			author={<CommentAuthor>Bruce Doe</CommentAuthor>}
			avatar={<img src={avatarImg} alt="" height="40" width="40" />}
			content={
				<>
					<p>
						Lorem ipsum dolor sit amet, consectetur adipisicing elit. Similique nam, labore,
						nesciunt voluptates voluptas aliquam suscipit quaerat autem facere commodi impedit! Hic,
						labore neque ea perspiciatis aliquam voluptas repellat laboriosam!
					</p>
					<p>
						Lorem ipsum dolor sit amet, consectetur adipisicing elit. Similique nam, labore,
						nesciunt voluptates voluptas aliquam suscipit quaerat autem facere commodi impedit! Hic,
						labore neque ea perspiciatis aliquam voluptas repellat laboriosam!
					</p>
				</>
			}
		/>
	</div>
);
