import type { BaseAgentAnalyticsAttributes, MutationTraceAttributes } from '../../common/types';

type FilterAttributes = {
	id: string;
	selectedOptionsCount: number;
};

type KnowledgeSourceAttributes = BaseAgentAnalyticsAttributes & {
	productKey: string;
};

export type KnowledgeFiltersEventPayload =
	| {
			actionSubject: 'rovoAgent';
			action: 'knowledgeFiltersOpened';
			attributes: KnowledgeSourceAttributes;
	  }
	| {
			actionSubject: 'rovoAgent';
			action: 'knowledgeFiltersClosed';
			attributes: KnowledgeSourceAttributes;
	  }
	| {
			actionSubject: 'rovoAgent';
			action: 'knowledgeFiltersSaved';
			attributes: KnowledgeSourceAttributes &
				MutationTraceAttributes & {
					filterCount: number;
					filters: {
						[key: string]: Omit<FilterAttributes, 'id'>;
					};
				};
	  }
	| {
			actionSubject: 'rovoAgent';
			action: 'knowledgeFiltersUpdated';
			attributes: KnowledgeSourceAttributes & {
				filter: FilterAttributes;
			};
	  };
