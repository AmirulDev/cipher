import { Markdown } from "@novic-vault/cipher/ui/markdown";
import { toast } from "@novic-vault/cipher/ui/sonner";

const source = `# Rotate database credentials

Rotates the Postgres password for an environment and restarts every service that reads it. Use it when a credential leaks or the rotation schedule fails.

## Before you start

- [x] The agent has the **Rotate secrets** permission on the project
- [x] A maintenance window is open for \`production\`
- [ ] The on-call engineer knows the rotation is running

## Steps

1. Read the current connection string from \`DATABASE_URL\`.
2. Create the new password:
   - 32 characters, no ambiguous symbols
   - stored as a new version, so the old one stays available
     - roll back with [rollback.md](./references/rollback.md) if a service fails to connect
3. Restart services in the order of the table below.

| Service | Environment | Restart order | Health check |
| :-- | :-- | --: | :-: |
| payments-api | production | 1 | \`/healthz\` |
| billing-worker | production | 2 | \`/ready\` |
| dashboard-web | production | 3 | \`/\` |

> Rotation fails closed: if any health check fails, the agent stops and restores the previous version.

## Commands

\`\`\`ts
const secret = await client.secrets().update({
  secretName: "DATABASE_URL",
  environment: "prod",
  secretValue: connectionString(newPassword)
});
\`\`\`

\`\`\`bash
infisical secrets set DATABASE_URL="$NEW_URL" --env=prod
kubectl rollout restart deployment/payments-api
\`\`\`

---

See [the rotation reference](./references/rotation.md) and [Infisical secret rotation](https://infisical.com/docs/documentation/platform/secret-rotation/overview).
`;

export default function Example() {
  return (
    <Markdown
      resolveLink={(href) =>
        href.startsWith("./")
          ? { onSelect: () => toast(`Opened ${href.slice(2)} in the editor.`) }
          : undefined
      }
    >
      {source}
    </Markdown>
  );
}
