import type { Client } from '@/client/Client';
import type {
  CheckoutMethodData,
  CheckoutSessionData,
  CheckoutSessionStatus,
} from '@/types/index';
import { Base } from '@/structures/Base';

/**
 * One purchase paid to your wallet, offered to the buyer in every way you can
 * be paid. Send the buyer to {@link url}, or build your own page from
 * {@link methods}; `CHECKOUT_SESSION_COMPLETED` tells you it was paid.
 */
export class CheckoutSession extends Base<CheckoutSessionData> {
  public status!: CheckoutSessionStatus;
  public amount!: string;
  public asset!: string | null;
  public assetIssuer!: string | null;
  public chain!: string;
  public destination!: string;
  public description!: string | null;
  public reference!: string | null;
  /** Where to send the buyer: the page of the first method. */
  public url!: string | null;
  public methods!: CheckoutMethodData[];
  public successUrl!: string | null;
  public cancelUrl!: string | null;
  public completedMethod!: string | null;
  public completedAt!: Date | null;
  public expiresAt!: Date;
  public createdAt!: Date;
  public updatedAt!: Date;

  constructor(client: Client, data: CheckoutSessionData) {
    super(client, data);
  }

  protected override _patch(data: CheckoutSessionData): this {
    super._patch(data);
    this.status = data.status;
    this.amount = data.amount;
    this.asset = data.asset;
    this.assetIssuer = data.assetIssuer;
    this.chain = data.chain;
    this.destination = data.destination;
    this.description = data.description;
    this.reference = data.reference;
    this.url = data.url;
    this.methods = data.methods.map((method) => ({ ...method }));
    this.successUrl = data.successUrl;
    this.cancelUrl = data.cancelUrl;
    this.completedMethod = data.completedMethod;
    this.completedAt = data.completedAt ? new Date(data.completedAt) : null;
    this.expiresAt = new Date(data.expiresAt);
    this.createdAt = new Date(data.createdAt);
    this.updatedAt = new Date(data.updatedAt);
    return this;
  }

  /** True once paid, whichever way. */
  public get isCompleted(): boolean {
    return this.status === 'completed';
  }

  /** The id of the payment intent behind the `crypto` method, if it has one. */
  public get paymentIntentId(): string | null {
    return this.methods.find((method) => method.method === 'crypto')?.paymentIntentId ?? null;
  }

  /** Re-read this session (completed first if its payment landed). Mutates and returns this. */
  public async fetch(): Promise<this> {
    const fresh = await this.client.checkoutSessions.fetch(this.id);
    return this._patch(fresh.toJSON());
  }

  /** End it before its time: its payment intent is cancelled so it can no longer be paid. Mutates and returns this. */
  public async expire(): Promise<this> {
    const fresh = await this.client.checkoutSessions.expire(this.id);
    return this._patch(fresh.toJSON());
  }

  public toJSON(): CheckoutSessionData {
    return {
      id: this.id,
      status: this.status,
      amount: this.amount,
      asset: this.asset,
      assetIssuer: this.assetIssuer,
      chain: this.chain,
      destination: this.destination,
      description: this.description,
      reference: this.reference,
      url: this.url,
      methods: this.methods.map((method) => ({ ...method })),
      successUrl: this.successUrl,
      cancelUrl: this.cancelUrl,
      completedMethod: this.completedMethod,
      completedAt: this.completedAt?.toISOString() ?? null,
      expiresAt: this.expiresAt.toISOString(),
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString(),
    };
  }
}
