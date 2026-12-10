import { MediaShell } from "@/features/media/components/MediaShell";
import { MovieGrid } from "@/features/media/components/MovieGrid";

export default function MoviesPage() {
  return (
    <MediaShell title="Movies" subtitle="A first version of the movies mode.">
      <MovieGrid />
    </MediaShell>
  );
}
