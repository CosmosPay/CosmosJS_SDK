# Changelog

All notable changes to @cosmosapp/pay_sdk are documented here.
Generated from [Conventional Commits](https://www.conventionalcommits.org) by [git-cliff](https://git-cliff.org).
## [2.7.0] - 2026-12-16

### Features
- Client.cctp for the USDC bridge, and route legs (ad0ef30)

## [2.6.1] - 2026-12-15

### Bug Fixes
- Type every cross-chain network and clean the public prose (525523f)

### Miscellaneous
- Sync the server spec and list the routes not wrapped yet (457a989)

### Dependencies
- Bump @types/node from 26.6.6 to 26.6.11 (#41) (c21f480)

## [2.6.0] - 2026-12-03

### Features
- CheckoutSessions manager (#42) (d70ae92)

## [2.5.0] - 2026-11-25

### Features
- Arc as a payment and customer wallet chain (7f09be6)

### Miscellaneous
- Sync with the community server's dev spec (Arc) (f3db022)
- List the server's new payer and merchant routes the SDK does not wrap (9e88e51)

### Documentation
- Cross-chain swaps reach more than 30 networks, not three (b3a870e)

## [2.4.0] - 2026-11-08

### Features
- Every Stellar, EVM and Solana wallet behind one shape, and Monad submit by txHash (a61f570)
- Stellar Wallets Kit v2 (static class, fetchAddress), Freighter listed as Varial (41b5e9b)
- ParseEip681 turns an EVM deposit link into the wallet's transaction (e1043c3)
- Hana, Klever, OneKey, Bitget, Cactus Link, D'CENT and Scopuly without the kit (d32d876)

### Bug Fixes
- EVM amounts are bounded to uint256 (d03c441)
- An adapter that never answers its availability probe counts as absent (1b64f04)
- The server's current spec, protected payment events, unwrapped routes listed (f8c1287)

### Miscellaneous
- Bump the minor-and-patch group across 1 directory with 3 updates (f8f9107)

### Documentation
- Brand banner and no emojis (#36) (a7622af)

## [2.3.2] - 2026-11-02

### Bug Fixes
- Call the wallet "Cosmos Pay Wallet" where users see it (9f9f678)

## [2.3.1] - 2026-11-02

### Bug Fixes
- Know the SWAP_EXPIRED, LIQUIDITY_EXPIRED and ZK_PAYMENT_SUCCEEDED events (ec1d68f)

## [2.3.0] - 2026-11-02

### Features
- Wrap private payments, USDT0, customer wallets and the activity series (349fd34)

### Bug Fixes
- Keep the payment stats a customer list carries (1c719c6)
- Path ids are one encoded segment; sync the spec with server v1.8.6 (af03889)

### Documentation
- Document private payments, USDT0, customer wallets and the series (a2208c7)

## [2.2.1] - 2026-11-01

### Bug Fixes
- Describe payment links on all three chains (c6430ba)

## [2.2.0] - 2026-11-01

### Features
- Create and list payment links on Solana and Monad (70b27d1)

### Miscellaneous
- Bump @types/node (a9600b5)

### Documentation
- Describe the SDK as the Cosmos Pay payments SDK in npm metadata (bf06bdd)

### Dependencies
- Bump tsup to 9 and build on Node 22 in CI (216e5ca)

## [2.1.0] - 2026-10-07

### Features
- Add AliasManager and AssetManager for handling aliases and asset registry (74e88b1)

### Bug Fixes
- Sync the server spec and list GET /v1/sep30/shares as unsupported (1319d09)

### Miscellaneous
- Sync the server spec and list SEP-30 share routes as unsupported (1b9f5aa)
- Bump @types/node in the minor-and-patch group (e67fafa)

### Documentation
- Add working agreement and command reference to CLAUDE.md (e391932)

### Dependencies
- Bump @types/node to 26.6.3 and patch brace-expansion (bc02ca2)

## [2.0.0] - 2026-09-16

### Features
- Follow the payments API security contract changes (0e9ba8b)
- Update PollarManager documentation to clarify session handling and user registration requirements (d80aa11)
- Add dossierVersion and reviewedVersion to Receiver class and update approval logic (14689d1)

### Miscellaneous
- Bump @types/node in the minor-and-patch group across 1 directory (#7) (9a22af8)
- Bump @types/node in the minor-and-patch group (#9) (6a0dfe6)
- Relicense the SDK to Apache-2.0 (9653c3b)
- Bump @types/node in the minor-and-patch group (65f6819)

## [1.2.1] - 2026-08-19

### Bug Fixes
- Make payment examples network-safe (#8) (81f37b0)

## [1.2.0] - 2026-07-11

### Features
- Implement SwapManager and Swap structure, add swap functionality to Client, and enhance testing (12d3bbd)
- Derive the release bump from Conventional Commits (auto-versioning) (d43ccb7)

### Bug Fixes
- Sync src/util/Constants.ts version on release so tests pass (632c967)

### CI/CD
- Add Dependabot, unify changelog on git-cliff, modernize workflows (dae7b63)
- Fully automatic release on every push to main (skip when nothing to release) (8304ed7)

### Dependencies
- Update dependencies and fix the esbuild advisory (d3215c1)

## [1.0.1] - 2026-06-25


