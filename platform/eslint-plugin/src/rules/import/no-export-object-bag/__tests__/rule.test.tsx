import outdent from 'outdent';

// @ts-expect-error - ruleTester is untyped but comes from @atlassian/eslint-utils
import { ruleTester as atlaskitRuleTester } from '@atlassian/eslint-utils';

import rule from '../index';

describe('no-export-object-bag', () => {
	atlaskitRuleTester.run('no-export-object-bag', rule, {
		valid: [
			{
				name: 'allows pure primitive constant objects and maps',
				code: outdent`
					export const STATUS_MAP = {
						ACTIVE: 'active',
						CLOSED: 'closed',
						MAX_COUNT: 10,
					} as const;
				`,
			},
			{
				name: 'allows frozen constant objects with imported tokens or enums',
				code: outdent`
					import { token } from '@atlaskit/tokens';
					import { Status } from './Status';
					export const COLOR_MAP = Object.freeze({
						[Status.Active]: token('color.background.success'),
						[Status.Closed]: token('color.background.neutral'),
					});
				`,
			},
			{
				name: 'allows DRY local pure-data sub-objects without requiring inlining',
				code: outdent`
					const bucketing = { min: 1, max: 100 };
					export const trafficConfig = {
						alpha: { bucketing },
						beta: { bucketing },
					};
				`,
			},
			{
				name: 'allows single local function paired with data or graphql query',
				code: outdent`
					import { graphql } from 'react-relay';
					const query = graphql\`query ExampleQuery { viewer { id } }\`;
					const readData = (data: unknown) => data;
					export const loadQuery = { query, readData };
				`,
			},
			{
				name: 'allows config/column descriptor objects with inline callbacks by default',
				code: outdent`
					export const columnDefinition = {
						id: 'summary',
						accessorKey: 'summary',
						header: () => 'Summary',
						cell: () => null,
					};
				`,
			},
			{
				name: 'allows Relay provided variable default export with inline get',
				code: outdent`
					export default {
						get: () => true,
					};
				`,
			},
			{
				name: 'allows boolean feature flags or config keys starting with use*',
				code: outdent`
					import { fg } from '@atlaskit/platform-feature-flags';
					export const featureConfig = {
						useNewLayout: true,
						useCompactMode: false,
						useGate: fg('some_gate'),
					};
				`,
			},
			{
				name: 'allows defineMessages objects with keys starting with use*',
				code: outdent`
					import { defineMessages } from 'react-intl-next';
					const useDefaultLabel = defineMessages({
						title: { id: 'a', defaultMessage: 'A' },
					});
					export const messages = { useDefaultLabel };
				`,
			},
			{
				name: 'allows UPPER_SNAKE_CASE constant barrel objects from relative imports',
				code: outdent`
					import { MAX_ITEMS } from './maxItems';
					import { MIN_ITEMS } from './minItems';
					export const LIMITS = { MAX_ITEMS, MIN_ITEMS };
				`,
			},
			{
				name: 'allows objects mixing relative imports with non-import values',
				code: outdent`
					import { defaultLimit } from './defaultLimit';
					import { defaultSort } from './defaultSort';
					export const DEFAULT_QUERY = {
						limit: defaultLimit,
						sort: defaultSort,
						version: 1,
					};
				`,
			},
			{
				name: 'allows non-relative package imports in exported objects',
				code: outdent`
					import { IconA, IconB } from '@atlaskit/icon';
					export const iconMap = {
						a: IconA,
						b: IconB,
					};
				`,
			},
			{
				name: 'allows React Sweet State actions objects (curried action creators)',
				code: outdent`
					const setOpen = (open: boolean) => ({ setState }: any) => {
						setState({ open });
					};
					const reset = () => ({ setState }: any) => {
						setState({ open: false });
					};
					export const actions = { setOpen, reset };
				`,
			},
			{
				name: 'allows React Sweet State actions composed from relative imports without direct react-sweet-state import',
				filename: 'src/store/queuesConfigActions.tsx',
				code: outdent`
					import type { Actions } from './Actions.types';
					import { initState } from './initState';
					import { setJqlError } from './setJqlError';
					export const actions: Actions = { initState, setJqlError };
				`,
			},
			{
				name: 'allows React Sweet State actions typed with suffixed ActionsType without direct react-sweet-state import',
				filename: 'src/store/storeHandlers.tsx',
				code: outdent`
					import type { ActionsType } from './types';
					import { initState } from './initState';
					import { setJqlError } from './setJqlError';
					export const actions: ActionsType = { initState, setJqlError };
				`,
			},
			{
				name: 'allows lookup tables mapping multiple keys to the same single relative import',
				code: outdent`
					import { VersionCell } from './VersionCell';
					export const versionCellHandler = {
						fixVersions: VersionCell,
						affectedVersions: VersionCell,
					};
				`,
			},
			{
				name: 'allows PascalCase React compound components via Object.assign',
				code: outdent`
					const Card = () => null;
					const Art = () => null;
					const Actions = () => null;
					export const RecommendationCard = Object.assign(Card, { Art, Actions });
				`,
			},
			{
				name: 'allows PascalCase React compound components via static property assignment',
				code: outdent`
					export const Card = () => null;
					const Header = () => null;
					Card.Header = Header;
				`,
			},
			{
				name: 'allows all-PascalCase compound component object namespaces by default',
				code: outdent`
					import { InlineAiWorkCreateClose } from './InlineAiWorkCreateClose';
					import { InlineAiWorkCreateImpl } from './InlineAiWorkCreateImpl';
					import { InlineAiWorkCreateResults } from './InlineAiWorkCreateResults';
					export const InlineAiWorkCreate = {
						Root: InlineAiWorkCreateImpl,
						Results: InlineAiWorkCreateResults,
						Close: InlineAiWorkCreateClose,
					};
				`,
			},
			{
				name: 'allows benign React and loader static metadata via Object.assign and static assignment',
				code: outdent`
					export const MyComponent = () => null;
					MyComponent.displayName = 'MyComponent';
					MyComponent.whyDidYouRender = true;
					MyComponent.preload = () => {};
					MyComponent.getDerivedStateFromProps = () => null;
					MyComponent.getDerivedStateFromError = () => ({ hasError: true });
				`,
			},
			{
				name: 'allows primitive metadata flags attached via static assignment and Object.assign',
				code: outdent`
					export function getContext() { return null; }
					getContext.returnsPromise = true;
					const getTokenBase = () => null;
					export const getToken = Object.assign(getTokenBase, { returnsPromise: true, version: 2 });
				`,
			},
			{
				name: 'allows config objects mixing primitive data, a single local handler, and a relative import',
				code: outdent`
					import { StatusIcon } from './StatusIcon';
					const handleClick = () => {};
					export const statusConfig = {
						id: 'status',
						icon: StatusIcon,
						onClick: handleClick,
					};
				`,
			},
			{
				name: 'allows Object.assign shallow cloning onto an empty object literal',
				code: outdent`
					import { baseConfig } from './baseConfig';
					export const mergedConfig = Object.assign({}, baseConfig, { retries: 3 });
				`,
			},
			{
				name: 'allows normal classes with instance methods or inheritance',
				code: outdent`
					export class ApiClient {
						static create() { return new ApiClient(); }
						fetch() { return null; }
					}
				`,
			},
			{
				name: 'allows classes with a single static method',
				code: outdent`
					export class SingleStatic {
						static run() {}
					}
				`,
			},
			{
				name: 'allows type-only TypeScript namespaces and ambient declare namespaces',
				code: outdent`
					export namespace TypesOnly {
						export type Foo = string;
						export interface Bar {
							baz: number;
						}
					}
					export declare namespace AmbientOnly {
						export function run(): void;
					}
				`,
			},
			{
				name: 'allowRelayOperationBundles: allows multi-reader Relay query bundle when enabled',
				options: [{ allowRelayOperationBundles: true }],
				code: outdent`
					import { graphql } from 'react-relay';
					const query = graphql\`query LoadQuery { id }\`;
					const readFields = (d: unknown) => d;
					const readAdminFields = (d: unknown) => d;
					export const IssueCreateModalLoadQuery = { query, readFields, readAdminFields };
				`,
			},
			{
				name: 'checkRelativeImportBarrels: allows relative-import barrel when disabled',
				options: [{ checkRelativeImportBarrels: false }],
				code: outdent`
					import { fnA } from './fnA';
					import { fnB } from './fnB';
					export const utils = { fnA, fnB };
				`,
			},
			{
				name: 'allows exported arrays and non-bag IIFEs',
				code: outdent`
					export const SUPPORTED_MODES = ['list', 'board', 'timeline'];
					export const computedConfig = (() => ({ retries: 3, timeoutMs: 5000 }))();
				`,
			},
		],
		invalid: [
			{
				name: 'V1: flags exported object bundling >= 2 local functions',
				code: outdent`
					const fnA = () => 1;
					function fnB() { return 2; }
					export const utils = { fnA, fnB };
				`,
				output: null,
				errors: [
					{
						messageId: 'noLocalExportBag',
						line: 3,
						data: { names: 'fnA, fnB', exportName: 'utils' },
					},
				],
			},
			{
				name: 'V1: flags default exported object bundling local functions and classes',
				code: outdent`
					const helper = () => {};
					class Service {}
					export default { helper, Service };
				`,
				errors: [
					{
						messageId: 'noLocalExportBag',
						line: 3,
						data: { names: 'helper, Service', exportName: 'default' },
					},
				],
			},
			{
				name: 'V1: flags separate export specifier referencing a local function bag',
				code: outdent`
					const a = () => {};
					const b = () => {};
					const bag = { a, b };
					export { bag };
				`,
				errors: [
					{
						messageId: 'noLocalExportBag',
						line: 4,
						data: { names: 'a, b', exportName: 'bag' },
					},
				],
			},
			{
				name: 'V1: flags nested object and array bags and transitively referenced local const sub-objects',
				code: outdent`
					const fnA = () => {};
					class HelperClass {}
					const inner = { list: [fnA, HelperClass] };
					export const outer = { nested: inner };
				`,
				errors: [
					{
						messageId: 'noLocalExportBag',
						line: 4,
						data: { names: 'fnA, HelperClass', exportName: 'outer' },
					},
				],
			},
			{
				name: 'V1: flags aliased local function bindings wrapped in Object.freeze and type assertions',
				code: outdent`
					const fnA = () => {};
					const aliasA = fnA;
					const fnB = () => {};
					export const bag = Object.freeze({ aliasA, fnB } as const);
				`,
				errors: [
					{
						messageId: 'noLocalExportBag',
						line: 4,
						data: { names: 'aliasA, fnB', exportName: 'bag' },
					},
				],
			},
			{
				name: 'V1: flags HOC/store/context factory bindings bundled in an exported object',
				code: outdent`
					import React from 'react';
					const CompA = React.memo(() => null);
					const CompB = React.forwardRef(() => null);
					export const bundle = { CompA, CompB };
				`,
				options: [{ allowCompoundComponentNamespaces: false }],
				errors: [
					{
						messageId: 'noLocalExportBag',
						line: 4,
						data: { names: 'CompA, CompB', exportName: 'bundle' },
					},
				],
			},
			{
				name: 'V1: flags React hook exported inside an object (Sweet State hook bag)',
				code: outdent`
					import { createStore, createHook, createContainer } from '@jira/platform__react-sweet-state';
					const Store = createStore({ initialState: {}, actions: {} });
					const useSettings = createHook(Store);
					const SettingsContainer = createContainer(Store);
					export const customerAccessSettingsApi = { useSettings, SettingsContainer };
				`,
				errors: [
					{
						messageId: 'noHookInExportObject',
						line: 5,
						data: { hookName: 'useSettings', exportName: 'customerAccessSettingsApi' },
					},
				],
			},
			{
				name: 'V1: flags single local React hook exported inside an object',
				code: outdent`
					const usePreloadedData = () => null;
					export const pickerApi = { usePreloadedData };
				`,
				errors: [
					{
						messageId: 'noHookInExportObject',
						line: 2,
						data: { hookName: 'usePreloadedData', exportName: 'pickerApi' },
					},
				],
			},
			{
				name: 'V1: flags imported React hook exported inside an object',
				code: outdent`
					import { useSomething } from './useSomething';
					export const api = { useSomething, version: 1 };
				`,
				errors: [
					{
						messageId: 'noHookInExportObject',
						line: 2,
						data: { hookName: 'useSomething', exportName: 'api' },
					},
				],
			},
			{
				name: 'V1: flags inline React hook method inside an exported object',
				code: outdent`
					export const api = {
						useWidget() { return null; },
					};
				`,
				errors: [
					{
						messageId: 'noHookInExportObject',
						line: 1,
						data: { hookName: 'useWidget', exportName: 'api' },
					},
				],
			},
			{
				name: 'V1: flags multi-reader Relay query bundle by default (allowRelayOperationBundles: false)',
				code: outdent`
					import { graphql } from 'react-relay';
					const query = graphql\`query LoadQuery { id }\`;
					const readFields = (d: unknown) => d;
					const readAdminFields = (d: unknown) => d;
					export const IssueCreateModalLoadQuery = { query, readFields, readAdminFields };
				`,
				errors: [
					{
						messageId: 'noLocalExportBag',
						line: 5,
						data: { names: 'readFields, readAdminFields', exportName: 'IssueCreateModalLoadQuery' },
					},
				],
			},
			{
				name: 'V1: checkAllInlineFunctionObjects flags objects with all inline functions when enabled',
				options: [{ checkAllInlineFunctionObjects: true }],
				code: outdent`
					export const utils = {
						a: () => 1,
						b() { return 2; },
					};
				`,
				errors: [
					{
						messageId: 'noLocalExportBag',
						line: 1,
						data: { names: 'a, b', exportName: 'utils' },
					},
				],
			},
			{
				name: 'V1: flags PascalCase keys wrapping lowercase helper functions',
				code: outdent`
					const formatDate = (d: Date) => d.toISOString();
					const parseDate = (s: string) => new Date(s);
					export const DateUtils = { Format: formatDate, Parse: parseDate };
				`,
				errors: [
					{
						messageId: 'noLocalExportBag',
						line: 3,
						data: { names: 'formatDate, parseDate', exportName: 'DateUtils' },
					},
				],
			},
			{
				name: 'V1: flags bags typed with unrelated names containing "action" such as TransactionApi',
				code: outdent`
					type TransactionApi = { fnA: () => void; fnB: () => void };
					const fnA = () => {};
					const fnB = () => {};
					export const api: TransactionApi = { fnA, fnB };
				`,
				errors: [
					{
						messageId: 'noLocalExportBag',
						line: 4,
						data: { names: 'fnA, fnB', exportName: 'api' },
					},
				],
			},
			{
				name: 'V1: flags bags typed with non-Sweet-State Action-prefixed types such as ActionHandlers',
				code: outdent`
					type ActionHandlers = { fnA: () => void; fnB: () => void };
					const fnA = () => {};
					const fnB = () => {};
					export const handlers: ActionHandlers = { fnA, fnB };
				`,
				errors: [
					{
						messageId: 'noLocalExportBag',
						line: 4,
						data: { names: 'fnA, fnB', exportName: 'handlers' },
					},
				],
			},
			{
				name: 'V1: flags bags whose export name or filename only accidentally contains "action"',
				filename: 'src/reaction.tsx',
				code: outdent`
					import { createStore } from 'react-sweet-state';
					const fnA = () => {};
					const fnB = () => {};
					export const transactions = { fnA, fnB };
				`,
				errors: [
					{
						messageId: 'noLocalExportBag',
						line: 4,
						data: { names: 'fnA, fnB', exportName: 'transactions' },
					},
				],
			},
			{
				name: 'V1: flags bare export const actions = { a, b } without Sweet State import, Actions type, or actions filename',
				filename: 'src/utils.tsx',
				code: outdent`
					const fnA = () => {};
					const fnB = () => {};
					export const actions = { fnA, fnB };
				`,
				errors: [
					{
						messageId: 'noLocalExportBag',
						line: 3,
						data: { names: 'fnA, fnB', exportName: 'actions' },
					},
				],
			},
			{
				name: 'V1: flags mixed local and relative-import runtime bag',
				code: outdent`
					import { fnB } from './fnB';
					const fnA = () => {};
					export const utils = { fnA, fnB };
				`,
				errors: [
					{
						messageId: 'noLocalExportBag',
						line: 3,
						data: { names: 'fnA, fnB', exportName: 'utils' },
					},
				],
			},
			{
				name: 'V1: flags mixed local and relative-import runtime bag even when an UPPER_SNAKE_CASE constant is included',
				code: outdent`
					import { fnB } from './fnB';
					import { SOME_CONST } from './constants';
					const fnA = () => {};
					export const utils = { fnA, fnB, SOME_CONST };
				`,
				errors: [
					{
						messageId: 'noLocalExportBag',
						line: 4,
						data: { names: 'fnA, fnB', exportName: 'utils' },
					},
				],
			},
			{
				name: 'V1: flags mixed local and relative-import runtime bag even when a local constant or package import is included',
				code: outdent`
					import { v4 as uuid } from 'uuid';
					import { fnB } from './fnB';
					const LIMIT = 1;
					const fnA = () => {};
					export const utils = { fnA, fnB, LIMIT, uuid };
				`,
				errors: [
					{
						messageId: 'noLocalExportBag',
						line: 5,
						data: { names: 'fnA, fnB', exportName: 'utils' },
					},
				],
			},
			{
				name: 'V2: flags shorthand relative-import object barrel',
				code: outdent`
					import { PAGE_SIZES } from './pageSizes';
					import { derivePaginationStateFromSearch } from './derivePaginationStateFromSearch';
					import { derivePageDirection } from './derivePageDirection';
					export default { PAGE_SIZES, derivePaginationStateFromSearch, derivePageDirection };
				`,
				errors: [
					{
						messageId: 'noImportBarrelObject',
						line: 4,
						data: {
							names: 'PAGE_SIZES, derivePaginationStateFromSearch, derivePageDirection',
							exportName: 'default',
						},
					},
				],
			},
			{
				name: 'V2: flags aliased relative-import object barrel',
				code: outdent`
					import { getDateRange } from './getDateRange';
					import { sortChartData } from './sortChartData';
					export const timeUtils = {
						range: getDateRange,
						sort: sortChartData,
					};
				`,
				errors: [
					{
						messageId: 'noImportBarrelObject',
						line: 3,
						data: { names: 'getDateRange, sortChartData', exportName: 'timeUtils' },
					},
				],
			},
			{
				name: 'V2: flags all-PascalCase namespace barrel when allowCompoundComponentNamespaces is false',
				options: [{ allowCompoundComponentNamespaces: false }],
				code: outdent`
					import { CommentEditorWithAI } from './CommentEditorWithAI';
					import { CommentEditorWithAIContext } from './CommentEditorWithAIContext';
					export const CommentEditorWithAIExportsImpl = {
						CommentEditorWithAI,
						CommentEditorWithAIContext,
					};
				`,
				errors: [
					{
						messageId: 'noImportBarrelObject',
						line: 3,
						data: {
							names: 'CommentEditorWithAI, CommentEditorWithAIContext',
							exportName: 'CommentEditorWithAIExportsImpl',
						},
					},
				],
			},
			{
				name: 'V3: flags Object.assign attaching hooks/helpers to a non-PascalCase function',
				code: outdent`
					const createRepositoryAri = (id: string) => id;
					const useConnectSecurityContainerMutation = () => null;
					export const getUniqueRepoId = Object.assign(createRepositoryAri, {
						useConnectSecurityContainerMutation,
					});
				`,
				errors: [
					{
						messageId: 'noStaticAttachmentBag',
						line: 3,
						data: {
							propName: 'useConnectSecurityContainerMutation',
							exportName: 'getUniqueRepoId',
						},
					},
				],
			},
			{
				name: 'V3: flags Object.assign attaching non-PascalCase hooks/helpers onto a PascalCase component',
				code: outdent`
					const AiPlansListBase = () => null;
					const useAiPlansTableColumns = () => [];
					export const AiPlansList = Object.assign(AiPlansListBase, {
						useAiPlansTableColumns,
					});
				`,
				errors: [
					{
						messageId: 'noStaticAttachmentBag',
						line: 3,
						data: {
							propName: 'useAiPlansTableColumns',
							exportName: 'AiPlansList',
						},
					},
				],
			},
			{
				name: 'V3: flags Object.assign compound component when allowCompoundComponents is false',
				options: [{ allowCompoundComponents: false }],
				code: outdent`
					const Card = () => null;
					const Header = () => null;
					export const RecommendationCard = Object.assign(Card, { Header });
				`,
				errors: [
					{
						messageId: 'noStaticAttachmentBag',
						line: 3,
						data: { propName: 'Header', exportName: 'RecommendationCard' },
					},
				],
			},
			{
				name: 'V3: flags post-declaration static property attachment onto non-PascalCase function',
				code: outdent`
					export const mapCardList = () => [];
					const getIssueNodes = () => [];
					mapCardList.getIssueNodes = getIssueNodes;
				`,
				errors: [
					{
						messageId: 'noStaticAttachmentBag',
						line: 3,
						data: { propName: 'getIssueNodes', exportName: 'mapCardList' },
					},
				],
			},
			{
				name: 'V3: flags post-declaration non-PascalCase static attachment onto PascalCase component',
				code: outdent`
					export const CalendarRenderer = () => null;
					CalendarRenderer.transformEvents = () => [];
				`,
				errors: [
					{
						messageId: 'noStaticAttachmentBag',
						line: 2,
						data: { propName: 'transformEvents', exportName: 'CalendarRenderer' },
					},
				],
			},
			{
				name: 'V4: flags static-only utility class with >= 2 static members',
				code: outdent`
					export class StringUtils {
						static trim(s: string) { return s.trim(); }
						static upper(s: string) { return s.toUpperCase(); }
					}
				`,
				errors: [
					{
						messageId: 'noStaticOnlyClassExport',
						line: 1,
						data: { exportName: 'StringUtils' },
					},
				],
			},
			{
				name: 'V4: flags runtime exported TypeScript namespace',
				code: outdent`
					export namespace Utils {
						export function a() {}
						export function b() {}
					}
				`,
				errors: [
					{
						messageId: 'noRuntimeNamespaceExport',
						line: 1,
						data: { exportName: 'Utils' },
					},
				],
			},
			{
				name: 'V4: flags IIFE returning an object bag of functions',
				code: outdent`
					export const bag = (() => {
						const fnA = () => 1;
						const fnB = () => 2;
						return { fnA, fnB };
					})();
				`,
				errors: [
					{
						messageId: 'noLocalExportBag',
						line: 1,
						data: { names: 'fnA, fnB', exportName: 'bag' },
					},
				],
			},
			{
				name: 'V4: flags concise arrow IIFE returning a relative-import barrel object',
				code: outdent`
					import { fnA } from './fnA';
					import { fnB } from './fnB';
					export const bag = (() => ({ fnA, fnB }))();
				`,
				errors: [
					{
						messageId: 'noImportBarrelObject',
						line: 3,
						data: { names: 'fnA, fnB', exportName: 'bag' },
					},
				],
			},
		],
	});
});
