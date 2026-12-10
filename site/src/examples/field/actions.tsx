import { useState } from "react";

import { Button } from "@novic-vault/cipher/ui/button";
import { Checkbox } from "@novic-vault/cipher/ui/checkbox";
import { Field, FieldGroup } from "@novic-vault/cipher/ui/field";
import { Input } from "@novic-vault/cipher/ui/input";

const events = ["Secret changes", "Access requests", "Expiring certificates"];

export default function Example() {
  const [secret, setSecret] = useState("whsec_4f9a1c7e2b");
  const [checked, setChecked] = useState<string[]>([]);
  return (
    <FieldGroup>
      <Field
        label="Signing secret"
        description="Sent with every delivery so the receiver can verify it."
        actions={
          <Button
            size="xs"
            variant="outline"
            icon="sync"
            onClick={() => setSecret(`whsec_${Math.random().toString(16).slice(2, 12)}`)}
          >
            Regenerate
          </Button>
        }
      >
        <Input mono value={secret} onChange={(event) => setSecret(event.target.value)} />
      </Field>
      <Field
        label="Notify on"
        group
        actions={
          <Button
            size="xs"
            variant="ghost"
            disabled={checked.length === events.length}
            onClick={() => setChecked(events)}
          >
            Select all
          </Button>
        }
      >
        <div className="space-y-3">
          {events.map((event) => (
            <Checkbox
              key={event}
              label={event}
              checked={checked.includes(event)}
              onCheckedChange={(next) =>
                setChecked((current) =>
                  next ? [...current, event] : current.filter((entry) => entry !== event)
                )
              }
            />
          ))}
        </div>
      </Field>
      <Field
        label="Maximum concurrent connections per machine identity across every environment"
        help="Connections past the limit wait in a queue until one closes."
        optional
        actions={
          <Button size="xs" variant="ghost">
            Reset to default
          </Button>
        }
      >
        <Input mono inputMode="numeric" placeholder="250" />
      </Field>
    </FieldGroup>
  );
}
