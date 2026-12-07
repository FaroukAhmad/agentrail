# AgenTrail

**Discover. Verify. Trust AI Agents.**

AgenTrail is a decentralized AI agent registry built on [Gno.land](https://gno.land). It provides a transparent platform where developers can register AI agents, publish version updates, and build trust through community endorsements and authorized verification.

Users can discover agents, search by capabilities, inspect verification status, and review an agent's development history.

AgenTrail is a registry and discovery platform. It does not itself execute or host the AI agents listed.

## Key Features

- **Agent Registration:** Developers can register AI agents on-chain.
- **Agent Discovery:** Browse and discover registered AI agents.
- **Search and Filtering:** Search by name, description, and capabilities; filter by category and verification status.
- **Agent Verification:** Authorized verifiers can verify agents and provide verification notes.
- **Verification Revocation:** Authorized verifiers can revoke verification with a reason.
- **Community Endorsements:** Users can endorse agents, with duplicate and self-endorsements prevented.
- **Version Management:** Developers can publish new versions and maintain an on-chain version history.
- **Developer Ownership:** Only an agent's owner can update its information or publish new versions.
- **Dashboard:** View registry statistics and agent information.
- **Wallet Integration:** Connect using the Adena wallet on Gno Onyx Testnet.

## Technology Stack

### Blockchain
- Gno.land
- Gno smart contract language
- Gno Onyx Testnet

### Frontend
- React 19
- Vite
- JavaScript
- CSS
- Lucide React

### Blockchain Integration
- Adena Wallet
- Gno JavaScript Client
- Gno JSON-RPC

## Architecture

AgenTrail consists of three main components:

1. **React Frontend:** Provides the interface for agent registration, discovery, verification, endorsements, and version management.
2. **Adena Wallet:** Connects users to the Gno network and authorizes blockchain transactions.
3. **Gno Smart Contract:** Stores agent records and enforces ownership, verification, and endorsement rules.

## Smart Contract Capabilities

The Gno smart contract provides the following functionality:

| Function | Description |
|---|---|
| `RegisterAgent` | Registers a new AI agent. |
| `GetAgent` | Retrieves an agent by ID. |
| `GetAllAgents` | Retrieves all registered agents. |
| `AgentCount` | Returns the total number of agents. |
| `SearchAgents` | Searches agents by keyword. |
| `FilterAgentsByCategory` | Filters agents by category. |
| `GetVerifiedAgents` | Retrieves verified agents. |
| `UpdateAgent` | Updates an agent's information. |
| `SetVerifier` | Assigns an authorized verifier. |
| `VerifyAgent` | Verifies an agent with a note. |
| `RevokeVerification` | Revokes an agent's verification. |
| `EndorseAgent` | Allows users to endorse agents. |
| `GetEndorsementCount` | Returns an agent's endorsement count. |
| `PublishVersion` | Publishes a new agent version. |
| `GetVersionHistory` | Retrieves an agent's version history. |
| `GetDeveloperStats` | Retrieves developer statistics. |

## Access Control

| Action | Permission |
|---|---|
| Register an agent | Connected user |
| Browse and search agents | Public |
| Endorse another developer's agent | Connected user |
| Update an agent | Agent owner |
| Publish an agent version | Agent owner |
| Verify an agent | Authorized verifier |
| Revoke verification | Authorized verifier |
| Assign a verifier | Contract administrator |

The contract also prevents duplicate endorsements, self-endorsements, unauthorized verification actions, and duplicate version entries.

## Network and Deployment

- **Network:** Gno Onyx Testnet
- **Chain ID:** `onyx-1`
- **RPC:** `https://rpc.onyx.testnets.gno.land:443`
- **Realm:** `gno.land/r/g17feq6k8h4w82ad9h7gjle59uv7m9q9qemrf4gy/agentrail`

**Deployed Smart Contract:**

https://onyx.testnets.gno.land/r/g17feq6k8h4w82ad9h7gjle59uv7m9q9qemrf4gy/agentrail

## Getting Started

### Prerequisites

Install the following:

- Node.js (20.19+ or 22.12+ recommended)
- npm
- Git
- Adena browser wallet

### 1. Clone the Repository

```bash
git clone https://github.com/FaroukAhmad/agentrail.git
cd agentrail
```

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 3. Start the Development Server

```bash
npm run dev
```

Open the local address displayed in your terminal, usually:

```text
http://localhost:5173
```

### 4. Connect Your Wallet

1. Install the Adena wallet browser extension.
2. Open the AgenTrail application.
3. Connect your Adena wallet.
4. Switch Adena to Gno Onyx Testnet (`onyx-1`).
5. Approve the connection request.

You can now interact with the deployed AgenTrail smart contract.

## Building for Production

From the `frontend` directory, run:

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

## Smart Contract Testing

From the project root, run:

```bash
gno fmt ./...
gno test ./...
```

## Project Structure

```text
agentrail/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── gno.js
│   │   ├── index.css
│   │   ├── main.jsx
│   │   └── polyfills.js
│   ├── package.json
│   └── vite.config.js
│
├── registry.gno
├── registry_test.gno
├── gnomod.toml
├── README.md
└── .gitignore
```

## Repository

GitHub: https://github.com/FaroukAhmad/agentrail

## License

No license has been specified yet.
