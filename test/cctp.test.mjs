// USDC from Stellar through the USDC bridge (`client.cctp`). Offline: an
// injected `fetch` answers every call.
//
// Nothing is persisted: create builds the transaction, submit relays the signed
// one with its submitToken, and status follows it by its Stellar hash.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { CctpSubmitStatus, CctpTransferState, Client } from '../dist/index.js';
import { mockFetch } from './helpers.mjs';

function makeClient(handler) {
  const fetch = mockFetch(handler);
  const client = new Client({ apiKey: 'prod_test', baseURL: 'http://gw', fetch });
  return { client, fetch };
}

const HOLDER = 'GA7QYNF7SOWQ3GLR2BGMZEHXAVIRZA4KVWLTJJFC7MGXUA74P7UJVSGZ';
const EVM = '0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed';
const HASH = 'a'.repeat(64);

function fakeQuote(overrides = {}) {
  return {
    to: 'base',
    domain: 6,
    amount: '25',
    feeBps: 50,
    feeAmount: '0.125',
    amountBurned: '24.875',
    dust: '0',
    maxFee: '0.0125',
    amountReceived: '24.8625',
    finality: 'fast',
    minFinalityThreshold: 1000,
    recipientSetup: false,
    timeEstimateSeconds: 20,
    minAmount: '1',
    maxAmount: '10000',
    ...overrides,
  };
}

test('the client wires client.cctp', () => {
  const { client } = makeClient(() => ({}));
  assert.ok(client.cctp);
});

test('routes GETs /cctp/routes and returns it as is', async () => {
  const routes = {
    network: 'public',
    available: true,
    token: { code: 'USDC', issuer: 'GA5ZSEJY', contract: 'CCW67TSZ' },
    domain: 27,
    router: 'CROUTER',
    tokenMessengerMinter: 'CMINTER',
    routes: [{ chain: 'eth', name: 'Ethereum', domain: 0, token: '0xA0b8', recipient: 'evm' }],
  };
  const { client, fetch } = makeClient(() => routes);

  const result = await client.cctp.routes();

  assert.equal(fetch.calls[0].method, 'GET');
  assert.match(fetch.calls[0].url, /\/v1\/cctp\/routes$/);
  assert.deepEqual(result, routes);
});

test('quote POSTs the options to /cctp/quote', async () => {
  const { client, fetch } = makeClient(() => fakeQuote());

  const quote = await client.cctp.quote({ to: 'base', amount: '25', source: HOLDER, routeLeg: true });

  const call = fetch.calls[0];
  assert.equal(call.method, 'POST');
  assert.match(call.url, /\/v1\/cctp\/quote$/);
  assert.deepEqual(call.body, { to: 'base', amount: '25', source: HOLDER, routeLeg: true });
  assert.equal(quote.amountReceived, '24.8625');
});

test('create POSTs to /cctp/transfers with maxFee and routeAfter, and returns the transaction to sign', async () => {
  const built = {
    ...fakeQuote(),
    source: HOLDER,
    recipient: EVM,
    mintRecipient: '00'.repeat(12) + EVM.slice(2).toLowerCase(),
    hookData: 'cafe',
    feeWallet: 'GFEE',
    networkFee: '0.4',
    xdr: 'AAAA',
    txHash: HASH,
    submitToken: 'tok_1',
    expirationLedger: 123456,
    expiresAt: '2026-12-16T12:05:00.000Z',
  };
  const { client, fetch } = makeClient(() => ({ status: 201, body: built }));

  const transfer = await client.cctp.create({
    source: HOLDER,
    to: 'base',
    recipient: EVM,
    amount: '25',
    maxFee: '0.0125',
    routeAfter: { kind: 'swap', id: 'swap_1' },
  });

  const call = fetch.calls[0];
  assert.equal(call.method, 'POST');
  assert.match(call.url, /\/v1\/cctp\/transfers$/);
  assert.deepEqual(call.body, {
    source: HOLDER,
    to: 'base',
    recipient: EVM,
    amount: '25',
    maxFee: '0.0125',
    routeAfter: { kind: 'swap', id: 'swap_1' },
  });
  assert.equal(transfer.txHash, HASH);
  assert.equal(transfer.submitToken, 'tok_1');
});

test('submit POSTs the signed XDR with its submitToken', async () => {
  const { client, fetch } = makeClient(() => ({ hash: HASH, status: 'SUCCESS', ledger: 99, error: null }));

  const result = await client.cctp.submit({ xdr: 'SIGNED', submitToken: 'tok_1' });

  const call = fetch.calls[0];
  assert.equal(call.method, 'POST');
  assert.match(call.url, /\/v1\/cctp\/transfers\/submit$/);
  assert.deepEqual(call.body, { xdr: 'SIGNED', submitToken: 'tok_1' });
  assert.equal(result.status, CctpSubmitStatus.Success);
});

test('status GETs /cctp/transfers/{hash}, the hash escaped as one path segment', async () => {
  const state = {
    hash: HASH,
    error: null,
    status: 'complete',
    to: 'base',
    domain: 6,
    amountBurned: '24.875',
    fee: '0.01',
    amountReceived: '24.865',
    forwardTxHash: '0xforward',
    destinationTxHash: '0xmint',
    delayReason: null,
  };
  const { client, fetch } = makeClient(() => state);

  const result = await client.cctp.status(HASH);
  assert.equal(fetch.calls[0].method, 'GET');
  assert.match(fetch.calls[0].url, new RegExp(`/v1/cctp/transfers/${HASH}$`));
  assert.equal(result.status, CctpTransferState.Complete);

  await client.cctp.status('../routes');
  assert.match(fetch.calls[1].url, /\/v1\/cctp\/transfers\/\.\.%2Froutes$/);
});

test('an API refusal surfaces as an error', async () => {
  const { client } = makeClient(() => ({
    status: 400,
    body: { statusCode: 400, error: 'Bad Request', code: 'network_unsupported', message: 'Mainnet only.' },
  }));

  await assert.rejects(client.cctp.quote({ to: 'eth', amount: '5' }), (err) => {
    assert.equal(err.status ?? err.statusCode, 400);
    return true;
  });
});
