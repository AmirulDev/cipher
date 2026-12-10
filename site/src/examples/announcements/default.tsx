import { useState } from "react";

import { Announcements } from "@novic-vault/cipher/ui/announcements";
import { Count } from "@novic-vault/cipher/ui/badge";
import { Button } from "@novic-vault/cipher/ui/button";
import { List, ListRow } from "@novic-vault/cipher/ui/list";

const banner = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9"><rect width="16" height="9" fill="#1F6FEB"/><circle cx="8" cy="4.5" r="2.5" fill="#fff"/></svg>'
)}`;

const items = [
  {
    id: "share",
    eyebrow: "Secrets, Sep 24",
    title: "Share a secret with a link that expires",
    description: "Send a one-time link instead of pasting values into chat.",
    media: (
      <List label="Shared secrets" title="Shared links">
        <ListRow
          value="one"
          label="stripe_api_key"
          title="stripe_api_key"
          meta="Expires in 1 hour"
        />
        <ListRow value="two" label="database_url" title="database_url" meta="Viewed" />
      </List>
    ),
    action: { label: "Share a secret", onClick: () => undefined }
  },
  {
    id: "recordings",
    eyebrow: "PAM, Sep 14",
    title: "Replay a session from its detail page",
    description: "Database and SSH sessions keep a recording you can scrub through.",
    media: <img src={banner} alt="" />
  },
  {
    id: "approvals",
    eyebrow: "Approvals, Sep 10",
    title: "Approve changes to production from the sidebar",
    description: "Requests waiting on you now show as a count beside Approvals.",
    action: { label: "Read the docs", href: "#announcements", external: true }
  }
];

export default function Example() {
  const [open, setOpen] = useState(false);
  const [unseen, setUnseen] = useState(items.map((item) => item.id));
  return (
    <figure className="m-0 flex w-full min-w-0 flex-col gap-3">
      <div className="flex min-h-8 w-full min-w-0 flex-col items-start gap-3">
        <Button variant="outline" icon="megaphone" onClick={() => setOpen(true)}>
          What&apos;s new
          {unseen.length > 0 && <Count>{unseen.length}</Count>}
        </Button>
        <Announcements
          items={items}
          open={open}
          onOpenChange={setOpen}
          onSeen={(id) => setUnseen((current) => current.filter((entry) => entry !== id))}
        />
      </div>
      <figcaption className="text-muted-foreground text-xs">
        {"Opened from a What's new button with its unseen count"}
      </figcaption>
    </figure>
  );
}
