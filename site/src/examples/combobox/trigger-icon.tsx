import { useState } from "react";

import { Combobox, type ComboboxOption } from "@novic-vault/cipher/ui/combobox";
import { Field } from "@novic-vault/cipher/ui/field";

const environments: ComboboxOption[] = [
  { value: "dev", label: "Development" },
  { value: "staging", label: "Staging" },
  { value: "prod", label: "Production" },
  { value: "prod-eu", label: "Production (EU)" },
  { value: "prod-apac", label: "Production (APAC)" }
];

export default function Example() {
  const [environment, setEnvironment] = useState("staging");
  return (
    <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] items-start gap-x-6 gap-y-8">
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <Field label="Environment">
          <Combobox
            label="Environment"
            icon="layers"
            options={environments}
            value={environment}
            onChange={setEnvironment}
            placeholder="Select an environment"
          />
        </Field>
        <figcaption className="text-muted-foreground text-xs">
          {"A glyph at the trigger's start names what it picks"}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <Field label="Environment">
          <Combobox
            label="Environment"
            icon="layers"
            options={environments}
            value="prod"
            disabledReason="Production is locked during the release freeze"
          />
        </Field>
        <figcaption className="text-muted-foreground text-xs">
          {"A disabled reason keeps the trigger focusable and explains why in a tooltip"}
        </figcaption>
      </figure>
    </div>
  );
}
