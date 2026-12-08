/* eslint-disable @atlaskit/volt-strict-mode/no-multiple-exports -- Catalog types file: one inferred props type per component plus the name/instance unions (mirrors `../v0_9/types.ts`). */

/**
 * Inferred prop types for the Agentic Forge v0.9 catalog
 * (`com.atlassian.agentic-forge/v0_9/v1`).
 */

import type { z } from 'zod';

import type {
	BarChartSchema,
	ChoiceListSchema,
	ConfirmationPanelSchema,
	DonutChartSchema,
	LineChartSchema,
	OutcomeCardSchema,
	StackBarChartSchema,
} from './schemas';

export type AgenticForgeV09BarChartProps = z.infer<typeof BarChartSchema>;
export type AgenticForgeV09ChoiceListProps = z.infer<typeof ChoiceListSchema>;
export type AgenticForgeV09ConfirmationPanelProps = z.infer<typeof ConfirmationPanelSchema>;
export type AgenticForgeV09DonutChartProps = z.infer<typeof DonutChartSchema>;
export type AgenticForgeV09LineChartProps = z.infer<typeof LineChartSchema>;
export type AgenticForgeV09OutcomeCardProps = z.infer<typeof OutcomeCardSchema>;
export type AgenticForgeV09StackBarChartProps = z.infer<typeof StackBarChartSchema>;

/**
 * One flat `updateComponents` entry for this catalog, the shape
 * `createSurface({ components })` accepts. `component` is the catalog name
 * and the remaining fields are that component's props.
 */
export type AgenticForgeV09ComponentInstance =
	| ({
			component: 'BarChart';
			id: string;
	  } & AgenticForgeV09BarChartProps)
	| ({
			component: 'DonutChart';
			id: string;
	  } & AgenticForgeV09DonutChartProps)
	| ({
			component: 'LineChart';
			id: string;
	  } & AgenticForgeV09LineChartProps)
	| ({
			component: 'ChoiceList';
			id: string;
	  } & AgenticForgeV09ChoiceListProps)
	| ({
			component: 'ConfirmationPanel';
			id: string;
	  } & AgenticForgeV09ConfirmationPanelProps)
	| ({
			component: 'OutcomeCard';
			id: string;
	  } & AgenticForgeV09OutcomeCardProps)
	| ({
			component: 'StackBarChart';
			id: string;
	  } & AgenticForgeV09StackBarChartProps);

/**
 * Component names registered by this catalog.
 */
export type AgenticForgeV09ComponentName =
	| 'BarChart'
	| 'DonutChart'
	| 'LineChart'
	| 'ChoiceList'
	| 'ConfirmationPanel'
	| 'OutcomeCard'
	| 'StackBarChart';
