import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { Search, X } from "lucide-react";

interface SearchPanelProps {
  onClose: () => void;
  onAlbumClick: (boxId: number, albumId: number) => void;
}

export default function SearchPanel({ onClose, onAlbumClick }: SearchPanelProps) {
  const [query, setQuery] = useState("");
  const { data: results, isLoading } = trpc.album.search.useQuery(
    { query },
    { enabled: query.length > 0 }
  );

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.9)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        zIndex: 300,
        padding: "40px 20px",
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 500,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            borderBottom: "1px solid #333",
            paddingBottom: 12,
          }}
        >
          <Search size={18} color="#555" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="앨범 제목이나 태그로 검색..."
            style={{
              flex: 1,
              background: "none",
              border: "none",
              outline: "none",
              color: "#fff",
              fontSize: 16,
              letterSpacing: 1,
            }}
          />
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: "#555",
              cursor: "pointer",
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Results */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            maxHeight: "70vh",
            overflowY: "auto",
          }}
        >
          {isLoading && query.length > 0 && (
            <div style={{ color: "#444", fontSize: 13, textAlign: "center" }}>
              검색 중...
            </div>
          )}
          {results && results.length === 0 && query.length > 0 && (
            <div style={{ color: "#444", fontSize: 13, textAlign: "center" }}>
              결과가 없습니다
            </div>
          )}
          {results?.map((album) => (
            <div
              key={album.id}
              onClick={() => onAlbumClick(album.boxId, album.id)}
              style={{
                padding: "12px 16px",
                background: "rgba(255,255,255,0.03)",
                borderRadius: 8,
                cursor: "pointer",
                transition: "background 0.15s",
                display: "flex",
                alignItems: "center",
                gap: 16,
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "rgba(255,255,255,0.08)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "rgba(255,255,255,0.03)")
              }
            >
              <img
                src={`/cover_${album.design}.png`}
                style={{
                  width: 40,
                  height: 56,
                  objectFit: "contain",
                  borderRadius: 4,
                }}
              />
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    color: "#fff",
                    fontSize: 13,
                    letterSpacing: 1,
                  }}
                >
                  {album.title}
                </div>
                {album.tags && (
                  <div
                    style={{
                      color: "#555",
                      fontSize: 11,
                      marginTop: 4,
                    }}
                  >
                    {album.tags}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
