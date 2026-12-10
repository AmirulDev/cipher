import { Button } from "@novic-vault/cipher/ui/button";
import { DropdownMenuItem } from "@novic-vault/cipher/ui/dropdown-menu";
import { PageHeader } from "@novic-vault/cipher/ui/page-header";
import { toast } from "@novic-vault/cipher/ui/sonner";

const environments = [
  "Development",
  "Staging",
  "Production",
  "Production EU (Frankfurt, read replica)"
];

export default function Example() {
  return (
    <div className="flex w-full min-w-0 flex-col items-stretch">
      <PageHeader
        breadcrumb={[{ label: "Secrets", href: "#page-header" }]}
        title="payments-settlement-reconciliation-backend-worker-eu-west"
        moreActions={[
          {
            label: "Access",
            icon: "user",
            menu: environments.map((environment) => (
              <DropdownMenuItem
                key={environment}
                onSelect={() => toast(`Managing access in ${environment}.`)}
              >
                {environment}
              </DropdownMenuItem>
            ))
          },
          { label: "Export", icon: "download", onSelect: () => toast("Exported.") }
        ]}
        actions={
          <Button variant="accent" icon="plus">
            Add secret
          </Button>
        }
      />
    </div>
  );
}
