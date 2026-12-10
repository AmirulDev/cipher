import { Stack } from "@novic-vault/cipher/ui/layout";
import { StatCard } from "@novic-vault/cipher/ui/stat-card";

const band = "grid w-full min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-4";

export default function Example() {
  return (
    <Stack gap={24} className="w-full min-w-0">
      <div className={band}>
        <StatCard label="Certificates" value={0} />
        <StatCard label="Expiring" value={3} />
      </div>
      <div className={band}>
        <StatCard label="Active" value={12840} delta="+4%" trend="up" />
        <StatCard label="Expiring soon" value={312} />
        <StatCard label="Expired" value={48} delta="+6" trend="up" deltaTone="bad" />
        <StatCard label="Revoked" value={1093} />
        <StatCard label="Issued this month" value={2207} />
      </div>
      <div className={band}>
        <StatCard
          label="Certificates issued by every intermediate authority"
          value={1284903}
          format="compact"
          delta="+18%"
          trend="up"
        />
        <StatCard label="Renewals" value={48_210_377} format="compact" />
        <StatCard label="Failed renewals" value={2_903_118_446} format="compact" />
        <StatCard label="Exact total" value={1284903} />
        <StatCard
          label="Root fingerprint"
          value="SHA256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b"
        />
      </div>
    </Stack>
  );
}
