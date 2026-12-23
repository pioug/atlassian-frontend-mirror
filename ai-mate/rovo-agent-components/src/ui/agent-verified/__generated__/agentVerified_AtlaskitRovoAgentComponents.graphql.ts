/**
 * @generated SignedSource<<252200ab95f74d6faaee5e93e84ee516>>
 * @lightSyntaxTransform
 * @codegen-command: yarn relay
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ReaderFragment } from 'relay-runtime';
import type { FragmentRefs } from "relay-runtime";
export type agentVerified_AtlaskitRovoAgentComponents$data = {
  readonly isVerified: boolean | null;
  readonly " $fragmentType": "agentVerified_AtlaskitRovoAgentComponents";
};
export type agentVerified_AtlaskitRovoAgentComponents$key = {
  readonly " $data"?: agentVerified_AtlaskitRovoAgentComponents$data;
  readonly " $fragmentSpreads": FragmentRefs<"agentVerified_AtlaskitRovoAgentComponents">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "name": "agentVerified_AtlaskitRovoAgentComponents",
  "selections": [
    {
      "kind": "ScalarField",
      "name": "isVerified"
    }
  ],
  "type": "AgentStudioAssistant"
};

(node as any).hash = "7c196c0efd61b63c8a3de1c1b32e11ec";

export default node;
