import { Combobox, type ComboboxOption } from "@novic-vault/cipher/ui/combobox";
import { Field } from "@novic-vault/cipher/ui/field";
import { MultiSelect } from "@novic-vault/cipher/ui/multi-select";
import { Select, type SelectOption } from "@novic-vault/cipher/ui/select";

const incompatible = "Incompatible with this CA's key";
const reason =
  "The CA has an ECDSA P-256 key, so it can only sign with ECDSA signature algorithms.";

const algorithms: SelectOption[] = [
  { value: "ecdsa-sha256", label: "ECDSA with SHA-256" },
  { value: "ecdsa-sha384", label: "ECDSA with SHA-384" },
  { value: "ecdsa-sha512", label: "ECDSA with SHA-512" },
  { value: "rsa-sha256", label: "RSA with SHA-256", group: incompatible, disabledReason: reason },
  { value: "rsa-sha384", label: "RSA with SHA-384", group: incompatible, disabledReason: reason },
  { value: "rsa-sha512", label: "RSA with SHA-512", group: incompatible, disabledReason: reason }
];
const available = "Available";
const grouped: ComboboxOption[] = algorithms.map((option) => ({
  ...option,
  group: option.group ?? available
}));

export default function Example() {
  return (
    <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] items-start gap-x-6 gap-y-8">
      <Field label="Signature algorithm">
        <Select options={grouped} defaultValue="ecdsa-sha256" />
      </Field>
      <Field label="Signature algorithm">
        <Combobox options={grouped} label="Signature algorithm" defaultValue="ecdsa-sha384" />
      </Field>
      <Field label="Allowed signature algorithms">
        <MultiSelect
          options={grouped}
          label="Allowed signature algorithms"
          defaultValue={["ecdsa-sha256", "ecdsa-sha384"]}
        />
      </Field>
    </div>
  );
}
