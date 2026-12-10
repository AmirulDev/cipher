import * as React from "react";
import { useState } from "react";

import { hueScope } from "@novic-vault/cipher/lib/hue";
import { HuePortal } from "@novic-vault/cipher/scope";
import { Button } from "@novic-vault/cipher/ui/button";
import { Field } from "@novic-vault/cipher/ui/field";
import { Input } from "@novic-vault/cipher/ui/input";
import { MultiStep } from "@novic-vault/cipher/ui/multi-step";
import { toast } from "@novic-vault/cipher/ui/sonner";

const HUE = 250;

const useAlert = (certificate: string, days: string, channel: string) => {
  const [name, setName] = useState(certificate);
  const [threshold, setThreshold] = useState(days);
  const [recipient, setRecipient] = useState(channel);
  return [
    {
      title: "Certificate",
      summary: name || undefined,
      content: (
        <Field label="Certificate">
          <Input value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
      )
    },
    {
      title: "Threshold",
      summary: threshold ? `${threshold} days before expiry` : undefined,
      content: (
        <Field label="Days before expiry">
          <Input
            inputMode="numeric"
            value={threshold}
            onChange={(event) => setThreshold(event.target.value)}
          />
        </Field>
      )
    },
    {
      title: "Recipients",
      summary: recipient || undefined,
      content: (
        <Field label="Email or Slack channel">
          <Input value={recipient} onChange={(event) => setRecipient(event.target.value)} />
        </Field>
      )
    },
    {
      title: "Review",
      heading: "Review the alert",
      description: `Notifies ${recipient} ${threshold} days before ${name} expires.`
    }
  ];
};

const CreateAlert = ({
  certificate,
  days,
  channel,
  label,
  variant,
  trigger
}: {
  certificate: string;
  days: string;
  channel: string;
  label: string;
  variant: "sheet" | "page";
  trigger?: React.ReactElement;
}) => (
  <MultiStep
    variant={variant}
    title="Create alert"
    steps={useAlert(certificate, days, channel)}
    defaultStep={variant === "page" ? 3 : 0}
    completeVariant="accent"
    completeLabel={label}
    trigger={trigger}
    onComplete={() => {
      toast("Alert created.");
    }}
  />
);

export default function Example() {
  return (
    <div
      className="grid w-full min-w-0 grid-cols-1 items-start gap-x-6 gap-y-8"
      {...hueScope(HUE, "pop")}
    >
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-start gap-3">
          <HuePortal hue={HUE} level="pop">
            <CreateAlert
              variant="sheet"
              certificate="api.example.com"
              days="30"
              channel="#platform-alerts"
              label="Create alert"
              trigger={<Button variant="outline">Create alert in a sheet</Button>}
            />
          </HuePortal>
        </div>
        <figcaption className="text-muted-foreground text-xs">
          {"sheet, through HuePortal"}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
          <CreateAlert
            variant="page"
            certificate="api.example.com"
            days="30"
            channel="#platform-alerts"
            label="Create alert"
          />
        </div>
        <figcaption className="text-muted-foreground text-xs">
          {"Accent final action inside a product hue"}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-h-8 w-full min-w-0 flex-col items-stretch gap-3">
          <CreateAlert
            variant="page"
            certificate="payments-gateway-internal-mtls-client.prod.us-east-1.example.com"
            days="45"
            channel="#payments-platform-oncall-certificate-expiry-escalations"
            label="Create alert and notify recipients"
          />
        </div>
        <figcaption className="text-muted-foreground text-xs">
          {"Long certificate, channel and action label"}
        </figcaption>
      </figure>
    </div>
  );
}
