/* eslint-disable @atlaskit/volt-strict-mode/no-multiple-exports -- Catalog types file: one inferred props type per component plus the name/instance unions (mirrors `../v0_9/types.ts`). */

/**
 * Inferred prop types for the Agentic Jira v0.9 catalog
 * (`com.atlassian.agentic-jira/v0_9/v1`).
 */

import type { z } from 'zod';

import type {
	ChoicePickerSchema,
	MultipleChoiceQuestionsSchema,
	RepositoryLabelSchema,
	RepositoryPickerSchema,
	ToolApprovalSchema,
} from './schemas';

export type AgenticJiraV09MultipleChoiceQuestionsProps = z.infer<
	typeof MultipleChoiceQuestionsSchema
>;
export type AgenticJiraV09ChoicePickerProps = z.infer<typeof ChoicePickerSchema>;
export type AgenticJiraV09RepositoryLabelProps = z.infer<typeof RepositoryLabelSchema>;
export type AgenticJiraV09RepositoryPickerProps = z.infer<typeof RepositoryPickerSchema>;
export type AgenticJiraV09ToolApprovalProps = z.infer<typeof ToolApprovalSchema>;

/**
 * One recorded answer inside the `MultipleChoiceQuestions` bound answer
 * record (`Record<questionId, AgenticJiraV09MultipleChoiceAnswer>`).
 */
export type AgenticJiraV09MultipleChoiceAnswer =
	| { selectedOptionId: string; type: 'PROVIDED_OPTION' }
	| { customText: string; type: 'OTHER_OPTION' }
	| { type: 'SKIP' };

/**
 * One recorded decision inside the `ToolApproval` bound decision record
 * (`Record<toolId, AgenticJiraV09ToolDecision>`).
 */
export type AgenticJiraV09ToolDecision = 'ALLOW' | 'REJECT';

/**
 * The selection value `RepositoryPicker` writes to its bound `value` path.
 */
export type AgenticJiraV09RepositorySelection = {
	avatarUrl?: string;
	/** True when the user typed a URL not present in `repositories`. */
	custom?: boolean;
	id?: string;
	name: string;
	provider?: 'github' | 'bitbucket' | 'gitlab';
	url: string;
};

/** Result of a `getData` validation source used as a check condition. */
export type AgenticJiraV09ValidationResult = {
	code?: string;
	/** Every denied repository URL among the requested ones. */
	deniedUrls?: string[];
	message?: string;
	repoUrl?: string;
	valid: boolean;
};

/** Discriminated union of the net-new agentic-jira component instances. */
export type AgenticJiraV09ComponentInstance =
	| { component: { ChoicePicker: AgenticJiraV09ChoicePickerProps }; id: string }
	| {
			component: { MultipleChoiceQuestions: AgenticJiraV09MultipleChoiceQuestionsProps };
			id: string;
	  }
	| { component: { RepositoryLabel: AgenticJiraV09RepositoryLabelProps }; id: string }
	| { component: { RepositoryPicker: AgenticJiraV09RepositoryPickerProps }; id: string }
	| { component: { ToolApproval: AgenticJiraV09ToolApprovalProps }; id: string };

/**
 * Component names registered by this catalog. Further components are
 * added as concrete needs arise.
 */
export type AgenticJiraV09ComponentName =
	| 'ChoicePicker'
	| 'MultipleChoiceQuestions'
	| 'RepositoryLabel'
	| 'RepositoryPicker'
	| 'ToolApproval';
