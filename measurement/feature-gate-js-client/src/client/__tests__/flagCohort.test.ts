import { _DJB2 } from '@statsig/client-core';

import type { FlagResult } from '@atlaskit/flag-client/types';

import { ffpFlagCohort } from '../ffpFlagCohort';
import { statsigFlagCohort } from '../statsigFlagCohort';

const RULE_UUID = '0c7f61dc-1234-4abc-9def-000000000000';
const VARIATION_UUID = 'b483e451-1234-4abc-9def-000000000000';

const ffpResult = (
	matchReason: string,
	value: unknown = true,
	ruleId: string | null = RULE_UUID,
	variationId: string | null = VARIATION_UUID,
): FlagResult => ({
	returnType: 'BOOLEAN',
	value,
	useCodeDefault: false,
	metadata: { matchReason, ruleId, variationId },
});

const gate = { name: 'my_gate', value: true, rule_id: 'abcdefghij:10.00:1' };

describe('statsigFlagCohort', () => {
	describe('init-v2 bootstrap with djb2 names', () => {
		const values = {
			response_format: 'init-v2',
			hash_used: 'djb2',
			feature_gates: {
				[_DJB2('rollout_pass')]: { v: true, r: '07iQhwJ9AYDKDgDRPkqnN:10.00:1' },
				[_DJB2('rollout_fail')]: { r: '07iQhwJ9AYDKDgDRPkqnN:10.00:1' },
				[_DJB2('fully_rolled_out')]: { v: true, r: '5yQbPMfmKQdiRV35hS3B2:100.00:3' },
				[_DJB2('not_started')]: { r: '5yQbPMfmKQdiRV35hS3B2:0.00:1' },
				[_DJB2('targeting_rule')]: { v: true, r: '6iL4VgR3QWMfNbnBL6D5mk' },
				[_DJB2('default_rule')]: { r: 'default' },
			},
			dynamic_configs: {
				[_DJB2('allocated_experiment')]: {
					v: 'h1',
					r: '4pH3Nd1jE6j8v1Iz7mJ3o5',
					gn: 'Test: new sidebar',
					ea: true,
					ue: true,
				},
				[_DJB2('group_id_with_colon')]: { v: 'h5', r: 'odd:id', gn: 'Test', ea: true, ue: true },
				[_DJB2('unallocated_experiment')]: { v: 'h2', r: 'r2', ea: true },
				[_DJB2('inactive_experiment')]: { v: 'h3', r: 'r3', gn: 'Test', ue: true },
				[_DJB2('dynamic_config')]: { v: 'h4', r: 'r4' },
			},
		};

		test.each([
			['rollout_pass', { code: 't', pct: 10, rule: '07iQhwJ9' }],
			['rollout_fail', { code: 'c', pct: 10, rule: '07iQhwJ9' }],
			['allocated_experiment', { code: 'x', group: '4pH3Nd1j' }],
		])('%s is in a rollout or experiment', (name, cohort) => {
			expect(statsigFlagCohort(values, name)).toEqual(cohort);
		});

		test.each([
			'fully_rolled_out',
			'not_started',
			'targeting_rule',
			'default_rule',
			'unallocated_experiment',
			'inactive_experiment',
			'group_id_with_colon',
			'dynamic_config',
			'unknown_flag',
		])('%s is other', (name) => {
			expect(statsigFlagCohort(values, name)).toBeUndefined();
		});
	});

	test('reads a v1 bootstrap with unhashed names', () => {
		const values = {
			hash_used: 'none',
			feature_gates: {
				my_gate: { name: 'my_gate', value: false, rule_id: 'abc:33.3:2' },
			},
			dynamic_configs: {
				my_experiment: {
					name: 'my_experiment',
					value: {},
					rule_id: '7kQ2mXvB9pLrT4wZ1cN8',
					group: '7kQ2mXvB9pLrT4wZ1cN8',
					group_name: 'Control',
					is_experiment_active: true,
					is_user_in_experiment: true,
				},
			},
		};
		expect(statsigFlagCohort(values, 'my_gate')).toEqual({ code: 'c', pct: 33.3, rule: 'abc' });
		expect(statsigFlagCohort(values, 'my_experiment')).toEqual({ code: 'x', group: '7kQ2mXvB' });
	});

	test('keeps two partial rules of one gate at the same percentage apart by rule ID', () => {
		// The same gate, as served to a free-tenant user and to an enterprise-tenant user.
		const servedBy = (ruleId: string) => ({
			hash_used: 'none',
			feature_gates: { my_gate: { name: 'my_gate', value: true, rule_id: ruleId } },
		});
		expect(statsigFlagCohort(servedBy('FreeRuleXyz12:10.00:1'), 'my_gate')).toEqual({
			code: 't',
			pct: 10,
			rule: 'FreeRule',
		});
		expect(statsigFlagCohort(servedBy('EntRuleAbc34:10.00:2'), 'my_gate')).toEqual({
			code: 't',
			pct: 10,
			rule: 'EntRuleA',
		});
	});

	// Like the Statsig SDK's initialize containers: a name is found by itself or by its DJB2 hash.
	test.each([
		['djb2 names without hash_used', { feature_gates: { [_DJB2('my_gate')]: gate } }],
		['plain names with hash_used djb2', { hash_used: 'djb2', feature_gates: { my_gate: gate } }],
	])('finds a gate with %s', (_, values) => {
		expect(statsigFlagCohort(values, 'my_gate')).toEqual({ code: 't', pct: 10, rule: 'abcdefgh' });
	});

	test('does not read inherited properties', () => {
		expect(statsigFlagCohort({ feature_gates: {} }, 'toString')).toBeUndefined();
	});
});

describe('ffpFlagCohort', () => {
	test('ss_cohort_match is inside the split, with short rule and variation IDs', () => {
		expect(ffpFlagCohort(ffpResult('ss_cohort_match'))).toEqual({
			code: 's',
			rule: '0c7f61dc',
			variation: 'b483e451',
		});
	});

	test('ss_not_allocated is outside the split on the same rule, with the default variation', () => {
		expect(ffpFlagCohort(ffpResult('ss_not_allocated', false))).toEqual({
			code: 'n',
			rule: '0c7f61dc',
			variation: 'b483e451',
		});
	});

	test('ss_not_allocated without a variation ID keeps the rule', () => {
		expect(ffpFlagCohort(ffpResult('ss_not_allocated', false, RULE_UUID, null))).toEqual({
			code: 'n',
			rule: '0c7f61dc',
		});
	});

	test.each([
		'ss_holdout_withheld',
		'holdout_match',
		'no_rules_matched',
		'aa_test_match',
		'migration_deferred',
		'error_flag_not_found',
	])('%s is other', (reason) => {
		expect(ffpFlagCohort(ffpResult(reason))).toBeUndefined();
	});

	test('a split without a rule ID is other', () => {
		expect(ffpFlagCohort(ffpResult('ss_cohort_match', true, null))).toBeUndefined();
	});
});
