# USDC bridge (Stellar to EVM networks and Solana)

`client.cctp` sends **USDC** from Stellar to Ethereum, Arbitrum, Avalanche,
Base, Monad, Optimism, Polygon or Solana through the USDC bridge. The USDC is
burned on Stellar and native USDC is minted on the destination. An EVM network
takes an EVM recipient (0x + 40 hex). Solana takes a wallet address, and its USDC
token account receives the transfer.

- **Mainnet only.** A `dev` (testnet) key gets `available: false` and no routes
  from `routes()`, and `400 network_unsupported` from `quote()` and `create()`.
- **Fees:**
  - The plan's commission comes out of `amount` (`feeBps`, `feeAmount`).
  - The bridge takes its fee out of the mint on the destination. It is at most
    `maxFee`, so `amountReceived` is what arrives at worst.
  - The holder pays only the Stellar network fee, in XLM (`networkFee`).
  - When a Solana recipient's USDC token account does not exist yet, the relayer
    opens it and `maxFee` includes that (`recipientSetup`).
- **Dust:** the bridge carries 6 decimals and the asset has 7. A 7th decimal of
  `amount` is `dust` that stays in the account.
- **Nothing is stored.** `create()` builds the transaction and answers a
  `submitToken`. `submit()` relays the signed transaction. `status()` follows the
  transfer by its Stellar transaction hash.

Signing works like a swap:
1. The API builds one Soroban transaction.
2. The account that holds the USDC signs it.
3. `submit` relays it.

The API never holds a key.

```ts
import { CctpSubmitStatus, CctpTransferState } from '@cosmosapp/pay_sdk';

const { available, routes } = await client.cctp.routes();
// routes: [{ chain: 'eth', name: 'Ethereum', domain: 0, token: '0xA0b8...', recipient: 'evm' }, ...]

const quote = await client.cctp.quote({ to: 'base', amount: '25' }); // persists nothing
// { feeAmount, amountBurned, dust, maxFee, amountReceived, timeEstimateSeconds, minAmount, maxAmount, ... }

const transfer = await client.cctp.create({
  source: 'G...',          // holds the USDC, signs, pays the XLM network fee
  to: 'base',              // a route's `chain`
  recipient: '0x5aAe...',  // EVM address, or a Solana wallet address on `solana`
  amount: '25',
  maxFee: quote.maxFee,    // optional: refuse (400 quote_expired) if the bridge fee rose
});
// transfer.xdr: the unsigned transaction. transfer.txHash: its hash.

// Sign transfer.xdr with the holder's wallet, then:
const result = await client.cctp.submit({ xdr: signedXdr, submitToken: transfer.submitToken });
// { hash, status: 'SUCCESS' | 'FAILED' | 'PENDING' | 'ERROR', ledger, error }

const state = await client.cctp.status(transfer.txHash);
// state.status: pending -> attesting -> forwarding -> complete (or failed)
// once complete: amountReceived, fee, destinationTxHash
```

What `submit` answers:
- `SUCCESS`: the USDC is burned.
- `FAILED`: the transaction applied and failed. The network fee was charged and no USDC moved.
- `PENDING`: the transaction was not on a ledger within 30 seconds. Keep reading `status()`.
- `ERROR`: the network refused it. `error` holds the result codes. Fix the cause and build the transfer again.

`status()` of a transaction that is not a USDC bridge transfer is a 404.

## Chained routes

A transfer can continue a Stellar swap into USDC that already paid the plan
commission. Price it as a later leg, then name the earlier leg when you create
the transfer, and the transfer charges no commission:

```ts
const quote = await client.cctp.quote({ to: 'arb', amount: '25', routeLeg: true });
const transfer = await client.cctp.create({
  source: 'G...', to: 'arb', recipient: '0x5aAe...', amount: '25',
  routeAfter: { kind: 'swap', id: swap.id }, // with the shared public key, add recordToken: swap.publicToken
});
```

The server checks the earlier leg:
- it finished within the last 30 minutes;
- it credited `source`;
- it was for at least `amount`.

Each leg is continued once. Anything else is `409 route_leg_refused`, never
charged instead. `client.usdt0.create` and `client.crossChainSwaps.create` take
`routeAfter` the same way, and their quotes take `routeLeg`.
