import { useState, useRef } from "react";

interface Box {
  id: number;
  label: string;
  ox: number;
  boxImage: string | null;
}

interface BoxCardProps {
  box: Box;
  onClick: () => void;
  onLabel: (id: number, label: string) => void;
}

export default function BoxCard({ box, onClick, onLabel }: BoxCardProps) {
  const [ed, setEd] = useState(false);
  const [v, setV] = useState(box.label);
  const ref = useRef<HTMLInputElement>(null);

  const onEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEd(true);
    setTimeout(() => ref.current?.select(), 10);
  };

  const done = () => {
    setEd(false);
    onLabel(box.id, v);
  };

  return (
    <div
      onClick={!ed ? onClick : undefined}
      style={{
        position: "relative",
        width: 300,
        height: 222,
        cursor: "pointer",
        userSelect: "none",
        transform: `translateX(${box.ox}px)`,
        filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.3))",
        transition: "filter 0.15s",
        borderRadius: 3,
        overflow: "hidden",
      }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.filter =
          "drop-shadow(0 15px 25px rgba(0,0,0,0.4)) brightness(1.05)")
      }
      onMouseLeave={(e) =>
        (e.currentTarget.style.filter =
          "drop-shadow(0 10px 20px rgba(0,0,0,0.3))")
      }
    >
      <img
        src={box.boxImage ?? "/box.png"}
        draggable={false}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
          pointerEvents: "none",
        }}
      />

      <div
        onClick={onEdit}
        style={{
          position: "absolute",
          top: "35%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "45%",
          height: "15%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "text",
          zIndex: 5,
        }}
      >
        {ed ? (
          <input
            ref={ref}
            value={v}
            onChange={(e) => setV(e.target.value)}
            onBlur={done}
            onKeyDown={(e) => e.key === "Enter" && done()}
            style={{
              background: "none",
              border: "none",
              outline: "none",
              textAlign: "center",
              width: "100%",
              fontSize: 14,
              fontFamily:
                "'Helvetica Neue', Helvetica, Arial, sans-serif",
              color: "#1a1a1a",
              fontWeight: 300,
              letterSpacing: 1,
              position: "relative",
              zIndex: 6,
            }}
          />
        ) : (
          <span
            style={{
              fontSize: 14,
              fontFamily:
                "'Helvetica Neue', Helvetica, Arial, sans-serif",
              color: "#1a1a1a",
              fontWeight: "bold",
              letterSpacing: 1,
              position: "relative",
              zIndex: 6,
            }}
          >
            {v}
          </span>
        )}
      </div>
    </div>
  );
}
