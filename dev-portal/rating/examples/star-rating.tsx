/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { useState } from 'react';

import { cssMap, jsx } from '@compiled/react';

import ButtonGroup from '@atlaskit/button/button-group';
import Button from '@atlaskit/button/default/button';
import { RatingGroup } from '@atlaskit/rating/rating-group';
import { Star } from '@atlaskit/rating/star';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	centered: { textAlign: 'center' },
	rating: {
		marginTop: token('space.200'),
		marginRight: 0,
		marginBottom: token('space.100'),
		marginLeft: 0,
	},
});

export default function StarRatingExample(): React.JSX.Element {
	const [color, setColor] = useState<string>();

	return (
		<div css={styles.centered}>
			<ButtonGroup>
				<Button
					isSelected={!!color}
					onClick={() => setColor((prev) => (prev ? undefined : token('color.icon.accent.green')))}
				>
					{color ? 'Reset color' : 'Use custom color'}
				</Button>
			</ButtonGroup>
			<div css={styles.rating}>
				<RatingGroup groupName="rating--star">
					<Star color={color} label="Terrible" value="one" />
					<Star color={color} label="Meh" value="two" />
					<Star color={color} label="Good" value="three" />
					<Star color={color} label="Great" value="four" />
					<Star color={color} label="Fantastic!" value="five" />
				</RatingGroup>
			</div>
		</div>
	);
}
