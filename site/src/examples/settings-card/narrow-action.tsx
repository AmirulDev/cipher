import { Button } from "@novic-vault/cipher/ui/button";
import { SettingsCard } from "@novic-vault/cipher/ui/settings-card";

export default function Example() {
  return (
    <div className="flex w-full max-w-[24rem] min-w-0 flex-col gap-6">
      <SettingsCard
        flush
        title="Secret insights"
        description="Find where a value is stored across every project and environment you can read."
        action={
          <Button variant="outline" icon="search">
            Check where a value is stored
          </Button>
        }
      />
      <SettingsCard
        flush
        title="MCP connections"
        description="Agents connected through the Infisical MCP server."
        action={<Button variant="outline">Connect</Button>}
      />
    </div>
  );
}
