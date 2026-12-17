import type { BaseAgentAnalyticsAttributes } from '../../common/types';

type PickerAttributes = BaseAgentAnalyticsAttributes & {
	touchPoint: string;
	origin: 'agent-picker';
};

export type AgentPickerEventPayload =
	| {
			actionSubject: 'rovoAgent';
			action: 'pickerSelect';
			attributes: PickerAttributes & { category: string };
	  }
	| {
			actionSubject: 'rovoAgent';
			action: 'pickerSearch';
			attributes: PickerAttributes;
	  }
	| {
			actionSubject: 'rovoAgent';
			action: 'pickerBrowseAgents';
			attributes: PickerAttributes;
	  };
