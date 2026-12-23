#!/usr/bin/env node

import { isAtlasReleaseOutdated } from '@af/atlas-plugin-release/release-build';
import { getAtlasVersionPolicy } from '@af/atlas-plugin-release/version-policy';

import { run } from '../../src/cli';
import { CLI_ATLAS_INVOCATION } from '../../src/commands/cli-metadata';
import { getCommand } from '../../src/commands/get-command';
import { createErrorEnvelope } from '../../src/envelope/create-error-envelope';
import { getAtlasReleaseVersion } from '../../src/get-atlas-release-version';
import { writeHumanError } from '../../src/output/write-human-error';
import { writeJsonEnvelope } from '../../src/output/write-json-envelope';
import { defaultWriter } from '../../src/output/writer';
import { parseArgs } from '../../src/parse-args';

const policyOptions = {
	pluginName: 'ads',
	policyUrl: 'https://statlas.prod.atl-paas.net/atlas-cli-plugin-ads/version-policy.json',
};

/**
 * Process entrypoint for the `atlas ads` distribution.
 *
 * Atlas forwards everything after `atlas ads` as process arguments. The shared CLI owns parsing,
 * output, and its exit-code contract. This entrypoint enforces the Atlas release policy before
 * command dispatch and maps the result onto the plugin process.
 */
export const main = async (argv: string[] = process.argv.slice(2)): Promise<void> => {
	try {
		const { command, flags } = parseArgs(argv);
		const version = getAtlasReleaseVersion();
		if (flags.version === true && version) {
			defaultWriter.out(version);
			process.exitCode = 0;
			return;
		}
		// Match `run()`'s flag semantics exactly: only a bare `--help`/`--version` short-circuits
		// there, so only those may skip the policy check here.
		if (
			version &&
			command &&
			getCommand(command) &&
			flags.help !== true &&
			flags.version !== true
		) {
			// Policy checks are best-effort: even unexpected setup failures must leave ADS usable.
			const policy = await getAtlasVersionPolicy(policyOptions).catch(() => undefined);
			if (policy?.enabled && isAtlasReleaseOutdated(version, policy.minimumVersion)) {
				const message =
					`ADS Atlas plugin ${version} is older than the minimum supported release ${policy.minimumVersion}. ` +
					'Run `atlas plugin upgrade --name ads --channel stable`, then retry your command.';
				if (flags.json === true) {
					writeJsonEnvelope({
						envelope: createErrorEnvelope({ command, code: 'UPGRADE_REQUIRED', message }),
						writer: defaultWriter,
					});
				} else {
					writeHumanError({ message, writer: defaultWriter });
				}
				process.exitCode = 1;
				return;
			}
			if (policy?.enabled && isAtlasReleaseOutdated(version, policy.recommendedVersion)) {
				// Diagnostics belong on stderr, leaving successful JSON/data output unchanged.
				defaultWriter.err(
					`Warning: ADS Atlas plugin ${version} is behind the latest stable release ${policy.recommendedVersion}. ` +
						'Run `atlas plugin upgrade --name ads --channel stable` to update.',
				);
			}
		}
		const exitCode = await run(argv, undefined, { invocation: CLI_ATLAS_INVOCATION });
		process.exitCode = exitCode;
	} catch (error) {
		if (typeof error === 'number') {
			process.exitCode = error;
			return;
		}

		process.stderr.write(
			`${error instanceof Error ? (error.stack ?? error.message) : String(error)}\n`,
		);
		process.exitCode = 1;
	}
};

if (require.main === module) {
	void main();
}
