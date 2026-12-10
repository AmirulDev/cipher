import { useState } from "react";
import { type DateRange } from "react-day-picker";

import { Combobox } from "@novic-vault/cipher/ui/combobox";
import { DatePicker } from "@novic-vault/cipher/ui/date-picker";
import { DateRangePicker } from "@novic-vault/cipher/ui/date-range-picker";
import { Field, FieldErrors, FieldGroup } from "@novic-vault/cipher/ui/field";
import { MultiSelect } from "@novic-vault/cipher/ui/multi-select";
import { Select } from "@novic-vault/cipher/ui/select";

const errors = {
  users: "Select at least one user.",
  environment: "Pick an environment.",
  groups:
    "Select at least one group. Groups synced from your identity provider can't be added here until the next sync finishes.",
  expires: "Pick an expiry date.",
  accessWindow: "Pick an access window."
};

export default function Example() {
  const [expires, setExpires] = useState<Date>();
  const [accessWindow, setAccessWindow] = useState<DateRange>();
  return (
    <FieldErrors errors={errors}>
      <FieldGroup>
        <Field label="Users" name="users">
          <Combobox
            label="Users"
            multiple
            placeholder="Select users"
            options={[
              { value: "ada", label: "Ada Lovelace" },
              { value: "grace", label: "Grace Hopper" },
              { value: "linus", label: "Linus Torvalds" }
            ]}
          />
        </Field>
        <Field label="Environment" name="environment">
          <Select
            label="Environment"
            placeholder="Select an environment"
            options={[
              { value: "dev", label: "Development" },
              { value: "staging", label: "Staging" },
              { value: "prod", label: "Production" }
            ]}
          />
        </Field>
        <Field label="Groups allowed to request access to production secrets" name="groups">
          <MultiSelect
            label="Groups allowed to request access to production secrets"
            placeholder="Select groups"
            options={[
              { value: "platform", label: "Platform engineering" },
              {
                value: "payments",
                label: "Payments reconciliation on-call rotation, EU and US regions"
              },
              { value: "security", label: "Security" }
            ]}
          />
        </Field>
        <Field label="Expires" name="expires">
          <DatePicker value={expires} onValueChange={setExpires} />
        </Field>
        <Field label="Access window" name="accessWindow">
          <DateRangePicker value={accessWindow} onValueChange={setAccessWindow} />
        </Field>
      </FieldGroup>
    </FieldErrors>
  );
}
