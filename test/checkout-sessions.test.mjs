// Checkout sessions (`client.checkoutSessions`). Offline: an injected `fetch`
// answers every call.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  Client,
  CheckoutSession,
  CheckoutSessionStatus,
  WebhookEventType,
} from '../dist/index.js';
import { mockFetch, signWebhook } from './helpers.mjs';

function makeClient(handler) {
  const fetch = mockFetch(handler);
  const client = new Client({ apiKey: 'prod_test', baseURL: 'http://gw', fetch });
  return { client, fetch };
}

const ID = '0b6f3c2e-8a41-4d7e-9c55-2f1e7a9d4b10';
const SELLER = 'GCALNQQBXAPZ2WIRSDDBMSTAKCUH5SG6U76YBFLQLIXJTF7FE5AX7AOO';

function fakeSession(overrides = {}) {
  return {
    id: ID,
    status: 'open',
    amount: '25.5',
    asset: 'USDC',
    assetIssuer: 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN',
    chain: 'stellar',
    destination: SELLER,
    description: 'Orden 1234',
    reference: 'order_1234',
    url: 'https://payments.cosmospay.lat/pi_1',
    methods: [{ method: 'crypto', url: 'https://payments.cosmospay.lat/pi_1', paymentIntentId: 'pi_1' }],
    successUrl: 'https://shop.example.com/paid',
    cancelUrl: null,
    completedMethod: null,
    completedAt: null,
    expiresAt: '2026-12-03T16:00:00.000Z',
    createdAt: '2026-12-03T15:00:00.000Z',
    updatedAt: '2026-12-03T15:00:00.000Z',
    ...overrides,
  };
}

test('create posts the terms, sends the idempotency key as a header, and materializes the session', async () => {
  const { client, fetch } = makeClient(() => fakeSession());

  const session = await client.checkoutSessions.create({
    destination: SELLER,
    amount: '25.50',
    assetCode: 'USDC',
    reference: 'order_1234',
    idempotencyKey: 'order_1234',
  });

  const call = fetch.calls[0];
  assert.equal(call.method, 'POST');
  assert.match(call.url, /\/v1\/checkout\/sessions$/);
  assert.deepEqual(call.body, {
    destination: SELLER,
    amount: '25.50',
    assetCode: 'USDC',
    reference: 'order_1234',
  });
  assert.equal(new Headers(call.headers).get('Idempotency-Key'), 'order_1234');
  assert.ok(session instanceof CheckoutSession);
  assert.equal(session.url, 'https://payments.cosmospay.lat/pi_1');
  assert.equal(session.paymentIntentId, 'pi_1');
  assert.equal(session.isCompleted, false);
  assert.ok(session.expiresAt instanceof Date);
  assert.deepEqual(session.toJSON(), fakeSession());
});

test('list reads a page; fetch and expire address one session', async () => {
  const { client, fetch } = makeClient((url) => {
    if (url.includes('/expire')) return fakeSession({ status: 'expired' });
    if (url.endsWith(`/sessions/${ID}`)) {
      return fakeSession({ status: 'completed', completedMethod: 'crypto', completedAt: '2026-12-03T15:10:00.000Z' });
    }
    return { data: [fakeSession()], total: 1, take: 5, skip: 0 };
  });

  const page = await client.checkoutSessions.list({ take: 5 });
  assert.equal(page.total, 1);
  assert.ok(page.items[0] instanceof CheckoutSession);
  assert.match(fetch.calls[0].url, /\/v1\/checkout\/sessions\?take=5/);

  const session = page.items[0];
  await session.fetch();
  assert.equal(session.status, CheckoutSessionStatus.Completed);
  assert.equal(session.isCompleted, true);
  assert.equal(session.completedAt.toISOString(), '2026-12-03T15:10:00.000Z');

  await session.expire();
  assert.equal(fetch.calls.at(-1).method, 'POST');
  assert.match(fetch.calls.at(-1).url, new RegExp(`/v1/checkout/sessions/${ID}/expire$`));
  assert.equal(session.status, 'expired');
});

test('the checkout events are typed', () => {
  assert.equal(WebhookEventType.CheckoutSessionCompleted, 'CHECKOUT_SESSION_COMPLETED');
  assert.equal(WebhookEventType.CheckoutSessionExpired, 'CHECKOUT_SESSION_EXPIRED');
});

test('a signed CHECKOUT_SESSION_COMPLETED reaches listeners under its name and its camel alias', () => {
  const { client } = makeClient(() => ({}));
  const seen = [];
  client.webhooks.on('CHECKOUT_SESSION_COMPLETED', (event) => seen.push(['type', event.data.reference]));
  client.webhooks.on('checkoutSessionCompleted', (event) => seen.push(['camel', event.data.status]));
  const raw = JSON.stringify({
    id: 'evt_1',
    type: 'CHECKOUT_SESSION_COMPLETED',
    createdAt: '2026-12-03T15:10:00.000Z',
    data: fakeSession({ status: 'completed' }),
  });

  client.webhooks.process(raw, signWebhook(raw, 'whsec_test').header, { secret: 'whsec_test' });

  assert.deepEqual(seen, [['type', 'order_1234'], ['camel', 'completed']]);
});
