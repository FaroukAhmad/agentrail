import {
  GnoJSONRPCProvider,
  decodeTypedValue,
} from "@gnolang/gno-js-client";

const RPC_URL = "https://rpc.onyx.testnets.gno.land:443";

const PACKAGE_PATH =
  "gno.land/r/g17feq6k8h4w82ad9h7gjle59uv7m9q9qemrf4gy/agentrail";

let providerPromise;

async function getProvider() {
  if (!providerPromise) {
    providerPromise = GnoJSONRPCProvider.create(RPC_URL);
  }

  return providerPromise;
}

function decodeAgent(item) {
  const fields = item.V.Fields;

  return {
    id: Number(decodeTypedValue(fields[0])),
    name: decodeTypedValue(fields[1]),
    description: decodeTypedValue(fields[2]),
    category: decodeTypedValue(fields[3]),
    capabilities: decodeTypedValue(fields[4]),
    owner: decodeTypedValue(fields[5]),
    verificationStatus: decodeTypedValue(fields[6]),
    verificationNote: decodeTypedValue(fields[7]),
    endorsements: 0,
  };
}

export async function getDashboardData() {
  const provider = await getProvider();

  // Retrieve all registered agents.
  const response = await provider.evaluateExpressionJSON(
    PACKAGE_PATH,
    "GetAllAgents()"
  );

  const list = response.results?.[0]?.V?.Base?.List ?? [];

  const agents = list.map(decodeAgent);

  // Retrieve actual endorsement counts for each agent.
  await Promise.all(
    agents.map(async (agent) => {
      const result = await provider.evaluateExpressionJSON(
        PACKAGE_PATH,
        `GetEndorsementCount(${agent.id})`
      );

      agent.endorsements = Number(
        decodeTypedValue(result.results[0])
      );

      // Retrieve on-chain version history for this agent.
      const versionResult = await provider.evaluateExpressionJSON(
        PACKAGE_PATH,
        `GetVersionHistory(${agent.id})`
      );

      const versionList =
        versionResult.results?.[0]?.V?.Base?.List ?? [];

      agent.versions = versionList.map((item) => {
        const fields = item.V.Fields;

        return {
          version: decodeTypedValue(fields[1]),
          changeLog: decodeTypedValue(fields[2]),
          publisher: decodeTypedValue(fields[3]),
        };
      });
    })
  );

  // Calculate dashboard statistics from blockchain records.
  const verifiedAgents = agents.filter(
    (agent) => agent.verificationStatus === "Verified"
  ).length;

  const totalEndorsements = agents.reduce(
    (total, agent) => total + agent.endorsements,
    0
  );

  const developers = new Set(
    agents.map((agent) => agent.owner)
  ).size;

  return {
    agents,
    stats: {
      totalAgents: agents.length,
      verifiedAgents,
      totalEndorsements,
      developers,
    },
  };
}
