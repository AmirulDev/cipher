import { Badge } from "@novic-vault/cipher/ui/badge";
import { TilePicker, type TilePickerItem } from "@novic-vault/cipher/patterns/tile-picker";

const rotations: TilePickerItem[] = [
  {
    value: "aws-iam-user",
    title: "AWS IAM User Secret",
    description: "Rotate access keys for an IAM user",
    corner: "AWS",
    icon: "cloud"
  },
  {
    value: "aws-rds",
    title: "AWS RDS",
    description: "Rotate database user passwords",
    corner: "AWS",
    icon: "server"
  },
  {
    value: "azure-client-secret",
    title: "Azure Client Secret",
    description: "Rotate app registration secrets",
    corner: "Azure",
    icon: "key"
  },
  {
    value: "postgres",
    title: "PostgreSQL",
    corner: "Database",
    icon: "server"
  }
];

const stressed: TilePickerItem[] = [
  {
    value: "aws-iam-user-gov",
    title: "AWS IAM User Secret for the payments-ledger replication accounts in GovCloud",
    description:
      "Rotate access keys for every IAM user that replicates payments-ledger data across GovCloud regions",
    corner: "Amazon Web Services GovCloud (US-West)",
    icon: "cloud"
  },
  {
    value: "hsm-key",
    title: "Hardware Security Module Key",
    description: "Rotate keys held in a cloud HSM cluster",
    corner: "Thales Luna Cloud HSM",
    badge: <Badge tone="info">Enterprise</Badge>,
    icon: "key"
  },
  {
    value: "oci-vault",
    title: "Oracle Cloud Infrastructure Vault",
    description: "Rotate secrets in an OCI Vault compartment",
    corner: "Oracle Cloud Infrastructure",
    icon: "vault",
    disabledReason: "Your plan doesn't include this rotation."
  },
  {
    value: "ldap",
    title: "LDAP Password",
    corner: "Directory",
    icon: "users"
  },
  {
    value: "custom",
    title: "Custom rotation",
    description: "Rotate a credential through your own webhook",
    icon: "zap"
  }
];

const sets = [
  { caption: "one rotation", items: rotations.slice(0, 1), mediaSize: "md" as const },
  { caption: "a provider in each tile's corner", items: rotations, mediaSize: "md" as const },
  {
    caption: "long names and labels: the label truncates first",
    items: stressed,
    mediaSize: "md" as const
  },
  { caption: "large media", items: stressed, mediaSize: "lg" as const }
];

export default function Example() {
  return (
    <div className="flex w-full min-w-0 flex-col gap-8">
      {sets.map((set) => (
        <figure key={set.caption} className="m-0 flex w-full min-w-0 flex-col gap-3">
          <TilePicker
            items={set.items}
            mediaSize={set.mediaSize}
            searchable={false}
            onSelect={() => {}}
            noun="rotations"
          />
          <figcaption className="text-muted-foreground text-xs">{set.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}
