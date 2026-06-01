import { useState, useRef } from "react";

interface DraggablePhotoProps {
  src: string;
  initialPos?: { x: number; y: number };
  initialZoom?: number;
}

export default function DraggablePhoto({
  src,
  initialPos = { x: 0, y: 0 },
  initialZoom = 1,
}: DraggablePhotoProps) {
  const [pos, setPos] = useState(initialPos);
  const [zoom, setZoom] = useState(initialZoom);
  const drag = useRef({
    active: false,
    startX: 0,
    startY: 0,
    curX: 0,
    curY: 0,
  });

  const down = (e: React.MouseEvent | React.TouchEvent) => {
    drag.current.active = true;
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    drag.current.startX = clientX;
    drag.current.startY = clientY;
    drag.current.curX = pos.x;
    drag.current.curY = pos.y;
  };

  const move = (e: React.MouseEvent | React.TouchEvent) => {
    if (!drag.current.active) return;
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    setPos({
      x: drag.current.curX + (clientX - drag.current.startX),
      y: drag.current.curY + (clientY - drag.current.startY),
    });
  };

  const up = () => {
    drag.current.active = false;
  };

  const wheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomSpeed = 0.05;
    let newZoom = e.deltaY < 0 ? zoom + zoomSpeed : zoom - zoomSpeed;
    newZoom = Math.max(1, Math.min(newZoom, 3));
    setZoom(newZoom);
  };

  return (
    <img
      src={src}
      onMouseDown={down}
      onMouseMove={move}
      onMouseUp={up}
      onMouseLeave={up}
      onTouchStart={down}
      onTouchMove={move}
      onTouchEnd={up}
      onWheel={wheel}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition: `calc(50% + ${pos.x}px) calc(50% + ${pos.y}px)`,
        transform: `scale(${zoom})`,
        transition: "transform 0.1s ease-out",
        cursor: "grab",
        userSelect: "none",
        touchAction: "none",
      }}
      draggable={false}
    />
  );
}
