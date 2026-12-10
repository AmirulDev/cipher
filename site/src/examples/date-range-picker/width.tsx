import { useState } from "react";
import type { DateRange } from "react-day-picker";

import { DateRangePicker } from "@novic-vault/cipher/ui/date-range-picker";
import { Field } from "@novic-vault/cipher/ui/field";

export default function Example() {
  const [empty, setEmpty] = useState<DateRange | undefined>();
  const [maintenance, setMaintenance] = useState<DateRange | undefined>({
    from: new Date(2026, 11, 4),
    to: new Date(2027, 0, 3)
  });
  return (
    <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] items-start gap-6">
      <Field label="Maintenance window">
        <DateRangePicker width="md" value={maintenance} onValueChange={setMaintenance} />
      </Field>
      <Field label="Freeze period" optional>
        <DateRangePicker width="md" value={empty} onValueChange={setEmpty} />
      </Field>
    </div>
  );
}
