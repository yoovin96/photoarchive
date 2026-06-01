import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import BoxView from "@/components/BoxView";
import AlbumView from "@/components/AlbumView";
import AlbumFullView from "@/components/AlbumFullView";
import SearchPanel from "@/components/SearchPanel";

type View = "boxes" | "albums" | "photos";

export default function Home() {
  const { user, isLoading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
  });

  const [view, setView] = useState<View>("boxes");
  const [boxId, setBoxId] = useState<number | null>(null);
  const [albumId, setAlbumId] = useState<number | null>(null);
  const [showSearch, setShowSearch] = useState(false);

  // Prefetch box data for album view
  const { data: boxes } = trpc.box.list.useQuery(undefined, {
    enabled: !!user,
  });

  const activeBox = boxes?.find((b) => b.id === boxId);

  const handleOpenBox = (id: number) => {
    setBoxId(id);
    setView("albums");
  };

  const handleOpenAlbum = (id: number) => {
    setAlbumId(id);
    setView("photos");
  };

  const handleBackToBoxes = () => {
    setView("boxes");
    setBoxId(null);
  };

  const handleBackToAlbums = () => {
    setView("albums");
    setAlbumId(null);
  };

  const handleSearchAlbumClick = (bid: number, aid: number) => {
    setBoxId(bid);
    setAlbumId(aid);
    setView("photos");
    setShowSearch(false);
  };

  if (authLoading) {
    return (
      <div
        style={{
          width: "100vw",
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0a0a0a",
          color: "#444",
        }}
      >
        로딩 중...
      </div>
    );
  }

  if (!user) return null;

  return (
    <>
      {view === "boxes" && (
        <BoxView
          onOpenBox={handleOpenBox}
          onSearch={() => setShowSearch(true)}
        />
      )}

      {view === "albums" && activeBox && (
        <AlbumView
          boxId={activeBox.id}
          boxLabel={activeBox.label}
          onBack={handleBackToBoxes}
          onAlbumOpen={handleOpenAlbum}
        />
      )}

      {view === "photos" && albumId && (
        <AlbumFullView
          albumId={albumId}
          albumTitle={"앨범"}
          onBack={handleBackToAlbums}
        />
      )}

      {showSearch && (
        <SearchPanel
          onClose={() => setShowSearch(false)}
          onAlbumClick={handleSearchAlbumClick}
        />
      )}
    </>
  );
}
