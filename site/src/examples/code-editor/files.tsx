import { useState } from "react";

import { CodeEditor } from "@novic-vault/cipher/ui/code-editor";
import { Field } from "@novic-vault/cipher/ui/field";

const values = [
  "# Helm values for the payments ledger replication worker",
  "replicaCount: 3",
  "image:",
  "  repository: registry.example.com/platform/payments-ledger-replication-worker",
  "  tag: 2026.12.03-7f3c9e1b4a2d",
  "podAnnotations:",
  '  secrets.infisical.com/auto-reload: "true"',
  "  secrets.infisical.com/managed-secret-reference: payments-ledger-replication-readwrite-us-east-1-primary-connection-string",
  "env:",
  "  - name: DATABASE_URL",
  "    valueFrom:",
  "      secretKeyRef: { name: ledger-db, key: url }",
  "resources:",
  "  limits: { cpu: 500m, memory: 512Mi }"
].join("\n");

const policy = JSON.stringify(
  {
    version: 1,
    allow: ["secrets:read", "secrets:list"],
    paths: [
      "/payments/ledger/**",
      "/shared/observability/datadog-api-key-for-the-us-east-1-production-cluster"
    ],
    expiresAt: "2026-12-31T23:59:59Z"
  },
  null,
  2
);

export default function Example() {
  const [helm, setHelm] = useState(values);
  const [json, setJson] = useState(policy);
  const [empty, setEmpty] = useState("");
  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-6">
      <Field label="values.yaml">
        <CodeEditor value={helm} onChange={setHelm} language="yaml" lineNumbers rows={14} />
      </Field>
      <Field label="Access policy">
        <CodeEditor value={json} onChange={setJson} language="json" lineNumbers rows={10} />
      </Field>
      <Field label="Empty JSON">
        <CodeEditor
          value={empty}
          onChange={setEmpty}
          language="json"
          lineNumbers
          placeholder='{ "key": "value" }'
          rows={3}
        />
      </Field>
    </div>
  );
}
