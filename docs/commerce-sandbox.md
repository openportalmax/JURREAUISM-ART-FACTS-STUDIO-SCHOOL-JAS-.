<!-- coderabbit-ai-generated:v1 -->

# Sprint 13: commerce sandbox

**Work package:** JAS-COMMERCE-WP001 · **Node:** JAS-CANONICAL-FRESH-BUILD · **Status:** ready for private sandbox review.

## Preview

Start `JAS_DEMO=1 npm start`, visit `/marketplace`, and choose **Open the private commerce workspace**. Open sample commerce, expand the synthetic edition, save a synthetic profile, and create an order. Choose a simulated success or decline, or cancel a pending order. Review the status in **Your sandbox orders**. The demo uses an in-memory database that resets on restart.

The public Marketplace shows no sandbox listings or prices. Its acquisition enquiry link continues to use the private BEEMAX intake from Sprint 12. No service dispatch, sale, rights transfer, shipping, enrolment, notification or payment is triggered.

## Review with separate operators

Use a disposable local database and synthetic material. Set `JAS_DATABASE` to the same path for provisioning, starting and restoring. Run `node src/access.js "Account name"` to provision each account. Keep the printed keys private. A local database operator grants only the required sandbox role:

```sh
node src/commerce-access.js grant "Catalogue maker" catalogue
node src/commerce-access.js grant "Independent reviewer" review
node src/commerce-access.js grant "Order operator" operations
JAS_COMMERCE_SANDBOX=1 npm start
```

Use `revoke` with the same arguments to remove a grant. The audit identifies the account affected by a grant and records its local provisioning origin. It does not infer the operator’s identity from the database.

1. As catalogue maker, save an artwork and archive entry in Studio and Archive. Create a private listing referencing an exact archive revision. Only originals and limited editions require an artwork archive link. Other product types may instead document creator and source. For an original, stock is one; a second original listing for the same artwork is rejected.
2. Propose integer prices in USD, EUR, or GBP minor units. Enter fixed synthetic tax and discount amounts per unit. Every edit creates a price revision. Use a separate reviewer to approve that revision for sandbox use or place it on hold. Review evidence is private, and sandbox approval does not alter archive rights.
3. As a customer, save a synthetic profile and create an order against an approved revision. Creating a pending order quotes terms but does not reserve stock. Capture rechecks approval, price and available units in one SQLite transaction.
4. As order operator, record a synthetic fulfillment reference or a full sandbox refund. A refund before fulfillment returns inventory. A refund after fulfillment does not mark the work as returned.
5. Check reconciliation by currency and product. Net is collected gross minus refunds and simulated fees, before tax remittance. Retained tax is shown separately. The sandbox keeps simulated fees on refunded orders. It does not calculate real tax, revenue allocations, or settlement.

## Local evidence and release gates

| Gate | Local evidence | Open requirement |
| --- | --- | --- |
| C1 | Private registry, categories, catalogue search and availability | Approved public asset packaging and MAX Marketplace contract |
| C2 | Exact private archive revision, explicit review evidence and holds | Authenticated rights, licences, and release decisions for real work |
| C3 | Immutable price revisions and independent sandbox approval | Approved valuations, tax and discount policy |
| C4 | Authenticated local profile and order history; isolated customer data | Hosted identity, verified contacts and customer data procedures |
| C5 | Successful and declined deterministic local payments, duplicate handling and ledger reconciliation | A selected provider, authorized sandbox credentials and provider reconciliation |
| C6 | Recorded fulfillment, cancellation and full simulated refunds | Carrier, return and notification integrations |
| C7 | Gross, tax, refunds, fees and net by currency and product | Production accounting, settlement and allocations |
| C8 | HTTP permission, audit, inventory and snapshot tests | Independent qualification, operational security and staging |

Orders and ledger operations are local. To verify recovery, use `node src/snapshot.js SOURCE.sqlite NEW_DESTINATION.sqlite`, then start the copy separately and compare the Order Operations report. The snapshot command does not overwrite an existing file. Live commerce and public release require separate authorization.