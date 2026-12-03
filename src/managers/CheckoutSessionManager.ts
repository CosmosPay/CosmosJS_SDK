import { pathSegment } from '@/util/path';
import { CheckoutSession } from '@/structures/CheckoutSession';
import type {
  CheckoutSessionData,
  CheckoutSessionListData,
  CreateCheckoutSessionOptions,
  ListCheckoutSessionsOptions,
} from '@/types/index';
import { BaseManager } from '@/managers/BaseManager';

/** A page of checkout sessions plus its pagination metadata. */
export interface CheckoutSessionPage {
  items: CheckoutSession[];
  total: number;
  take: number;
  skip: number;
}

/**
 * Checkout sessions: `client.checkoutSessions`.
 *
 * One purchase paid to your wallet, offered to the buyer in every way you can
 * be paid, and reported with one webhook (`CHECKOUT_SESSION_COMPLETED`, or
 * `CHECKOUT_SESSION_EXPIRED`), however the buyer paid. Today the method is
 * `crypto`: the session's payment intent, paid from any wallet or from
 * another network. New methods appear in `methods` with no change here.
 *
 * @example
 * const session = await client.checkoutSessions.create({
 *   destination: 'G...', amount: '25.50', assetCode: 'USDC', assetIssuer: 'GA5Z...',
 *   reference: order.id, successUrl: 'https://shop.example.com/paid',
 *   idempotencyKey: order.id,
 * });
 * redirect(session.url); // or build your own page from session.methods
 */
export class CheckoutSessionManager extends BaseManager<CheckoutSession> {
  private readonly route = '/checkout/sessions';

  /** Create a session and its payment intent. */
  public async create(options: CreateCheckoutSessionOptions): Promise<CheckoutSession> {
    const { idempotencyKey, ...body } = options;
    const data = await this.rest.post<CheckoutSessionData>(this.route, {
      body,
      ...(idempotencyKey ? { headers: { 'Idempotency-Key': idempotencyKey } } : {}),
    });
    return this._add(new CheckoutSession(this.client, data));
  }

  /** Your sessions on the key's network, newest first. */
  public async list(options: ListCheckoutSessionsOptions = {}): Promise<CheckoutSessionPage> {
    const data = await this.rest.get<CheckoutSessionListData>(this.route, {
      query: { take: options.take, skip: options.skip },
    });
    return {
      items: data.data.map((d) => this._add(new CheckoutSession(this.client, d))),
      total: data.total,
      take: data.take,
      skip: data.skip,
    };
  }

  /** One session, completed first if its payment landed. */
  public async fetch(id: string): Promise<CheckoutSession> {
    const data = await this.rest.get<CheckoutSessionData>(`${this.route}/${pathSegment(id)}`);
    return this._add(new CheckoutSession(this.client, data));
  }

  /**
   * End an open session before its time (the order was cancelled): its payment
   * intent is cancelled first, so it can no longer be paid. A session already
   * paid answers `completed`.
   */
  public async expire(id: string): Promise<CheckoutSession> {
    const data = await this.rest.post<CheckoutSessionData>(
      `${this.route}/${pathSegment(id)}/expire`,
    );
    return this._add(new CheckoutSession(this.client, data));
  }
}
