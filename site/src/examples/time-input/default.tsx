import { useState } from "react";

import { Field } from "@novic-vault/cipher/ui/field";
import { TimeInput } from "@novic-vault/cipher/ui/time-input";

const Case = ({ caption, children }: { caption: string; children: React.ReactNode }) => (
  <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
    <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">{children}</div>
    <figcaption className="text-muted-foreground text-xs">{caption}</figcaption>
  </figure>
);

export default function Example() {
  const [rotateAt, setRotateAt] = useState("14:30");
  const [empty, setEmpty] = useState("");
  const [cutoff, setCutoff] = useState("23:45");
  const [invalid, setInvalid] = useState("");
  return (
    <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] items-start gap-x-6 gap-y-8">
      <Case caption={rotateAt ? `Value ${rotateAt}` : "Value empty"}>
        <Field label="Rotate at (local time)">
          <TimeInput width="sm" value={rotateAt} onChange={setRotateAt} />
        </Field>
      </Case>
      <Case caption={empty ? `Value ${empty}` : "Empty"}>
        <Field label="Maintenance starts" optional>
          <TimeInput width="sm" value={empty} onChange={setEmpty} />
        </Field>
      </Case>
      <Case caption={`24-hour, value ${cutoff || "empty"}`}>
        <Field label="Daily cutoff">
          <TimeInput width="xs" hourCycle={24} value={cutoff} onChange={setCutoff} />
        </Field>
      </Case>
      <Case caption="Invalid">
        <Field label="Reminder time" error="Enter a time for the reminder.">
          <TimeInput width="sm" value={invalid} onChange={setInvalid} invalid />
        </Field>
      </Case>
      <Case caption="Disabled">
        <Field label="Backup window for every production environment in this organization">
          <TimeInput width="sm" value="02:00" onChange={() => undefined} disabled />
        </Field>
      </Case>
    </div>
  );
}
