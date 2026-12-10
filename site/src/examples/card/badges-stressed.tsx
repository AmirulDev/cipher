import { Badge } from "@novic-vault/cipher/ui/badge";
import { Button } from "@novic-vault/cipher/ui/button";
import { Card } from "@novic-vault/cipher/ui/card";

const more = (
  <Button
    variant="ghost"
    size="icon-sm"
    icon="more"
    iconOnly
    aria-label="More actions"
  />
);

export default function Example() {
  return (
    <div className="grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))] items-start gap-x-6 gap-y-8">
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <Card
          variant="framed"
          title="OIDC"
          badges={
            <>
              <Badge tone="ok" dot>
                Configured
              </Badge>
              <Badge>acme-production-tenant.us.auth0.com</Badge>
            </>
          }
          action={more}
        >
          Members sign in through acme-production-tenant.
        </Card>
        <figcaption className="text-muted-foreground text-xs">
          {"A long badge truncates before the action"}
        </figcaption>
      </figure>
      <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
        <Card
          variant="framed"
          title="LDAP"
          badges={
            <>
              <Badge tone="ok" dot>
                Configured
              </Badge>
              <Badge>Okta</Badge>
            </>
          }
          action={more}
        >
          Members sign in through the corporate directory.
        </Card>
        <figcaption className="text-muted-foreground text-xs">
          {"Short badges stay whole"}
        </figcaption>
      </figure>
    </div>
  );
}
