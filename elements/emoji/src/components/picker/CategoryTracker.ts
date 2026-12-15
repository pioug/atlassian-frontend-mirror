import type { CategoryGroupKey } from './categories';

/**
 * Mapping between CategoryGroupKey and row
 *
 * Tracks which category is visible based on
 * scrollTop, and virtual rows.
 */
export default class CategoryTracker {
	private categoryToRow!: Map<CategoryGroupKey, number>;
	private rowToCategory!: Map<number, CategoryGroupKey>;

	constructor() {
		this.reset();
	}

	reset(): void {
		this.categoryToRow = new Map();
		this.rowToCategory = new Map();
	}

	add(category: CategoryGroupKey, row: number): void {
		if (!this.categoryToRow.has(category)) {
			this.categoryToRow.set(category, row);
			this.rowToCategory.set(row, category);
		}
	}

	getRow(category: CategoryGroupKey): number | undefined {
		return this.categoryToRow.get(category);
	}

	getFirstCategory(): CategoryGroupKey | undefined {
		return this.rowToCategory.get(0);
	}
}
