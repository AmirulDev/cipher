import { EditIcon, UsersIcon } from "lucide-react";

import {
  DataTable,
  type DataTableColumn,
  type DataTableRowActions
} from "@novic-vault/cipher/ui/data-table";
import { DropdownMenuItem } from "@novic-vault/cipher/ui/dropdown-menu";
import { Icon } from "@novic-vault/cipher/ui/icon";
import { toast } from "@novic-vault/cipher/ui/sonner";

type Folder = {
  id: string;
  name: string;
  environments: string[];
  locked?: boolean;
};
const folders: Folder[] = [
  {
    id: "api",
    name: "api",
    environments: ["Development", "Staging", "Production"]
  },
  { id: "workers", name: "workers", environments: ["Development"] },
  {
    id: "legacy",
    name: "payments-reconciliation-service-migrated-from-the-previous-region",
    environments: ["Staging", "Production", "Production EU (Frankfurt, read replica)"]
  },
  { id: "infra", name: "infra", environments: ["Production"], locked: true }
];

const columns: DataTableColumn<Folder>[] = [
  {
    id: "name",
    header: "Name",
    primary: true,
    grow: true,
    render: (row) => row.name
  },
  {
    id: "environments",
    header: "Environments",
    width: 140,
    render: (row) => `${row.environments.length} of 3`
  }
];

const actions: DataTableRowActions<Folder> = {
  inline: [
    {
      label: "Manage access",
      icon: UsersIcon,
      disabledReason: (row) => (row.locked ? "Only admins can manage access here" : undefined),
      menu: (row) =>
        row.environments.map((environment) => (
          <DropdownMenuItem
            key={environment}
            onSelect={() => toast(`Managing access to ${row.name} in ${environment}.`)}
          >
            {environment}
          </DropdownMenuItem>
        ))
    },
    {
      label: "Edit folder",
      icon: EditIcon,
      onSelect: (row) => toast(`Editing ${row.name}.`)
    }
  ],
  renderMenu: (row) => (
    <DropdownMenuItem variant="destructive" onSelect={() => toast(`Deleted ${row.name}.`)}>
      <Icon name="trash" />
      Delete folder
    </DropdownMenuItem>
  )
};

export default function RowActionMenu() {
  return (
    <DataTable
      label="Example folders with an action that opens a menu"
      rows={folders}
      columns={columns}
      getRowId={(row) => row.id}
      rowLabel={(row) => row.name}
      rowActions={actions}
      stackBelow={560}
    />
  );
}
