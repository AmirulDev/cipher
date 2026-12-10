import { TilePicker, type TilePickerItem } from "@novic-vault/cipher/patterns/tile-picker";

const apps: TilePickerItem[] = [
  {
    value: "aws",
    title: "AWS",
    description: "Sync to Secrets Manager and SSM",
    category: "AWS",
    icon: "cloud",
    popular: true
  },
  {
    value: "azure-key-vault",
    title: "Azure Key Vault",
    description: "Sync secrets and certificates",
    category: "Azure",
    icon: "vault",
    popular: true
  },
  {
    value: "github",
    title: "GitHub",
    description: "Sync secrets to repos and orgs",
    category: "Version control",
    icon: "git"
  },
  {
    value: "postgres",
    title: "PostgreSQL",
    description: "Rotate database user credentials",
    category: "Database",
    icon: "server"
  },
  {
    value: "azure-adcs",
    title: "Azure ADCS (Web Enrollment) for the payments-ledger certificate authority",
    description:
      "Issue certificates through Web Enrollment for every payments-ledger replication host in Europe and Asia Pacific",
    category: "Certificates",
    icon: "cert"
  },
  {
    value: "1password",
    title: "1Password",
    category: "Password manager",
    icon: "key"
  }
];

const sets = [
  { caption: "one app", items: apps.slice(2, 3) },
  { caption: "popular first, descriptions under each name", items: apps.slice(0, 4) },
  { caption: "long name and description, and a category in place of a description", items: apps }
];

export default function Example() {
  return (
    <div className="flex w-full min-w-0 flex-col gap-8">
      {sets.map((set) => (
        <figure key={set.caption} className="m-0 flex w-full min-w-0 flex-col gap-3">
          <TilePicker
            items={set.items}
            mediaSize="lg"
            searchable={set.items.length > 4}
            onSelect={() => {}}
            searchLabel="Search apps"
            noun="apps"
          />
          <figcaption className="text-muted-foreground text-xs">{set.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}
