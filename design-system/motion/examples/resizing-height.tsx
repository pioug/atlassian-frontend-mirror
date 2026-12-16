/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { useState } from 'react';

import { css, jsx } from '@compiled/react';

import Button from '@atlaskit/button/default/button';
import { Label } from '@atlaskit/form/label/default';
import Heading from '@atlaskit/heading/heading';
import { BitbucketIcon } from '@atlaskit/logo/bitbucket-icon';
import { ConfluenceIcon } from '@atlaskit/logo/confluence-icon';
import { JiraSoftwareIcon } from '@atlaskit/logo/jira-software-icon';
import { OpsgenieIcon } from '@atlaskit/logo/opsgenie-icon';
import { StatuspageIcon } from '@atlaskit/logo/statuspage-icon';
import FadeIn from '@atlaskit/motion/fade-in';
import StaggeredEntrance from '@atlaskit/motion/staggered-entrance';
import { useResizing } from '@atlaskit/motion/use-resizing';
import Textfield from '@atlaskit/textfield/text-field';
import { token } from '@atlaskit/tokens';

import { Centered } from './utils/containers';

const buttonContainerStyles = css({
	textAlign: 'center',
});

const menuStyles = css({
	width: '100%',
	maxWidth: '500px',
	borderRadius: token('radius.small', '3px'),
	boxShadow: token('elevation.shadow.overlay'),
	marginBlockEnd: '56px',
	marginBlockStart: token('space.300'),
	paddingBlockEnd: token('space.100'),
});

const itemStyles = css({
	display: 'flex',
	fontWeight: token('font.weight.medium'),
	paddingBlockEnd: token('space.200'),
	paddingBlockStart: token('space.200'),
	paddingInlineEnd: token('space.200'),
	paddingInlineStart: token('space.200'),
	'&:hover': {
		backgroundColor: token('color.background.neutral.subtle.hovered'),
	},
});

const logos = [
	[<BitbucketIcon size="small" />, 'Bitbucket'],
	[<ConfluenceIcon size="small" />, 'Confluence'],
	[<JiraSoftwareIcon size="small" />, 'Jira Software'],
	[<OpsgenieIcon size="small" />, 'Opsgenie'],
	[<StatuspageIcon size="small" />, 'Statuspage'],
];

const searchTerm: { [key: string]: string } = {
	s1: 'dev',
	s2: 'design',
	s3: 'software',
	s4: 'ops',
	s5: 'all',
};

export default (): JSX.Element => {
	const [num, setNum] = useState(1);
	const resizingHeightProps = useResizing({
		dimension: 'height',
		duration: token('motion.duration.medium'),
		easing: token('motion.easing.inout.bold'),
	});

	return (
		<div>
			<div css={buttonContainerStyles}>
				{[1, 2, 3, 4, 5].map((number) => (
					<Button
						testId={`button--${number}`}
						key={number}
						isSelected={num === number}
						onClick={() => {
							setNum(number);
						}}
					>
						{number}
					</Button>
				))}
			</div>

			<Centered>
				<div data-testid="menu" {...resizingHeightProps} css={menuStyles}>
					<Label htmlFor="resize-text">Resize</Label>
					<Textfield id="resize-text" readOnly value={searchTerm[`s${num}`]} />
					<StaggeredEntrance columns={1}>
						{Array(num)
							.fill(undefined)
							.map((_, index) => (
								<FadeIn key={index}>
									{(motion) => (
										<div
											css={itemStyles}
											// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop
											className={motion.className}
											style={motion.style}
											ref={motion.ref}
										>
											{
												// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics
												logos[index][0]
											}
											<Heading as="h3" size="small">
												{
													// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics
													logos[index][1]
												}
											</Heading>
										</div>
									)}
								</FadeIn>
							))}
					</StaggeredEntrance>
				</div>
			</Centered>
		</div>
	);
};
