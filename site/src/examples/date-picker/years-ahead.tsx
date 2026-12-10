import { useState } from "react";
import { de } from "react-day-picker/locale";

import { DatePicker } from "@novic-vault/cipher/ui/date-picker";
import { Field } from "@novic-vault/cipher/ui/field";

const today = new Date();
today.setHours(0, 0, 0, 0);
const yearsFromToday = (years: number) =>
  new Date(today.getFullYear() + years, today.getMonth(), today.getDate());
const validity = [{ before: today }, { after: yearsFromToday(30) }];

export default function Example() {
  const [notAfter, setNotAfter] = useState<Date | undefined>();
  const [rootExpiry, setRootExpiry] = useState<Date | undefined>(yearsFromToday(30));
  const [localized, setLocalized] = useState<Date | undefined>(
    new Date(today.getFullYear() + 25, 8, 30)
  );
  return (
    <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] items-start gap-6">
      <Field label="Certificate not after">
        <DatePicker value={notAfter} onValueChange={setNotAfter} disabled={validity} />
      </Field>
      <Field label="Root CA valid until">
        <DatePicker value={rootExpiry} onValueChange={setRootExpiry} disabled={validity} />
      </Field>
      <Field label="Gültig bis">
        <DatePicker
          width="sm"
          locale={de}
          value={localized}
          onValueChange={setLocalized}
          disabled={validity}
          placeholder="Datum wählen"
        />
      </Field>
    </div>
  );
}
