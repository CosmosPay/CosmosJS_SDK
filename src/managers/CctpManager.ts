import type { Client } from '@/client/Client';
import type { REST } from '@/rest/REST';
import { pathSegment } from '@/util/path';
import type {
  CctpQuoteData,
  CctpRoutesData,
  CctpSubmitResultData,
  CctpTransferData,
  CctpTransferStatusData,
  CreateCctpTransferOptions,
  QuoteCctpOptions,
  SubmitCctpTransferOptions,
} from '@/types/index';

/**
 * USDC from Stellar to EVM networks and Solana through the USDC bridge:
 * `client.cctp`.
 *
 * USDC is burned on Stellar and native USDC is minted on the destination, where
 * the bridge's relayer takes its fee out of the mint. Signing works like a swap:
 * the API builds one Soroban transaction, the holder signs it, and {@link submit}
 * relays it. The holder pays only the network fee in XLM. Nothing is stored: a
 * transfer is followed by its Stellar transaction hash ({@link status}). Mainnet
 * only: a `dev` key gets `available: false` from {@link routes}, and `400
 * network_unsupported` from {@link quote} and {@link create}.
 *
 * @example
 * const quote = await client.cctp.quote({ to: 'base', amount: '25' });
 * const transfer = await client.cctp.create({
 *   source: 'G...', to: 'base', recipient: '0x5aAe...', amount: '25', maxFee: quote.maxFee,
 * });
 * // ...the holder signs transfer.xdr...
 * await client.cctp.submit({ xdr: signedXdr, submitToken: transfer.submitToken });
 * const state = await client.cctp.status(transfer.txHash); // pending, attesting, forwarding, complete
 */
export class CctpManager {
  public readonly client: Client;
  private readonly route = '/cctp';

  constructor(client: Client) {
    this.client = client;
  }

  private get rest(): REST {
    return this.client.rest;
  }

  /** The networks USDC can be sent to from Stellar, with the contracts a transfer uses. */
  public routes(): Promise<CctpRoutesData> {
    return this.rest.get<CctpRoutesData>(`${this.route}/routes`);
  }

  /**
   * Price a transfer: the commission, what is burned, the bridge's fee ceiling
   * (`maxFee`) and what arrives at worst (`amountReceived`). Persists nothing.
   */
  public quote(options: QuoteCctpOptions): Promise<CctpQuoteData> {
    return this.rest.post<CctpQuoteData>(`${this.route}/quote`, { body: options });
  }

  /**
   * Build a transfer: the one unsigned Soroban transaction the holder signs, with
   * the `submitToken` to send it back with. Persists nothing. With `maxFee`, a
   * bridge fee that rose above it is `400 quote_expired`.
   */
  public create(options: CreateCctpTransferOptions): Promise<CctpTransferData> {
    return this.rest.post<CctpTransferData>(`${this.route}/transfers`, { body: options });
  }

  /**
   * Relay the signed transaction to Stellar mainnet. It must be the one
   * {@link create} built, signed, with its `submitToken`. Waits up to 30 seconds
   * for the ledger: `SUCCESS` (burned), `FAILED`, `PENDING` (follow
   * {@link status}) or `ERROR` (refused, with the result codes).
   */
  public submit(options: SubmitCctpTransferOptions): Promise<CctpSubmitResultData> {
    return this.rest.post<CctpSubmitResultData>(`${this.route}/transfers/submit`, { body: options });
  }

  /**
   * Where a transfer stands, by its Stellar transaction hash: `pending`,
   * `attesting`, `forwarding`, `complete` (with the destination transaction and
   * what arrived) or `failed`. A transaction that is not a USDC bridge transfer is
   * a 404.
   */
  public status(hash: string): Promise<CctpTransferStatusData> {
    return this.rest.get<CctpTransferStatusData>(`${this.route}/transfers/${pathSegment(hash)}`);
  }
}
