# AgenTrail

**Discover. Verify. Trust AI Agents.**

AgenTrail is a decentralized AI agent registry built on Gno.land. It allows developers to register AI agents, publish updates, and build trust through community endorsements and verification.

## Project Overview

AgenTrail provides a transparent registry where users can discover AI agents and inspect their details, developers, verification status, endorsements, and version history.

The platform uses Gno smart contracts to manage registry data and enforce access permissions.

AgenTrail is a registry and discovery platform. It does not itself execute or host the AI agents listed.

## Key Features

- **Agent Registration:** Developers can register AI agents on-chain.
- **Agent Discovery:** Browse and search registered agents.
- **Search and Filtering:** Search by name, description, and capabilities; filter by category and verification status.
- **Agent Verification:** Authorized verifiers can verify agents and provide verification notes.
- **Verification Revocation:** Authorized verifiers can revoke verification with a reason.
- **Community Endorsements:** Users can endorse agents, with duplicate and self-endorsements prevented.
- **Version Management:** Developers can publish new versions and maintain an on-chain version history.
- **Developer Ownership:** Agent owners control updates and version publishing.
- **Dashboard:** View registry statistics and agent information.
- **Wallet Integration:** Connect using the Adena wallet on Gno Onyx Testnet.

## Technology Stack

### Blockchain
- Gno.land
- Gno smart contract language
- Gno Onyx Testnet

### Frontend
- React
- Vite
- JavaScript
- CSS
- Lucide React

### Blockchain Integration
- Adena Wallet
- Gno JavaScript Client
- Gno JSON-RPC

## Architecture

The application consists of three main components:

1. **React Frontend:** Provides the user interface for registration, discovery, verification, endorsements, and version management.
2. **Adena Wallet:** Connects users and authorizes blockchain transactions.
3. **Gno Smart Contract:** Stores agent records and enforces ownership, verification, and endorsement rules.

## Testing

Run `gno fmt ./...` and `gno test ./...` from the project root.

## License

No license has been specified yet.
## Deployment

- Network: Gno Onyx Testnet
- Chain ID: `onyx-1`
- Realm: `gno.land/r/g17feq6k8h4w82ad9h7gjle59uv7m9q9qemrf4gy/agentrail`

Live Realm: https://onyx.testnets.gno.land/r/g17feq6k8h4w82ad9h7gjle59uv7m9q9qemrf4gy/agentrail

## Project Structure

- `registry.gno` — Gno smart contract
- `registry_test.gno` — Smart contract tests
- `gnomod.toml` — Gno module configuration
- `frontend/` — React application
- `README.md` — Project documentation
- `.gitignore` — Git exclusions
