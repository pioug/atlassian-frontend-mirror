import React, { type MouseEvent } from 'react';

import Button from '@atlaskit/button/button';
import LinkIconButton from '@atlaskit/button/icon/link';
import QuestionCircleIcon from '@atlaskit/icon/core/question-circle';
import { fg } from '@atlaskit/platform-feature-flags/fg';
// eslint-disable-next-line @atlaskit/design-system/no-emotion-primitives -- to be migrated to @atlaskit/primitives/compiled – go/akcss
import { Box } from '@atlaskit/primitives/box';
// eslint-disable-next-line @atlaskit/design-system/no-emotion-primitives -- to be migrated to @atlaskit/primitives/compiled – go/akcss
import { xcss } from '@atlaskit/primitives/xcss/xcss';
import { token } from '@atlaskit/tokens';

import { SyntaxHelpContainer } from './styled';

// Fixes icon margin issus after new icon migration
const iconStyle = xcss({
	margin: 'space.025',
	display: 'inline-flex',
});

const LEGACY_SYNTAX_HELP_URL =
	'https://confluence.atlassian.com/display/SERVICEDESKCLOUD/Advanced+searching';
const JIRA_CLOUD_SYNTAX_HELP_URL =
	'https://support.atlassian.com/jira-software-cloud/docs/use-advanced-search-with-jira-query-language-jql/';

type SyntaxHelpLinkProps = {
	href: string;
	rel?: string;
	target: string;
};

const getSyntaxHelpLinkProps = (): SyntaxHelpLinkProps =>
	fg('jira_link_fixes_fe_work_items_help')
		? { href: JIRA_CLOUD_SYNTAX_HELP_URL, target: '_blank', rel: 'noopener noreferrer' }
		: { href: LEGACY_SYNTAX_HELP_URL, target: 'blank' };

type Props = {
	describedby?: string;
	isDisabled?: boolean;
	label: string;
	onClick: (e: MouseEvent<HTMLElement>) => void;
};

export const BaseSyntaxHelp = ({
	describedby,
	isDisabled,
	label,
	onClick,
}: Props): React.JSX.Element => {
	const { href, rel, target } = getSyntaxHelpLinkProps();
	return fg('platform-component-visual-refresh') ? (
		<LinkIconButton
			aria-describedby={describedby}
			label={label}
			isDisabled={isDisabled}
			appearance="subtle"
			spacing="compact"
			onClick={onClick}
			target={target}
			rel={rel}
			href={href}
			icon={(iconProps) => <QuestionCircleIcon {...iconProps} color={token('color.icon.subtle')} />}
		/>
	) : (
		<SyntaxHelpContainer>
			<Button
				aria-describedby={describedby}
				aria-label={label}
				isDisabled={isDisabled}
				appearance={'subtle'}
				spacing={'none'}
				target={target}
				rel={rel}
				href={href}
				iconBefore={
					<Box xcss={iconStyle}>
						<QuestionCircleIcon
							label={''}
							color={isDisabled ? token('color.icon.disabled') : token('color.icon.inverse')}
						/>
					</Box>
				}
				onClick={onClick}
			/>
		</SyntaxHelpContainer>
	);
};
