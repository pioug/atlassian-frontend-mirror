/** @type {import('jest').Config} */
module.exports = {
	testMatch: [`<rootDir>/**/__unit__/**/*.(mjs|js|tsx|ts)`],
	preset: 'ts-jest',
	transform: {
		'^.+\\.tsx?$': ['ts-jest', { tsconfig: { rootDir: '.' } }],
	},
	testEnvironment: 'node',
};
