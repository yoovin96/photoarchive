import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { trpc } from "@/providers/trpc";
import DraggablePhoto from "@/components/DraggablePhoto";

export default function Share() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [page, setPage] = useState(0);

  const {
    data: album,
    isLoading: albumLoading,
    error: albumError,
  } = trpc.album.getByShareSlug.useQuery(
    { slug: slug ?? "" },
    { enabled: !!slug }
  );

  const { data: photos } = trpc.photo.listPublic.useQuery(
    { albumId: album?.id ?? 0 },
    { enabled: !!album }
  );

  const PER_PAGE = 6;
  const photoList = photos ?? [];
  const totalSpreads = Math.max(1, Math.ceil(photoList.length / PER_PAGE));

  const slots = [
    { top: "19.6%", left: "4.4%", width: "35.5%", height: "18.2%" },
    { top: "42%", left: "4.4%", width: "35.52%", height: "18.2%" },
    { top: "64.55%", left: "4.4%", width: "35.5%", height: "18.2%" },
    { top: "18.9%", left: "59.4%", width: "35.7%", height: "18.2%" },
    { top: "41.95%", left: "59.35%", width: "35.7%", height: "18.4%" },
    { top: "65%", left: "59.4%", width: "35.7%", height: "18.4%" },
  ];

  const go = (d: number) => {
    const n = page + d;
    if (n >= 0 && n < totalSpreads) setPage(n);
  };

  if (albumLoading) {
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

  if (albumError || !album) {
    return (
      <div
        style={{
          width: "100vw",
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#0a0a0a",
          color: "#444",
          gap: 16,
        }}
      >
        <div style={{ fontSize: 18, color: "#666" }}>
          앨범을 찾을 수 없습니다
        </div>
        <div style={{ fontSize: 13, color: "#333" }}>
          공유 링크가 만료되었거나 비활성화되었습니다
        </div>
        <button
          onClick={() => navigate("/")}
          style={{
            marginTop: 16,
            padding: "10px 24px",
            background: "none",
            border: "1px solid #333",
            borderRadius: 6,
            color: "#666",
            cursor: "pointer",
            fontSize: 12,
            letterSpacing: 1,
          }}
        >
          홈으로
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
        backgroundImage:
          "linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url('/bg_album.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Header */}
      <button
        onClick={() => navigate("/")}
        style={{
          position: "absolute",
          top: 18,
          left: 18,
          zIndex: 60,
          width: 40,
          height: 40,
          borderRadius: "50%",
          background: "rgba(0,0,0,0.85)",
          border: "1px solid #1e1e1e",
          color: "#555",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 16,
        }}
      >
        ←
      </button>

      {/* Title */}
      <div
        style={{
          position: "absolute",
          top: 30,
          zIndex: 10,
          color: "#ccc",
          fontSize: 15,
          letterSpacing: 2,
          textAlign: "center",
        }}
      >
        {album.title}
      </div>

      {/* Page Counter */}
      <div
        style={{
          position: "absolute",
          top: 60,
          zIndex: 10,
          color: "#444",
          fontSize: 11,
          letterSpacing: 1,
        }}
      >
        {page + 1} / {totalSpreads}
      </div>

      {/* Scrapbook */}
      <div
        style={{
          position: "relative",
          width: "90vw",
          maxWidth: 840,
          aspectRatio: "740/940",
          boxShadow: "0 20px 60px rgba(0,0,0,0.9)",
        }}
      >
        <img
          src="/pa_in.png"
          style={{
            width: "100%",
            height: "100%",
            display: "block",
            pointerEvents: "none",
          }}
        />
        {slots.map((s, i) => {
          const pIdx = page * PER_PAGE + i;
          const p = photoList[pIdx];
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                top: s.top,
                left: s.left,
                width: s.width,
                height: s.height,
                overflow: "hidden",
                borderRadius: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {p && (
                <DraggablePhoto
                  src={p.url}
                  initialPos={{ x: p.posX, y: p.posY }}
                  initialZoom={p.zoom / 100}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Navigation */}
      {page > 0 && (
        <button
          onClick={() => go(-1)}
          style={{
            position: "absolute",
            left: 30,
            top: "50%",
            transform: "translateY(-50%)",
            background: "rgba(255,255,255,0.05)",
            border: "none",
            borderRadius: "50%",
            width: 54,
            height: 54,
            color: "#fff",
            fontSize: 28,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          ‹
        </button>
      )}
      {page < totalSpreads - 1 && (
        <button
          onClick={() => go(1)}
          style={{
            position: "absolute",
            right: 30,
            top: "50%",
            transform: "translateY(-50%)",
            background: "rgba(255,255,255,0.05)",
            border: "none",
            borderRadius: "50%",
            width: 54,
            height: 54,
            color: "#fff",
            fontSize: 28,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          ›
        </button>
      )}
    </div>
  );
}
