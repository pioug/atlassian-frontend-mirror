/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { type Dispatch, type SetStateAction } from 'react';

import { useAnalyticsEvents } from '@atlaskit/analytics-next/useAnalyticsEvents';
import { cssMap, cx, jsx } from '@atlaskit/css';
import ButtonItem from '@atlaskit/menu/button-item';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import Spinner from '@atlaskit/spinner/spinner';
import { token } from '@atlaskit/tokens';

import type { ManualRule } from '../../../manual-triggers-container/common/types';
import { useAutomationMenu } from '../../menu-context/useAutomationMenu';

const styles = cssMap({
	ruleButtonStyle: {
		borderColor: token('color.border'),
		borderStyle: 'solid',
		borderWidth: token('border.width'),
		borderRadius: token('radius.small'),
	},
	selectedRuleButtonStyle: {
		borderColor: token('color.border.selected'),
		borderStyle: 'solid',
		borderWidth: token('border.width.selected'),
		borderRadius: token('radius.small'),
	},
	legacySelectedBorder: {
		borderColor: token('color.border.accent.blue'),
	},
	ruleNameStyle: {
		height: '28px',
	},
});

type AutomationModalRuleProps = {
	rule: ManualRule;
	selectedRule: ManualRule | undefined;
	setSelectedRule: Dispatch<SetStateAction<ManualRule | undefined>>;
};

export const AutomationModalRule = ({
	rule,
	selectedRule,
	setSelectedRule,
}: AutomationModalRuleProps): JSX.Element => {
	const { createAnalyticsEvent } = useAnalyticsEvents();

	const { analyticsSource, invokingRuleId } = useAutomationMenu();

	const isSelectedRule = selectedRule?.id === rule.id;
	const isExecuting = rule.id === invokingRuleId;

	const ruleOnClick = () => {
		createAnalyticsEvent({
			type: 'sendUIEvent',
			data: {
				action: 'clicked',
				actionSubject: 'button',
				actionSubjectId: 'selectManualTriggerAutomation',
				source: analyticsSource,
				attributes: {
					ruleId: rule.id.toString(),
				},
			},
		}).fire();
		setSelectedRule(rule);
	};

	return (
		<Box
			xcss={cx(
				isSelectedRule ? styles.selectedRuleButtonStyle : styles.ruleButtonStyle,
				isSelectedRule && !fg('platform-dst-tokens-finesse') && styles.legacySelectedBorder,
			)}
			backgroundColor={
				isSelectedRule
					? !fg('platform-dst-tokens-finesse')
						? 'color.background.accent.blue.subtlest'
						: 'color.background.selected'
					: undefined
			}
		>
			<ButtonItem
				isDisabled={!!invokingRuleId}
				iconBefore={isExecuting ? <Spinner size="small" /> : null}
				onClick={ruleOnClick}
			>
				<Stack xcss={styles.ruleNameStyle} alignBlock="center">
					{rule.name}
				</Stack>
			</ButtonItem>
		</Box>
	);
};
