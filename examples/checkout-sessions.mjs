// Checkout sessions — one purchase, every way to pay it, one webhook.
// Run with: node examples/checkout-sessions.mjs   (after `npm run build`)
import { Client, TestnetAssets, WebhookEventType } from '@cosmosapp/pay_sdk';

const client = new Client({ apiKey: process.env.COSMOS_PAY_API_KEY ?? 'dv_demo' });
const orderId = 'order_1234';

// ── Create (idempotent per order) ──────────────────────────────────────────────
const session = await client.checkoutSessions.create({
  destination: process.env.SELLER_WALLET ?? 'GCALNQQBXAPZ2WIRSDDBMSTAKCUH5SG6U76YBFLQLIXJTF7FE5AX7AOO',
  amount: '25.50',
  assetCode: TestnetAssets.USDC.code,
  assetIssuer: TestnetAssets.USDC.issuer,
  description: `Orden ${orderId}`,
  reference: orderId,                       // echoed in the session and its webhooks
  successUrl: 'https://shop.example.com/orders/1234/paid',
  idempotencyKey: `order-${orderId}`,        // asking again answers the same session
});
console.log('send the buyer to:', session.url, 'until', session.expiresAt.toISOString());

// ── Or build your own page from the methods ───────────────────────────────────
for (const method of session.methods) {
  console.log(`method ${method.method}: ${method.url}`);
}
if (session.paymentIntentId) {
  const intent = await client.paymentIntents.fetch(session.paymentIntentId);
  console.log('wallet link:', intent.uri, 'QR:', intent.qr.slice(0, 32), '...');
}

// ── Follow it ─────────────────────────────────────────────────────────────────
client.webhooks.on(WebhookEventType.CheckoutSessionCompleted, (event) => {
  // Check the session is the order's: reference, amount, destination.
  console.log('paid:', event.data.reference, event.data.amount, event.data.completedMethod);
});
await session.fetch();
console.log('status:', session.status);

// ── The order was cancelled: nobody can pay it any more ───────────────────────
// await session.expire();
