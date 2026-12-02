import { AGENTIC_FORGE_CATALOG_ID } from '../../agentic-forge-v0_9/catalog-id';
import { AGENTIC_JIRA_CATALOG_ID } from '../../agentic-jira-v0_9/catalog-id';
import { ADS_CATALOG_ID } from '../../v0_9/catalog-id';
import { buildCatalogJson } from '../build-catalog-json';
import { CATALOG_DEFINITIONS, type CatalogDefinition } from '../catalog-definitions';
import { validateForgeCatalogAdmission } from '../validate-forge-catalog-admission';

/**
 * Forge catalogs are discovered from the existing catalog definitions, never from
 * changed files: every component of every Forge catalog is validated on each run.
 */
const isForgeCatalog = ({ catalogId, slug }: CatalogDefinition): boolean =>
	/forge/i.test(catalogId) || /forge/i.test(slug);

const selectForgeCatalogs = (
	definitions: ReadonlyArray<CatalogDefinition>,
	predicate: (definition: CatalogDefinition) => boolean = isForgeCatalog,
): CatalogDefinition[] => definitions.filter(predicate);

/**
 * Independent evidence about selection, using the catalog id constants rather than
 * the predicate: the known Forge v1 catalog is selected and the known ADS and
 * Agentic Jira catalogs are not. It is deliberately not a complete allowlist, so
 * future Forge catalogs are still picked up automatically.
 */
const assertKnownSelection = (selected: ReadonlyArray<CatalogDefinition>): void => {
	const ids = selected.map(({ catalogId }) => catalogId);
	expect(ids).toContain(AGENTIC_FORGE_CATALOG_ID);
	expect(ids).not.toContain(ADS_CATALOG_ID);
	expect(ids).not.toContain(AGENTIC_JIRA_CATALOG_ID);
};

const forgeCatalogs = selectForgeCatalogs(CATALOG_DEFINITIONS);

describe('Forge catalog admission', () => {
	it('discovers at least one Forge catalog (a rename must not silently disable the check)', () => {
		expect(forgeCatalogs.map(({ slug }) => slug)).not.toHaveLength(0);
	});

	it('selects the known Forge v1 catalog and excludes the known ADS and Agentic Jira catalogs', () => {
		// The known definitions exist, so the assertion below is not vacuous.
		expect(CATALOG_DEFINITIONS.map(({ catalogId }) => catalogId)).toEqual(
			expect.arrayContaining([AGENTIC_FORGE_CATALOG_ID, ADS_CATALOG_ID, AGENTIC_JIRA_CATALOG_ID]),
		);
		assertKnownSelection(forgeCatalogs);
	});

	it.each([
		['selects everything', () => true],
		['selects nothing', () => false],
		['also selects Agentic Jira', ({ slug }: CatalogDefinition) => /forge|jira/i.test(slug)],
	])('the selection assertion detects a bad predicate that %s', (_label, predicate) => {
		expect(() =>
			assertKnownSelection(selectForgeCatalogs(CATALOG_DEFINITIONS, predicate)),
		).toThrow();
	});

	describe.each(forgeCatalogs.map((definition) => [definition.catalogId, definition] as const))(
		'%s',
		(_catalogId, definition) => {
			it('validates every component of the generated schema with zero diagnostics', () => {
				const catalogJson = buildCatalogJson(definition);
				expect(Object.keys(catalogJson.components)).not.toHaveLength(0);
				const diagnostics = validateForgeCatalogAdmission(catalogJson).map(
					({ component, property, rule, message }) =>
						`${definition.catalogId} ${component}.${property} [${rule}] ${message}`,
				);
				expect(diagnostics).toEqual([]);
			});
		},
	);
});
