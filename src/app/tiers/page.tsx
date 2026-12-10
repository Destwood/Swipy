import { MediaShell } from "@/features/media/components/MediaShell";
import { TierListBoard } from "@/features/media/components/TierListBoard";

export default function TiersPage() {
  return (
    <MediaShell title="Tier lists" subtitle="Rank games and movies from S to D.">
      <TierListBoard />
    </MediaShell>
  );
}
