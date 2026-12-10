import { CustomEntries } from "@/features/media/components/CustomEntries";
import { MediaShell } from "@/features/media/components/MediaShell";

export default function CustomPage() {
  return (
    <MediaShell
      title="Custom"
      subtitle="Add your own games and movies that are not in the catalog."
    >
      <CustomEntries />
    </MediaShell>
  );
}
