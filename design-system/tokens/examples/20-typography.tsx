/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { cssMap, jsx } from '@atlaskit/css';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	headingXxlarge: { font: token('font.heading.xxlarge') },
	headingXlarge: { font: token('font.heading.xlarge') },
	headingLarge: { font: token('font.heading.large') },
	headingMedium: { font: token('font.heading.medium') },
	headingSmall: { font: token('font.heading.small') },
	headingXsmall: { font: token('font.heading.xsmall') },
	headingXxsmall: { font: token('font.heading.xxsmall') },
	bodyLarge: { font: token('font.body.large') },
	body: { font: token('font.body') },
	bodySmall: { font: token('font.body.small') },
	code: { font: token('font.code') },
});

export default (): JSX.Element => {
	return (
		<Stack space="space.100" testId="typography">
			<span css={styles.headingXxlarge}>font.heading.xxlarge</span>
			<span css={styles.headingXlarge}>font.heading.xlarge</span>
			<span css={styles.headingLarge}>font.heading.large</span>
			<span css={styles.headingMedium}>font.heading.medium</span>
			<span css={styles.headingSmall}>font.heading.small</span>
			<span css={styles.headingXsmall}>font.heading.xsmall</span>
			<span css={styles.headingXxsmall}>font.heading.xxsmall</span>

			<span css={styles.bodyLarge}>font.body.large</span>
			<span css={styles.body}>font.body</span>
			<span css={styles.bodySmall}>font.body.small</span>
			<span css={styles.code}>font.code</span>
		</Stack>
	);
};
