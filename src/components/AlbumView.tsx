import { useState } from "react";
import { trpc } from "@/providers/trpc";
import AlbumCard from "./AlbumCard";
import AlbumModal from "./AlbumModal";

interface AlbumViewProps {
  boxId: number;
  boxLabel: string;
  onBack: () => void;
  onAlbumOpen: (id: number) => void;
}

export default function AlbumView({
  boxId,
  boxLabel,
  onBack,
  onAlbumOpen,
}: AlbumViewProps) {
  const utils = trpc.useUtils();
  const { data: albums, isLoading } = trpc.album.listByBox.useQuery({ boxId });
  const createAlbum = trpc.album.create.useMutation({
    onSuccess: () => utils.album.listByBox.invalidate({ boxId }),
  });
  const updateAlbum = trpc.album.update.useMutation({
    onSuccess: () => utils.album.listByBox.invalidate({ boxId }),
  });
  const [showModal, setShowModal] = useState(false);

  const handleAddAlbum = (
    design: number,
    variant: string,
    color: string
  ) => {
    createAlbum.mutate({
      boxId,
      design,
      title: "새 앨범",
      designVariant: variant,
      color,
    });
  };

  const handleUpdateTitle = (id: number, title: string) => {
    updateAlbum.mutate({ id, title });
  };

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        overflow: "hidden",
        backgroundImage: "url('/bg_album.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "28px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          position: "absolute",
          top: 0,
          width: "100%",
          zIndex: 10,
        }}
      >
        <button
          onClick={onBack}
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.1)",
            border: "none",
            color: "#fff",
            fontSize: 18,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          ←
        </button>
        <div
          style={{
            color: "#555",
            fontSize: 12,
            letterSpacing: 4,
            textTransform: "uppercase",
          }}
        >
          {boxLabel}
        </div>
        <div style={{ width: 40 }} />
      </div>

      {/* Albums Horizontal Scroll */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          overflowX: "auto",
          padding: "0 50px",
          gap: 40,
          scrollBehavior: "smooth",
        }}
      >
        {isLoading ? (
          <div
            style={{
              margin: "0 auto",
              color: "#333",
              fontSize: 13,
              letterSpacing: 2,
            }}
          >
            로딩 중...
          </div>
        ) : albums && albums.length > 0 ? (
          albums.map((a) => (
            <AlbumCard
              key={a.id}
              album={{
                id: a.id,
                design: a.design,
                designVariant: a.designVariant ?? "A",
                color: a.color ?? "black",
                title: a.title,
              }}
              onOpen={() => onAlbumOpen(a.id)}
              onUpdateTitle={handleUpdateTitle}
            />
          ))
        ) : (
          <div
            style={{
              margin: "0 auto",
              color: "#333",
              fontSize: 13,
              letterSpacing: 2,
            }}
          >
            앨범을 추가해주세요
          </div>
        )}
      </div>

      {/* Add Button */}
      <div
        style={{
          position: "absolute",
          bottom: 40,
          left: "50%",
          transform: "translateX(-50%)",
        }}
      >
        <button
          onClick={() => setShowModal(true)}
          style={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: "#fff",
            color: "#000",
            fontSize: 28,
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 10px 25px rgba(0,0,0,0.5)",
            transition: "transform 0.15s",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.transform =
              "translateX(-50%) scale(1.1)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.transform = "translateX(-50%) scale(1)")
          }
        >
          +
        </button>
      </div>

      {showModal && (
        <AlbumModal
          onSelect={(design, variant, color) => {
            handleAddAlbum(design, variant, color);
            setShowModal(false);
          }}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
