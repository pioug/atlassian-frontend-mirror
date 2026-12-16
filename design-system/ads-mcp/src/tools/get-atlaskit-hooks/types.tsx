import type { DocsParameter, DocsReturns, Status } from '../types';

export type HookMcpPayload = {
	name: string;
	description: string;
	status: Status;
	usageGuidelines?: string[];
	accessibilityGuidelines?: string[];
	keywords: string[];
	category?: string;
	package: string;
	examples: string[];
	parameters?: DocsParameter[];
	returns?: DocsReturns;
};
