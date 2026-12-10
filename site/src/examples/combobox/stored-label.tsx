import { Combobox, type ComboboxOption } from "@novic-vault/cipher/ui/combobox";
import { Field } from "@novic-vault/cipher/ui/field";

const connections: ComboboxOption[] = [
  { value: "0b6f1d52-3c1e-4c55-9a51-7f2e8d4c1a90", label: "AWS production" },
  { value: "5d2a9e14-8b7c-4f3d-a6e2-1c9b0f7d3e48", label: "GitHub Actions" }
];
const saved = "9f3c7a21-6d48-4b0e-8e15-2a7c5d9b1f63";

const cases = [
  { caption: "saved value, options loading", options: [], loading: true },
  {
    caption: "saved value outside options, stored label",
    options: connections,
    selectedLabel: "Azure Key Vault for payments-ledger replication, Europe and Asia Pacific"
  },
  { caption: "saved value outside options, no label", options: connections }
];

export default function Example() {
  return (
    <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] items-start gap-x-6 gap-y-8">
      {cases.map((item) => (
        <figure key={item.caption} className="m-0 flex w-full min-w-0 flex-col gap-3">
          <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
            <Field label="Connection">
              <Combobox
                label="Connection"
                placeholder="Choose a connection"
                options={item.options}
                defaultValue={saved}
                loading={item.loading}
                selectedLabel={item.selectedLabel}
              />
            </Field>
          </div>
          <figcaption className="text-muted-foreground text-xs">{item.caption}</figcaption>
        </figure>
      ))}
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
          <Field label="Connections">
            <Combobox
              multiple
              label="Connections"
              placeholder="Choose connections"
              options={connections.slice(0, 1)}
              defaultValue={[connections[0].value, connections[1].value, saved]}
              selectedLabels={{ [connections[1].value]: "GitHub Actions" }}
            />
          </Field>
        </div>
        <figcaption className="text-muted-foreground text-xs">
          {"multiple, stored label and no label"}
        </figcaption>
      </figure>
    </div>
  );
}
