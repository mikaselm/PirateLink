// Says plainly when Yarrg's prices were last uploaded, and warns when they're old.

const OLD_AFTER_DAYS = 2;

export function priceAgeText(seconds: number | null, now = Date.now()): { text: string; old: boolean } {
  if (!seconds) return { text: "No prices have been uploaded to Yarrg here.", old: true };
  const when = new Date(seconds * 1000);
  const date = when.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const days = Math.floor((now - when.getTime()) / 86400000);
  const ago = days < 1 ? "today" : days === 1 ? "1 day ago" : `${days} days ago`;
  return { text: `${date} (${ago})`, old: days >= OLD_AFTER_DAYS };
}

export default function PriceAge({ label, seconds }: { label: string; seconds: number | null }) {
  const { text, old } = priceAgeText(seconds);
  return (
    <p className={`price-age ${old ? "old" : "fresh"}`}>
      <span className="dot" />
      <span>
        {label}: <b>{text}</b>
        {old && seconds ? ". Prices may have changed since then." : ""}
      </span>
    </p>
  );
}
