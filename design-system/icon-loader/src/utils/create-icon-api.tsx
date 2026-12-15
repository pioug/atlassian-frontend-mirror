import type React from 'react';

type IconImporter<Props> = () => Promise<React.ComponentType<Props>>;

export type IconApi<Props> = {
	load: (name: string) => Promise<React.ComponentType<Props> | null>;
};

/**
 * Creates a shared cache around a generated lazy icon registry.
 */
export function createIconApi<Props>(
	getImporter: (name: string) => IconImporter<Props> | null,
): IconApi<Props> {
	const requests = new Map<string, Promise<React.ComponentType<Props>>>();

	return {
		load(name) {
			const existingRequest = requests.get(name);
			if (existingRequest) {
				return existingRequest;
			}

			const importer = getImporter(name);
			if (!importer) {
				return Promise.resolve(null);
			}

			const request = Promise.resolve()
				.then(importer)
				.catch((error) => {
					requests.delete(name);
					throw error;
				});
			requests.set(name, request);
			return request;
		},
	};
}
