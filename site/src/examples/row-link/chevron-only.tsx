import { DataTable } from "@novic-vault/cipher/ui/data-table";
import { RowLink } from "@novic-vault/cipher/ui/row-link";

type Project = { id: string; name: string };

const projects: Project[] = [
  { id: "payments", name: "payments-api" },
  {
    id: "checkout",
    name: "checkout-service-production-eu-west-1-primary-cluster",
  },
  { id: "billing", name: "billing" },
];

export default function Example() {
  return (
    <DataTable
      label="Matching projects"
      rows={projects}
      getRowId={(row) => row.id}
      rowLabel={(row) => row.name}
      columns={[
        { id: "name", header: "Project", grow: true, text: (row) => row.name },
        {
          id: "open",
          header: "",
          width: 48,
          align: "end",
          render: (row) => (
            <RowLink
              link={{
                href: `/design-system/components/navigation/row-link#${row.id}`,
              }}
              aria-label={`Open ${row.name}`}
            />
          ),
        },
      ]}
    />
  );
}
