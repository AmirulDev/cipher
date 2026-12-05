import { useState } from "react";

import { Button } from "@infisical/cipher/ui/button";
import { Field } from "@infisical/cipher/ui/field";
import { Input } from "@infisical/cipher/ui/input";
import { List, ListRow } from "@infisical/cipher/ui/list";
import { MultiStep } from "@infisical/cipher/ui/multi-step";
import { Textarea } from "@infisical/cipher/ui/textarea";

const files = ["SKILL.md", "scripts/rotate.sh", "references/runbook.md"];

export default function Example() {
  const [name, setName] = useState("rotate-credentials");
  const [file, setFile] = useState(files[0]);
  return (
    <MultiStep
      variant="sheet"
      size="lg"
      title="New skill"
      trigger={<Button variant="outline">New skill</Button>}
      completeLabel="Create skill"
      onComplete={() => undefined}
      steps={[
        {
          title: "Details",
          content: (
            <Field label="Name" name="name">
              <Input value={name} onChange={(event) => setName(event.target.value)} />
            </Field>
          )
        },
        {
          title: "Files",
          fill: true,
          content: (
            <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-4">
              <List label="Files" variant="plain">
                {files.map((entry) => (
                  <ListRow
                    key={entry}
                    value={entry}
                    label={entry}
                    title={entry}
                    current={file === entry}
                    onClick={() => setFile(entry)}
                  />
                ))}
              </List>
              <Textarea
                aria-label={file}
                className="h-full resize-none"
                defaultValue={`# ${file}`}
              />
            </div>
          )
        }
      ]}
    />
  );
}
