import { Combobox } from "@novic-vault/cipher/ui/combobox";
import { Field } from "@novic-vault/cipher/ui/field";
import * as React from "react";

const options = [
  {
    value: "{{common_name}}",
    label: "Common name",
    description: "The common name of each request"
  }
];

const cases = [
  { caption: "empty", value: "" },
  { caption: "typed value", value: "api.example.com" },
  {
    caption: "long typed value",
    value: "payments-ledger-replication.eu-central-1.internal.example.com"
  }
];

function Host({ initial }: { initial: string }) {
  const [value, setValue] = React.useState(initial);
  return (
    <Field label="Host name">
      <Combobox
        label="Host name"
        placeholder="api.example.com"
        searchPlaceholder="Type a value"
        mono={Boolean(value) && value !== options[0].value}
        clearable
        commitQueryOnClose
        options={[
          ...options,
          ...(value && value !== options[0].value ? [{ value, label: value }] : [])
        ]}
        value={value}
        onChange={setValue}
      />
    </Field>
  );
}

export default function Example() {
  return (
    <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] items-start gap-x-6 gap-y-8">
      {cases.map((item) => (
        <figure key={item.caption} className="m-0 flex w-full min-w-0 flex-col gap-3">
          <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
            <Host initial={item.value} />
          </div>
          <figcaption className="text-muted-foreground text-xs">{item.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}
