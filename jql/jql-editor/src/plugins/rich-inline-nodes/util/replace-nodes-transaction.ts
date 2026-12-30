import { type Node } from '@atlaskit/editor-prosemirror/model';
import { type EditorState, type Transaction } from '@atlaskit/editor-prosemirror/state';
import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import { AbstractJastVisitor } from '@atlaskit/jql-ast/abstract-jast-visitor';
import type { Argument } from '@atlaskit/jql-ast/argument';
import type { CompoundClause, NotClause, TerminalClause } from '@atlaskit/jql-ast/ast/clause';
import type { FunctionOperand, ListOperand, ValueOperand } from '@atlaskit/jql-ast/ast/operand';
import type { Jast, Query } from '@atlaskit/jql-ast/query';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import { JQLEditorSchema } from '../../../schema';
import { type HydratedValuesMap } from '../../../state/types';
import { type HydratedValue } from '../../../ui/jql-editor/types';
import { constructFieldWithPropertyFG } from '../../../utils/construct-field-with-property/constructFieldWithPropertyFG';
import { isHydratableTeamFunction } from '../../../utils/team-jql-functions/isHydratableTeamFunction';
import getDocumentPosition from '../../common/get-document-position';
import { getJastFromState } from '../../jql-ast/getJastFromState';
import { RICH_INLINE_NODE } from '../constants';

export const replaceRichInlineNodes = (
	editorState: EditorState,
	hydratedValues: HydratedValuesMap,
): Transaction => {
	const ast = getJastFromState(editorState);
	const transaction = editorState.tr;
	// Do not allow users to revert this transaction with undo command so they can't land in an unhydrated state
	transaction.setMeta('addToHistory', false);

	Object.entries(hydratedValues).forEach(([fieldName, values]) => {
		values.forEach((value) => {
			if (
				// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
				fg('jql-function-arg-hydration') &&
				(value.type !== 'focusArea' || isExperimentEnabled('focus_in_jira_m1'))
			) {
				// Skip deprecated fields
				if (value.type === 'deprecated-field') {
					return;
				}
				// When the gate is on, collect both direct value operands and function argument
				// operands for all node types
				const astNodes: Array<ValueOperand | Argument> = [
					...getValueNodes(ast, fieldName, value.id),
					...getFunctionArgumentNodes(ast, fieldName, value.id),
				];
				replaceAstNodesWithRichInlineNodes(transaction, astNodes, fieldName, value);
			} else if (
				value.type === 'user' ||
				value.type === 'team' ||
				(value.type === 'focusArea' && isExperimentEnabled('focus_in_jira_m1')) ||
				value.type === 'assets' ||
				value.type === 'unit' ||
				value.type === 'site' ||
				(value.type === 'goal' &&
					FeatureGates.getExperimentValue(
						'anip-1095-goals-in-harmonised-filter',
						'isEnabled',
						false,
					)) ||
				(value.type === 'project' &&
					FeatureGates.getExperimentValue(
						'atlassian_projects_-_native_integration',
						'releaseVersion',
						-1,
					) >= 1)
			) {
				// Legacy path: direct value operands only, with a team function fallback for teams.
				let astNodes: Array<ValueOperand | Argument> = getValueNodes(ast, fieldName, value.id);
				if (astNodes.length === 0 && value.type === 'team' && fg('jira-membersof-team-support')) {
					astNodes = getTeamFunctionArgumentNodes(ast, value.id);
				}
				replaceAstNodesWithRichInlineNodes(transaction, astNodes, fieldName, value);
			}
		});
	});

	return transaction;
};

const replaceAstNodesWithRichInlineNodes = (
	transaction: Transaction,
	astNodes: Array<ValueOperand | Argument>,
	fieldName: string,
	value: HydratedValue,
): void => {
	if (isExperimentEnabled('focus_in_jira_m1') && value.type === 'focusArea' && !value.name) {
		return;
	}

	astNodes.forEach((astNode) => {
		if (astNode.position) {
			const [from, to] = astNode.position;
			const documentFrom = getDocumentPosition(transaction.doc, from);
			if (!isRichInlineNode(transaction.doc, documentFrom)) {
				const documentTo = getDocumentPosition(transaction.doc, to);
				const node = getRichInlineNode(fieldName, value, astNode.text);
				transaction.replaceWith(documentFrom, documentTo, node);
			}
		}
	});
};

const getRichInlineNode = (fieldName: string, value: HydratedValue, text: string) => {
	switch (value.type) {
		case 'user': {
			const textContent = JQLEditorSchema.text(text);
			return JQLEditorSchema.nodes.user.create({ ...value, fieldName }, textContent);
		}
		case 'team': {
			const textContent = JQLEditorSchema.text(text);
			return JQLEditorSchema.nodes.team.create({ ...value, fieldName }, textContent);
		}
		case 'project': {
			const textContent = JQLEditorSchema.text(text);
			return JQLEditorSchema.nodes.project.create({ ...value, fieldName }, textContent);
		}
		case 'focusArea': {
			if (!isExperimentEnabled('focus_in_jira_m1')) {
				throw new Error(`Unsupported hydrated value type ${value.type}`);
			}
			const textContent = JQLEditorSchema.text(text);
			return JQLEditorSchema.nodes.focusArea.create({ ...value, fieldName }, textContent);
		}
		case 'goal': {
			const textContent = JQLEditorSchema.text(text);
			return JQLEditorSchema.nodes.goal.create({ ...value, fieldName }, textContent);
		}
		case 'lozengeWithAvatar': {
			const textContent = JQLEditorSchema.text(text);
			return JQLEditorSchema.nodes.lozengeWithAvatar.create({ ...value, fieldName }, textContent);
		}
		case 'assets': {
			const textContent = JQLEditorSchema.text(text);
			return JQLEditorSchema.nodes.assets.create({ ...value, fieldName }, textContent);
		}
		case 'unit': {
			const textContent = JQLEditorSchema.text(text);
			return JQLEditorSchema.nodes.unit.create({ ...value, fieldName }, textContent);
		}
		case 'site': {
			const textContent = JQLEditorSchema.text(text);
			return JQLEditorSchema.nodes.site.create({ ...value, fieldName }, textContent);
		}
		default: {
			throw new Error(`Unsupported hydrated value type ${value.type}`);
		}
	}
};

const isRichInlineNode = (doc: Node, position: number): boolean => {
	return doc.resolve(position).nodeAfter?.type.spec.group === RICH_INLINE_NODE;
};

const getValueNodes = (ast: Jast, field: string, value: string): ValueOperand[] => {
	if (!ast.query) {
		return [];
	}
	return ast.query.accept(new FindValuesVisitor(field, value));
};

const getTeamFunctionArgumentNodes = (ast: Jast, teamId: string): Argument[] => {
	if (!ast.query) {
		return [];
	}
	return ast.query.accept(new FindTeamFunctionArgumentsVisitor(teamId));
};

const getFunctionArgumentNodes = (ast: Jast, fieldName: string, valueId: string): Argument[] => {
	if (!ast.query) {
		return [];
	}
	return ast.query.accept(new FindFunctionArgumentsVisitor(fieldName, valueId));
};

/**
 * Base visitor class for traversing JQL AST to find specific nodes.
 * Provides common traversal logic - subclasses implement specific matching.
 */
abstract class BaseAstNodeFinder<T> extends AbstractJastVisitor<T[]> {
	visitQuery = (query: Query): T[] => {
		if (query.where === undefined) {
			return [];
		}
		return query.where.accept(this);
	};

	visitCompoundClause = (compoundClause: CompoundClause): T[] => {
		return compoundClause.clauses.reduce((results, clause) => {
			return [...results, ...clause.accept(this)];
		}, [] as T[]);
	};

	visitNotClause = (notClause: NotClause): T[] => {
		return notClause.clause.accept(this);
	};

	visitListOperand = (listOperand: ListOperand): T[] => {
		return listOperand.values.reduce((results, operand) => {
			return [...results, ...operand.accept(this)];
		}, [] as T[]);
	};

	protected aggregateResult(aggregate: T[], nextResult: T[]): T[] {
		return [...aggregate, ...nextResult];
	}

	protected defaultResult(): T[] {
		return [];
	}

	protected equalsIgnoreCase(a: string, b: string): boolean {
		return a.localeCompare(b, undefined, { sensitivity: 'base' }) === 0;
	}
}

/**
 * Visitor that finds value operands matching a specific field and value.
 * Used for direct value queries like "assignee = john-doe" or "Team[team] = uuid".
 */
class FindValuesVisitor extends BaseAstNodeFinder<ValueOperand> {
	private readonly field: string;
	private readonly value: string;

	constructor(field: string, value: string) {
		super();
		this.field = field;
		this.value = value;
	}

	visitTerminalClause = (terminalClause: TerminalClause): ValueOperand[] => {
		if (!this.equalsIgnoreCase(constructFieldWithPropertyFG(terminalClause.field), this.field)) {
			return [];
		}
		if (terminalClause.operand === undefined) {
			return [];
		}
		return terminalClause.operand.accept(this);
	};

	visitValueOperand = (valueOperand: ValueOperand): ValueOperand[] => {
		if (!this.equalsIgnoreCase(valueOperand.value, this.value)) {
			return [];
		}
		return [valueOperand];
	};
}

/**
 * Visitor that finds function arguments for a specific field matching a target value id.
 * This visitor is field-aware: it processes clauses for the given field and matches arguments by their raw value.
 */
class FindFunctionArgumentsVisitor extends BaseAstNodeFinder<Argument> {
	private readonly fieldName: string;
	private readonly targetValueId: string;

	constructor(fieldName: string, targetValueId: string) {
		super();
		this.fieldName = fieldName;
		this.targetValueId = targetValueId.trim();
	}

	visitTerminalClause = (terminalClause: TerminalClause): Argument[] => {
		if (
			!this.equalsIgnoreCase(constructFieldWithPropertyFG(terminalClause.field), this.fieldName)
		) {
			return [];
		}
		if (terminalClause.operand === undefined) {
			return [];
		}
		return terminalClause.operand.accept(this);
	};

	visitFunctionOperand = (functionOperand: FunctionOperand): Argument[] => {
		return functionOperand.arguments.filter((arg) =>
			this.equalsIgnoreCase(arg.value.trim(), this.targetValueId),
		);
	};
}

/**
 * Visitor that finds team function arguments matching a specific team ID.
 * Used for queries like `assignee in membersOf("id: <uuid>")` and
 * `"Team[Team]" in descendantsOfTeam(id:<uuid>)`.
 */
class FindTeamFunctionArgumentsVisitor extends BaseAstNodeFinder<Argument> {
	private readonly teamId: string;

	constructor(teamId: string) {
		super();
		this.teamId = teamId;
	}

	visitTerminalClause = (terminalClause: TerminalClause): Argument[] => {
		if (terminalClause.operand === undefined) {
			return [];
		}
		return terminalClause.operand.accept(this);
	};

	visitFunctionOperand = (functionOperand: FunctionOperand): Argument[] => {
		const functionName = functionOperand.function.value.toLowerCase();

		// Only process team functions whose own gate is enabled
		if (!isHydratableTeamFunction(functionName)) {
			return [];
		}

		const matchingArgs: Argument[] = [];

		functionOperand.arguments.forEach((arg) => {
			// Normalize both values by removing extra whitespace for comparison
			// This handles both "id: uuid" and "id:uuid" formats
			const normalizedArgValue = this.normalizeValue(arg.value);
			const normalizedTeamId = this.normalizeValue(this.teamId);

			if (this.equalsIgnoreCase(normalizedArgValue, normalizedTeamId)) {
				matchingArgs.push(arg);
			}
		});

		return matchingArgs;
	};

	/**
	 * Normalize value by removing extra whitespace around colons and trimming.
	 * This handles variations like "id: uuid" vs "id:uuid" vs "id:  uuid".
	 */
	private normalizeValue(value: string): string {
		return value.replace(/\s*:\s*/g, ':').trim();
	}
}
