const config = {
	preset: 'ts-jest/presets/js-with-babel',
	transform: {
		'^.+\\.tsx?$': ['ts-jest', { tsconfig: { rootDir: '.' } }],
	},
};

module.exports = config;
