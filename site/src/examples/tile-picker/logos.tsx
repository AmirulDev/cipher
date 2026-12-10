import { TilePicker, type TilePickerItem } from "@novic-vault/cipher/patterns/tile-picker";

const mark = (shape: React.ReactNode) => (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    {shape}
  </svg>
);

const items: TilePickerItem[] = [
  {
    value: "northwind",
    title: "Northwind",
    category: "Hosting",
    media: mark(<path d="M20 3 37 35H3Z" fill="#2f7cf6" />)
  },
  {
    value: "lumen",
    title: "Lumen",
    category: "Monitoring",
    media: mark(<circle cx="20" cy="20" r="17" fill="#f2a93b" />)
  },
  {
    value: "keystone",
    title: "Keystone",
    category: "Identity",
    media: mark(<rect x="3" y="3" width="34" height="34" rx="8" fill="#7c4dff" />)
  },
  {
    value: "fernway",
    title: "Fernway Continuous Delivery for Multi-Region Kubernetes Clusters",
    category: "CI/CD",
    media: mark(
      <>
        <path d="M4 30 20 6l16 24Z" fill="#20b07a" />
        <path d="M12 34h16l-8-12Z" fill="#127a54" />
      </>
    )
  },
  { value: "cli", title: "CLI", category: "Tooling", icon: "terminal" },
  { value: "sdks", title: "SDKs", category: "Tooling", icon: "apps" }
];

export default function Example() {
  return (
    <TilePicker
      items={items}
      mediaStyle="logo"
      onSelect={() => {}}
      searchLabel="Search integrations"
      noun="integrations"
    />
  );
}
