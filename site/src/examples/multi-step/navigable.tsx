import { useState } from "react";

import { Button } from "@novic-vault/cipher/ui/button";
import { Field } from "@novic-vault/cipher/ui/field";
import { Input } from "@novic-vault/cipher/ui/input";
import { MultiStep, type MultiStepStep } from "@novic-vault/cipher/ui/multi-step";
import { toast } from "@novic-vault/cipher/ui/sonner";

const useService = (): MultiStepStep[] => {
  const [name, setName] = useState("payments-api");
  const [hook, setHook] = useState("https://hooks.example.com/payments");
  const [token, setToken] = useState("");
  const [tokenError, setTokenError] = useState(false);
  return [
    {
      title: "Details",
      summary: name,
      content: (
        <Field label="Service name">
          <Input value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
      )
    },
    {
      title: "Hook",
      summary: hook,
      content: (
        <Field label="Hook URL">
          <Input value={hook} onChange={(event) => setHook(event.target.value)} />
        </Field>
      )
    },
    {
      title: "Credentials",
      validate: () => {
        setTokenError(!token.trim());
        return Boolean(token.trim());
      },
      content: (
        <Field
          label="Access token"
          description="The saved token expired, so enter a new one."
          error={tokenError ? "Enter an access token." : undefined}
        >
          <Input
            value={token}
            aria-invalid={tokenError || undefined}
            onChange={(event) => setToken(event.target.value)}
          />
        </Field>
      )
    },
    {
      title: "Review",
      content: (
        <p className="m-0 text-sm [overflow-wrap:anywhere]">
          Saves {name} with its hook at {hook}.
        </p>
      )
    }
  ];
};

const stressed: MultiStepStep[] = [
  "Service identity and ownership",
  "Upstream hook endpoint and signing secret",
  "Credentials and token rotation schedule",
  "Allowed environments and secret paths",
  "Request limits and retry behaviour",
  "Audit log streaming destination",
  "Notifications for failed deliveries",
  "Review and save the service"
].map((title) => ({
  title,
  content: (
    <Field label="Value">
      <Input defaultValue={title} />
    </Field>
  )
}));

export default function Example() {
  const steps = useService();
  return (
    <div className="flex w-full min-w-0 flex-col gap-8">
      <MultiStep
        variant="sheet"
        title="Edit service"
        navigable
        completeLabel="Save"
        onComplete={() => {
          toast("Service saved.");
        }}
        trigger={<Button variant="outline">Edit service in a sheet</Button>}
        steps={steps}
      />
      <MultiStep
        variant="page"
        navigable
        defaultStep={2}
        completeLabel="Save"
        onComplete={() => {
          toast("Service saved.");
        }}
        steps={stressed}
      />
    </div>
  );
}
