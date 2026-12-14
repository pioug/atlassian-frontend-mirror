/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { useEffect, useState } from 'react';

import Button from '@atlaskit/button/default/button';
import { cssMap, jsx } from '@atlaskit/css';
import ButtonItem from '@atlaskit/menu/button-item';
import MenuGroup from '@atlaskit/menu/menu-group';
import Section from '@atlaskit/menu/section';
import { Stack } from '@atlaskit/primitives/compiled/stack';

import ImgIcon from './common/img-icon';
import MenuGroupContainer from './common/menu-group-container';
import Yeti from './icons/yeti.png';

const styles = cssMap({
	controls: { textAlign: 'center' },
});

const fullText =
	'A spacecraft is a vehicle or machine designed to fly in outer space. A type of artificial satellite, spacecraft are used for a variety of purposes.';

export default (): React.JSX.Element => {
	const [textIndex, setTextIndex] = useState(-1);

	useEffect(() => {
		// Slight delay to allow the page to load.
		const id = setTimeout(() => {
			setTextIndex(0);
		}, 500);

		return () => clearTimeout(id);
	}, []);

	useEffect(() => {
		if (textIndex === -1) {
			return;
		}

		if (textIndex !== fullText.length - 1) {
			const id = setTimeout(() => {
				setTextIndex((prev) => prev + 2);
			}, 30);

			return () => clearTimeout(id);
		}
	}, [textIndex]);

	return (
		<Stack space="space.200">
			<MenuGroupContainer growing>
				<MenuGroup>
					<Section>
						<ButtonItem
							iconBefore={<ImgIcon src={Yeti} alt="" />}
							description={fullText.slice(0, textIndex + 12)}
						>
							Spacecraft
						</ButtonItem>
					</Section>
				</MenuGroup>
			</MenuGroupContainer>

			<div css={styles.controls}>
				<Button onClick={() => setTextIndex(0)}>Again</Button>
			</div>
		</Stack>
	);
};
