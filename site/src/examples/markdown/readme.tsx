import { Markdown } from "@novic-vault/cipher/ui/markdown";

const source = `# payments-api

Reads its database and Stripe keys from Infisical at boot. Run it locally with the CLI:

\`\`\`bash
infisical run --env=dev -- npm start
\`\`\`

See [the setup guide](https://infisical.com/docs/cli/overview) for a machine identity in CI.
`;

export default function Example() {
  return <Markdown>{source}</Markdown>;
}
