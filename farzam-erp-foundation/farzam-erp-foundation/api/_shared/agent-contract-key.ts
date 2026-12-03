type RuntimeEnv = { process?: { env?: Record<string, string | undefined> } };

const serverEnv = (globalThis as RuntimeEnv).process?.env ?? {};

/** Validate the agent contract key without exposing the expected secret. */
export function hasValidAgentContractKey(headers?: Record<string, string | undefined>): boolean {
  const expected = serverEnv.FARZAM_AGENT_CONTRACT_KEY?.trim() ?? '';
  const provided = headers?.['x-agent-contract-key']?.trim() ?? '';
  if (!expected || !provided || expected.length !== provided.length) return false;

  let difference = 0;
  for (let index = 0; index < expected.length; index += 1) {
    difference |= expected.charCodeAt(index) ^ provided.charCodeAt(index);
  }
  return difference === 0;
}
