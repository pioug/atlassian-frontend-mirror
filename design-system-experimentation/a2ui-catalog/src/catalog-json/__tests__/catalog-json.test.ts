import { existsSync, readdirSync, readFileSync } from 'fs';
import { join, resolve } from 'path';

import { assertCatalogJsonRefsResolve } from '../assert-catalog-json-refs-resolve';
import { buildCatalogJson } from '../build-catalog-json';
import { CATALOG_DEFINITIONS } from '../catalog-definitions';
import type { CatalogJsonDocument } from '../catalog-json-document';
import { getCatalogJsonPath } from '../get-catalog-json-path';

const packageRoot = resolve(__dirname, '../../..');
const packageJson = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'));
const REGENERATE_COMMAND = 'yarn workspace @atlaskit/a2ui-catalog codegen:catalog-json';

const collectRefs = (node: unknown, refs: string[] = []): string[] => {
	if (Array.isArray(node)) {
		node.forEach((child) => collectRefs(child, refs));
	} else if (node !== null && typeof node === 'object') {
		Object.entries(node).forEach(([key, value]) => {
			if (key === '$ref' && typeof value === 'string') {
				refs.push(value);
			} else {
				collectRefs(value, refs);
			}
		});
	}
	return refs;
};

describe('catalog definitions', () => {
	it('have unique catalog IDs and slugs', () => {
		const ids = CATALOG_DEFINITIONS.map((definition) => definition.catalogId);
		const slugs = CATALOG_DEFINITIONS.map((definition) => definition.slug);
		expect(new Set(ids).size).toBe(ids.length);
		expect(new Set(slugs).size).toBe(slugs.length);
		slugs.forEach((slug) => expect(slug).toMatch(/^[a-z0-9_-]+$/));
	});

	it('publishes private catalogs in the package and keeps them out of public docs', () => {
		const forge = CATALOG_DEFINITIONS.find(
			(definition) => definition.slug === 'agentic-forge-v0_9-v1',
		);
		const publicSlugs = CATALOG_DEFINITIONS.filter(({ isPrivate }) => !isPrivate).map(
			(definition) => definition.slug,
		);

		expect(forge?.isPrivate).toBe(true);
		expect(publicSlugs).not.toContain('agentic-forge-v0_9-v1');
		expect(CATALOG_DEFINITIONS.map((definition) => definition.slug)).toContain(
			'agentic-forge-v0_9-v1',
		);
	});

	it.each(['ads-v0_9', 'agentic-jira-v0_9-v1'])(
		'names Icon only through its own label prop in %s',
		(slug) => {
			const definition = CATALOG_DEFINITIONS.find((candidate) => candidate.slug === slug)!;
			const icon = buildCatalogJson(definition).components.Icon as {
				allOf: [Record<string, any>, Record<string, any>];
			};
			const [common, own] = icon.allOf;

			expect(common.$ref).toBeUndefined();
			expect(common.properties).toEqual({ id: { $ref: '#/$defs/ComponentId' } });
			expect(own.properties.accessibility).toBeUndefined();
			expect(own.properties.label).toEqual(expect.objectContaining({ type: 'string' }));
		},
	);

	it('have unique component names within each catalog', () => {
		CATALOG_DEFINITIONS.forEach((definition) => {
			const names = definition.components.map((api) => api.name);
			expect(new Set(names).size).toBe(names.length);
		});
	});
});

describe.each(CATALOG_DEFINITIONS.map((definition) => [definition.catalogId, definition] as const))(
	'catalog JSON for %s',
	(_catalogId, definition) => {
		const catalogJson = buildCatalogJson(definition);

		it('lists exactly the catalog components', () => {
			expect(Object.keys(catalogJson.components)).toEqual(
				definition.components.map((api) => api.name),
			);
			expect(catalogJson.catalogId).toBe(definition.catalogId);
		});

		it('wraps each component in the A2UI component envelope', () => {
			const withoutAccessibility = new Set(definition.componentsWithoutAccessibility ?? []);
			Object.entries(catalogJson.components).forEach(([name, schema]) => {
				const [common, own] = schema.allOf as [Record<string, any>, Record<string, any>];
				expect(common).toEqual(
					withoutAccessibility.has(name)
						? {
								type: 'object',
								description:
									'Identifier for a component that does not take accessibility attributes.',
								properties: { id: { $ref: '#/$defs/ComponentId' } },
								required: ['id'],
							}
						: { $ref: '#/$defs/ComponentCommon' },
				);
				if (withoutAccessibility.has(name)) {
					expect(own.properties.accessibility).toBeUndefined();
				}
				expect(own.properties.component).toEqual({ const: name });
				expect(own.required).toContain('component');
			});
		});

		it('is self-contained: every $ref is local and resolves', () => {
			const refs = collectRefs(catalogJson);
			expect(refs.length).toBeGreaterThan(0);
			refs.forEach((ref) => expect(ref.startsWith('#/')).toBe(true));
			expect(() => assertCatalogJsonRefsResolve(catalogJson)).not.toThrow();
		});

		it('only bundles common types that are referenced', () => {
			const referenced = new Set(
				collectRefs(catalogJson)
					.filter((ref) => ref.startsWith('#/$defs/'))
					.map((ref) => ref.split('/')[2]),
			);
			expect(Object.keys(catalogJson.$defs).sort()).toEqual([...referenced].sort());
		});

		it('uses numeric exclusive bounds, as its 2019-09 $schema requires', () => {
			const serialized = JSON.stringify(catalogJson);
			expect(serialized).not.toMatch(/"exclusiveM(in|ax)imum":(true|false)/);
		});

		it('matches the checked-in catalog.json', () => {
			const filePath = join(packageRoot, getCatalogJsonPath(definition));
			expect(existsSync(filePath)).toBe(true);
			const checkedIn = JSON.parse(readFileSync(filePath, 'utf8')) as CatalogJsonDocument;
			// On failure, regenerate with REGENERATE_COMMAND and commit the result.
			expect({ file: getCatalogJsonPath(definition), json: checkedIn }).toEqual({
				file: getCatalogJsonPath(definition),
				json: catalogJson,
			});
		});

		it('exposes the prebuilt JSON at its npm package subpath', () => {
			const subpath = `./${getCatalogJsonPath(definition)}`;
			expect(packageJson.exports[subpath]).toBe(subpath);
			expect(packageJson.files).toContain('catalogs/*/catalog.json');
		});
	},
);

describe('npm package contents', () => {
	it('ships only the catalog JSON files from catalogs/, never compass.yml or other files', () => {
		expect(packageJson.files).not.toContain('catalogs');
		expect(packageJson.files).toContain('catalogs/*/catalog.json');
	});

	it('does not ship source files such as the Forge acknowledgements file', () => {
		expect(packageJson.files.filter((entry: string) => /^(\.\/)?src(\/|$)/.test(entry))).toEqual(
			[],
		);
	});
});

describe('catalogs directory', () => {
	it(`contains only defined catalogs (regenerate with \`${REGENERATE_COMMAND}\`)`, () => {
		const directories = readdirSync(join(packageRoot, 'catalogs'), { withFileTypes: true })
			.filter((entry) => entry.isDirectory())
			.map((entry) => entry.name)
			.sort();
		expect(directories).toEqual(CATALOG_DEFINITIONS.map((definition) => definition.slug).sort());
	});
});

describe('assertCatalogJsonRefsResolve', () => {
	const baseDocument = (): CatalogJsonDocument => buildCatalogJson(CATALOG_DEFINITIONS[0]!);

	it('rejects a dangling local reference', () => {
		const catalogJson = baseDocument();
		catalogJson.components.Broken = { $ref: '#/components/DoesNotExist' };
		expect(() => assertCatalogJsonRefsResolve(catalogJson)).toThrow(/DoesNotExist/);
	});

	it('rejects an external reference', () => {
		const catalogJson = baseDocument();
		catalogJson.components.Broken = { $ref: 'common_types.json#/$defs/ComponentId' };
		expect(() => assertCatalogJsonRefsResolve(catalogJson)).toThrow(/common_types\.json/);
	});
});
