import { Markdown } from "@novic-vault/cipher/ui/markdown";

const source = `## legacy-billing-service-migrated-from-the-previous-region-and-renamed-twice

| Secret | Environment | Path | Last rotated | Rotated by | Status | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| STRIPE_WEBHOOK_SECRET_FOR_THE_LEGACY_BILLING_INTEGRATION | production | /billing/legacy/stripe/webhooks | 2026-11-26 14:02 UTC | rotation-agent@payments | Failed | Database rejected the new credentials |
| DATABASE_URL | staging | /billing | 2026-11-20 09:15 UTC | priya@example.com | Rotated | |

- Level one
  - Level two
    - Level three
      - Level four
        - Level five with a long item that has to wrap on a narrow screen instead of spilling past the edge

Callback: https://hooks.example.com/billing/legacy/v1/webhooks/stripe/events?account=acct_1NqLegacyBillingRegionMigration&signature=required

\`\`\`json
{"webhook":"https://hooks.example.com/billing/legacy/v1/webhooks/stripe/events?account=acct_1NqLegacyBillingRegionMigration","secret":"whsec_0123456789abcdefghijklmnopqrstuvwxyz0123456789abcdefghijklmnop"}
\`\`\`

A long inline name: \`STRIPE_WEBHOOK_SECRET_FOR_THE_LEGACY_BILLING_INTEGRATION_IN_THE_PREVIOUS_REGION\`.
`;

export default function Example() {
  return <Markdown>{source}</Markdown>;
}
