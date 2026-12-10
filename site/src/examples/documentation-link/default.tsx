import { Card } from "@novic-vault/cipher/ui/card";
import { DocumentationLink } from "@novic-vault/cipher/ui/documentation-link";
import { Field } from "@novic-vault/cipher/ui/field";
import { Input } from "@novic-vault/cipher/ui/input";
import { PageHeader } from "@novic-vault/cipher/ui/page-header";
import { Heading } from "@novic-vault/cipher/ui/text";

const docs = "https://infisical.com/docs/documentation/platform/gateways/overview";

export default function Example() {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 items-start gap-x-6 gap-y-8">
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <PageHeader
          title="Gateways"
          badges={<DocumentationLink href={docs} subject="Gateways" />}
          description="Connect Infisical to resources in your private network."
        />
        <figcaption className="text-muted-foreground text-xs">{"Page title"}</figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <div className="flex min-w-0 items-start gap-2">
          <Heading size="page" className="min-w-0">
            Upgrade to Pro
          </Heading>
          <DocumentationLink href={docs} subject="Gateways" size="title-lg" />
        </div>
        <figcaption className="text-muted-foreground text-xs">
          {'Large dialog title, size="title-lg"'}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <Card
          variant="framed"
          title="Deployment"
          badges={<DocumentationLink href={docs} subject="gateway deployment" />}
        >
          Run the gateway next to the resources it reaches.
        </Card>
        <figcaption className="text-muted-foreground text-xs">{"Framed card title"}</figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <Card
          title="Cross-project secret sharing"
          badges={<DocumentationLink href={docs} subject="secret sharing" />}
          description="Let other projects read secrets from this one."
        />
        <figcaption className="text-muted-foreground text-xs">{"Card title"}</figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <Field
          label="Relay"
          help={<DocumentationLink href={docs} subject="relays" />}
          description="The relay this gateway connects through."
        >
          <Input mono defaultValue="us-east-1" />
        </Field>
        <figcaption className="text-muted-foreground text-xs">{"Field label"}</figcaption>
      </figure>
    </div>
  );
}
