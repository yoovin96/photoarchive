import { useState, useRef } from "react";

interface Album {
  id: number;
  design: number;
  designVariant: string;
  color: string;
  title: string;
}

interface AlbumCardProps {
  album: Album;
  onOpen: () => void;
  onUpdateTitle: (id: number, title: string) => void;
}

const COLOR_HEX: Record<string, string> = {
  black: "#2a2a2a",
  brown: "#6B4226",
  navy: "#2C3E6B",
  burgundy: "#722F37",
  forest: "#2D5016",
};

export default function AlbumCard({
  album,
  onOpen,
  onUpdateTitle,
}: AlbumCardProps) {
  const [isEd, setIsEd] = useState(false);
  const [val, setVal] = useState(album.title);
  const ref = useRef<HTMLInputElement>(null);

  const startEd = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEd(true);
    setTimeout(() => ref.current?.select(), 50);
  };

  const finishEd = () => {
    setIsEd(false);
    onUpdateTitle(album.id, val);
  };

  const coverSrc =
    album.designVariant === "B"
      ? `/cover_B_${album.design}.png`
      : `/cover_${album.design}.png`;
  const colorHex = COLOR_HEX[album.color] ?? "#2a2a2a";

  return (
    <div
      style={{
        flexShrink: 0,
        width: 280,
        display: "flex",
        flexDirection: "column",
        transition: "transform 0.2s",
      }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.transform = "translateY(-10px)")
      }
      onMouseLeave={(e) =>
        (e.currentTarget.style.transform = "translateY(0)")
      }
    >
      <div
        onClick={onOpen}
        style={{
          width: 280,
          height: 380,
          position: "relative",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Cover image */}
        <img
          src={coverSrc}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            filter: "drop-shadow(0 25px 35px rgba(0,0,0,0.8))",
          }}
          draggable={false}
          onError={(e) => {
            (e.target as HTMLElement).style.display = "none";
          }}
        />
        {/* Color overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: colorHex,
            mixBlendMode: "multiply",
            opacity: 0.2,
            pointerEvents: "none",
            borderRadius: 4,
          }}
        />
        {/* Fallback */}
        <div
          style={{
            display: "none",
            position: "absolute",
            inset: 0,
            background: "#222",
            alignItems: "center",
            justifyContent: "center",
            color: "#555",
            fontSize: 14,
            borderRadius: 6,
            boxShadow: "0 15px 35px rgba(0,0,0,0.8)",
          }}
        >
          디자인 {album.design}
        </div>
      </div>

      {/* Title */}
      <div
        onClick={startEd}
        style={{ marginTop: 20, textAlign: "center", cursor: "text" }}
      >
        {isEd ? (
          <input
            ref={ref}
            value={val}
            onChange={(e) => setVal(e.target.value)}
            onBlur={finishEd}
            onKeyDown={(e) => e.key === "Enter" && finishEd()}
            style={{
              background: "rgba(255,255,255,0.1)",
              border: "none",
              outline: "none",
              color: "#fff",
              textAlign: "center",
              width: "100%",
              padding: "4px 0",
              fontSize: 13,
              fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
            }}
          />
        ) : (
          <span
            style={{
              color: "#fff",
              fontSize: 13,
              letterSpacing: 1,
              fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
            }}
          >
            {val}
          </span>
        )}
      </div>

      {/* Color indicator dot */}
      <div style={{ display: "flex", justifyContent: "center", marginTop: 8 }}>
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: colorHex,
            boxShadow: `0 0 4px ${colorHex}60`,
          }}
        />
      </div>
    </div>
  );
}
