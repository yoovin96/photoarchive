import { useState } from "react";

/* ── Configuration ── */
const DESIGNS = [
  { id: 1, variant: "A", src: "/cover_1.png" },
  { id: 2, variant: "A", src: "/cover_2.png" },
  { id: 3, variant: "A", src: "/cover_3.png" },
  { id: 4, variant: "A", src: "/cover_4.png" },
  { id: 5, variant: "A", src: "/cover_5.png" },
  { id: 1, variant: "B", src: "/cover_B_1.png" },
  { id: 2, variant: "B", src: "/cover_B_2.png" },
  { id: 3, variant: "B", src: "/cover_B_3.png" },
  { id: 4, variant: "B", src: "/cover_B_4.png" },
  { id: 5, variant: "B", src: "/cover_B_5.png" },
];

const COLORS = [
  { key: "black",     label: "블랙",     hex: "#2a2a2a" },
  { key: "brown",     label: "브라운",   hex: "#6B4226" },
  { key: "navy",      label: "네이비",   hex: "#2C3E6B" },
  { key: "burgundy",  label: "버걸리",   hex: "#722F37" },
  { key: "forest",    label: "포레스트", hex: "#2D5016" },
];

interface AlbumModalProps {
  onSelect: (design: number, variant: string, color: string) => void;
  onClose: () => void;
}

export default function AlbumModal({ onSelect, onClose }: AlbumModalProps) {
  const [selectedDesign, setSelectedDesign] = useState<number | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<string>("A");
  const [selectedColor, setSelectedColor] = useState<string>("black");

  const activeDesign = DESIGNS.find(
    (d) => d.id === selectedDesign && d.variant === selectedVariant
  );
  const activeColor = COLORS.find((c) => c.key === selectedColor);

  const handleCreate = () => {
    if (selectedDesign === null) return;
    onSelect(selectedDesign, selectedVariant, selectedColor);
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.88)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 200,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#121212",
          border: "1px solid #222",
          borderRadius: 16,
          padding: "36px 32px",
          width: 420,
          maxWidth: "92vw",
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: "0 25px 60px rgba(0,0,0,0.95)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Title */}
        <div
          style={{
            color: "#777",
            fontSize: 10,
            letterSpacing: 5,
            textTransform: "uppercase",
            textAlign: "center",
            marginBottom: 8,
            fontFamily: "sans-serif",
          }}
        >
          새 앨범 만들기
        </div>

        {/* ── Step 1: Design Selection ── */}
        <div
          style={{
            color: "#555",
            fontSize: 11,
            textAlign: "center",
            marginBottom: 16,
            marginTop: 8,
          }}
        >
          1. 디자인을 선택하세요
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(5, 1fr)",
            gap: 14,
            marginBottom: 6,
          }}
        >
          {DESIGNS.slice(0, 5).map((d) => (
            <DesignCircle
              key={`A-${d.id}`}
              src={d.src}
              selected={selectedDesign === d.id && selectedVariant === "A"}
              onClick={() => {
                setSelectedDesign(d.id);
                setSelectedVariant("A");
              }}
            />
          ))}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(5, 1fr)",
            gap: 14,
            marginBottom: 24,
          }}
        >
          {DESIGNS.slice(5).map((d) => (
            <DesignCircle
              key={`B-${d.id}`}
              src={d.src}
              selected={selectedDesign === d.id && selectedVariant === "B"}
              onClick={() => {
                setSelectedDesign(d.id);
                setSelectedVariant("B");
              }}
            />
          ))}
        </div>

        {/* ── Step 2: Color Selection ── */}
        {selectedDesign !== null && (
          <>
            <div
              style={{
                width: "100%",
                height: 1,
                background: "#1e1e1e",
                marginBottom: 20,
              }}
            />
            <div
              style={{
                color: "#555",
                fontSize: 11,
                textAlign: "center",
                marginBottom: 14,
              }}
            >
              2. 앨범 컬러를 선택하세요
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: 14,
                marginBottom: 24,
              }}
            >
              {COLORS.map((c) => (
                <button
                  key={c.key}
                  onClick={() => setSelectedColor(c.key)}
                  title={c.label}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    background: c.hex,
                    border:
                      selectedColor === c.key
                        ? "2px solid #fff"
                        : "2px solid transparent",
                    cursor: "pointer",
                    transition: "all 0.15s",
                    boxShadow:
                      selectedColor === c.key
                        ? "0 0 0 3px rgba(255,255,255,0.15)"
                        : "none",
                    position: "relative",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.transform = "scale(1.15)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.transform = "scale(1)")
                  }
                />
              ))}
            </div>

            {/* ── Preview ── */}
            <div
              style={{
                width: "100%",
                height: 1,
                background: "#1e1e1e",
                marginBottom: 20,
              }}
            />
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 20,
                marginBottom: 24,
              }}
            >
              <div
                style={{
                  width: 100,
                  height: 140,
                  borderRadius: 8,
                  overflow: "hidden",
                  position: "relative",
                  boxShadow: `0 12px 30px ${activeColor?.hex}40`,
                  border: `1px solid ${activeColor?.hex}30`,
                  transition: "all 0.3s ease",
                }}
              >
                {activeDesign && (
                  <img
                    src={activeDesign.src}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      display: "block",
                    }}
                  />
                )}
                {/* Color overlay */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: activeColor?.hex,
                    mixBlendMode: "multiply",
                    opacity: 0.25,
                    transition: "all 0.3s ease",
                    pointerEvents: "none",
                  }}
                />
              </div>
              <div style={{ color: "#666", fontSize: 12 }}>
                <div style={{ marginBottom: 4 }}>
                  디자인 {selectedDesign}·{selectedVariant}
                </div>
                <div style={{ color: activeColor?.hex, fontWeight: "bold" }}>
                  {activeColor?.label}
                </div>
              </div>
            </div>
          </>
        )}

        {/* ── Actions ── */}
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: "12px",
              background: "none",
              border: "1px solid #2a2a2a",
              borderRadius: 8,
              color: "#666",
              cursor: "pointer",
              fontSize: 12,
              letterSpacing: 1,
            }}
          >
            취소
          </button>
          <button
            onClick={handleCreate}
            disabled={selectedDesign === null}
            style={{
              flex: 1,
              padding: "12px",
              background: selectedDesign !== null ? "#fff" : "#222",
              border: "none",
              borderRadius: 8,
              color: selectedDesign !== null ? "#000" : "#555",
              cursor:
                selectedDesign !== null ? "pointer" : "not-allowed",
              fontSize: 12,
              letterSpacing: 1,
              fontWeight: "bold",
              transition: "all 0.2s",
            }}
          >
            앨범 만들기
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Sub-component: Design Circle ── */
function DesignCircle({
  src,
  selected,
  onClick,
}: {
  src: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        width: 56,
        height: 56,
        borderRadius: "50%",
        border: selected ? "2px solid #fff" : "2px solid #222",
        cursor: "pointer",
        transition: "all 0.15s",
        overflow: "hidden",
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 0,
        background: "#1a1a1a",
        boxShadow: selected
          ? "0 0 0 3px rgba(255,255,255,0.1)"
          : "none",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "scale(1.1)";
        if (!selected) e.currentTarget.style.borderColor = "#444";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "scale(1)";
        if (!selected) e.currentTarget.style.borderColor = "#222";
      }}
    >
      <img
        src={src}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
          transform: "scale(1.15)",
        }}
        draggable={false}
        onError={(e) => {
          (e.target as HTMLElement).style.display = "none";
        }}
      />
    </button>
  );
}
