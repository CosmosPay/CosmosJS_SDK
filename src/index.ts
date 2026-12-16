/**
 * @cosmosapp/pay_sdk: object-oriented SDK for the Cosmos Pay Payments API.
 *
 * @example
 * import { Client } from '@cosmosapp/pay_sdk';
 * // The gateway URL is pre-configured: you only bring your API key.
 * const client = new Client({ apiKey: process.env.COSMOS_PAY_API_KEY });
 */

// Client
export { Client } from '@/client/Client';
export type { ClientOptions, ClientEvents } from '@/client/Client';

// REST layer
export { REST } from '@/rest/REST';
export type { RESTOptions, RequestOptions, FetchLike } from '@/rest/REST';

// Errors
export {
  CosmosPayAPIError,
  CosmosPayRequestError,
} from '@/errors/CosmosPayError';

// Managers
export { BaseManager } from '@/managers/BaseManager';
export { PaymentIntentManager } from '@/managers/PaymentIntentManager';
export type {
  PaymentIntentPage,
  ValidationOutcome,
} from '@/managers/PaymentIntentManager';
export { WebhookManager } from '@/managers/WebhookManager';
export type {
  WebhookDeliveryPage,
  WebhookProcessOptions,
  WebhookHandlerOptions,
  WebhookListenerEvents,
} from '@/managers/WebhookManager';
export { ProductManager } from '@/managers/ProductManager';
export { CheckoutSessionManager } from '@/managers/CheckoutSessionManager';
export type { CheckoutSessionPage } from '@/managers/CheckoutSessionManager';
export { SwapManager } from '@/managers/SwapManager';
export type {
  SwapPage,
  SwapSubmitOutcome,
  ChainSwapSubmitOutcome,
} from '@/managers/SwapManager';
export { CrossChainSwapManager } from '@/managers/CrossChainSwapManager';
export type { CrossChainSwapPage } from '@/managers/CrossChainSwapManager';
export { Usdt0Manager } from '@/managers/Usdt0Manager';
export type { Usdt0TransferPage, Usdt0SubmitOutcome } from '@/managers/Usdt0Manager';
export { CctpManager } from '@/managers/CctpManager';
export { PrivatePaymentManager } from '@/managers/PrivatePaymentManager';
export type { PrivatePaymentPage } from '@/managers/PrivatePaymentManager';
export { PluginManager } from '@/managers/PluginManager';
export { DefindexManager } from '@/managers/DefindexManager';
export { PublicKeyManager } from '@/managers/PublicKeyManager';
export { LiquidityManager } from '@/managers/LiquidityManager';
export { OnrampManager } from '@/managers/OnrampManager';
export type { PayinPage } from '@/managers/OnrampManager';
export { OfframpManager } from '@/managers/OfframpManager';
export type { PayoutPage } from '@/managers/OfframpManager';
export { ActivityManager } from '@/managers/ActivityManager';
export { KycManager } from '@/managers/KycManager';
export type { ReceiverPage, ReceiverWalletPage, BankAccountPage } from '@/managers/KycManager';
export type { ActivityPage } from '@/managers/ActivityManager';
export type {
  LiquidityOperationPage,
  LiquidityPoolPage,
  LiquiditySubmitOutcome,
} from '@/managers/LiquidityManager';
export { CustomerManager } from '@/managers/CustomerManager';
export { AnalyticsManager } from '@/managers/AnalyticsManager';
export { HealthManager } from '@/managers/HealthManager';
export { AliasManager } from '@/managers/AliasManager';
export { AssetManager } from '@/managers/AssetManager';

// Structures
export { Base } from '@/structures/Base';
export { PaymentIntent } from '@/structures/PaymentIntent';
export { WebhookEndpoint } from '@/structures/WebhookEndpoint';
export { WebhookDelivery } from '@/structures/WebhookDelivery';
export { Product } from '@/structures/Product';
export { CheckoutSession } from '@/structures/CheckoutSession';
export { Swap } from '@/structures/Swap';
export { ChainSwap } from '@/structures/ChainSwap';
export { CrossChainSwap } from '@/structures/CrossChainSwap';
export { Usdt0Transfer } from '@/structures/Usdt0Transfer';
export { PrivatePayment } from '@/structures/PrivatePayment';
export { LiquidityOperation } from '@/structures/LiquidityOperation';
export { Receiver } from '@/structures/Receiver';
export { Customer } from '@/structures/Customer';

// Webhook signature verification
export {
  Webhooks,
  WebhookSignatureError,
} from '@/util/Webhooks';
export type { VerifyWebhookOptions } from '@/util/Webhooks';

// Shared / internal configuration (gateway URL, version, secrets), maintained
// by Cosmos Pay so users only bring their apiKey.
export { shared, resolveShared } from '@/util/shared';
export type { SharedConfig } from '@/util/shared';

// Constants
export {
  version,
  Events,
  DEFAULT_BASE_URL,
  DEFAULT_VERSION,
  DEFAULT_TIMEOUT,
  DEFAULT_RETRIES,
  SIGNATURE_HEADER,
} from '@/util/Constants';
export type { ClientEvent } from '@/util/Constants';

// Typed catalogs, assets (with verified issuers), wallets and address helpers
export {
  Assets,
  TestnetAssets,
  defineAsset,
  resolveAsset,
  isNativeAsset,
  Wallets,
  AddressBook,
  addresses,
  resolveAddress,
  isStellarAddress,
  isMuxedAddress,
  isContractAddress,
  isAddress,
  assertAddress,
  resolveIntentBody,
} from '@/common/index';
export type {
  AssetDefinition,
  AssetRef,
  ResolvedAsset,
  WalletId,
  AddressRef,
  ResolvableIntentInput,
} from '@/common/index';

// Enums + all API types
export {
  PaymentIntentStatus,
  PaymentIntentKind,
  WebhookEventType,
  WebhookDeliveryStatus,
  ProductKind,
  SwapStatus,
  CrossChainSwapStatus,
  Usdt0TransferStatus,
  CctpSubmitStatus,
  CctpTransferState,
  PrivatePaymentStatus,
  CheckoutSessionStatus,
} from '@/types/index';
export type * from '@/types/index';
