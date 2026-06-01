import { useState, useRef } from "react";
import { trpc } from "@/providers/trpc";
import DraggablePhoto from "./DraggablePhoto";
import { Share2, Copy, Check } from "lucide-react";

interface AlbumFullViewProps {
  albumId: number;
  albumTitle: string;
  onBack: () => void;
  onUpdateTitle?: (id: number, title: string) => void;
}

export default function AlbumFullView({
  albumId,
  albumTitle,
  onBack,
  onUpdateTitle,
}: AlbumFullViewProps) {
  const utils = trpc.useUtils();
  const { data: photos } = trpc.photo.listByAlbum.useQuery({
    albumId,
  });
  const createPhotos = trpc.photo.createMany.useMutation({
    onSuccess: () => utils.photo.listByAlbum.invalidate({ albumId }),
  });
  const reorderPhotos = trpc.photo.reorder.useMutation({
    onSuccess: () => utils.photo.listByAlbum.invalidate({ albumId }),
  });
  const enableShare = trpc.album.enableShare.useMutation({
    onSuccess: () => utils.invalidate(),
  });
  const disableShare = trpc.album.disableShare.useMutation({
    onSuccess: () => utils.invalidate(),
  });
  // 🛑 수정된 부분: shareSlug를 별도 상태로 관리
  const [shareSlug, setShareSlug] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [page, setPage] = useState(0);
  const [editMode, setEditMode] = useState(false);
  const dragFrom = useRef<number | null>(null);
  const dragTo = useRef<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState(albumTitle);

  const MAX = 60;
  const PER_PAGE = 6;
  const photoList = photos ?? [];
  const totalSpreads = Math.max(1, Math.ceil(photoList.length / PER_PAGE));

  // 💎 네가 맞춘 완벽한 수치!!
  const slots = [
    { top: "19.6%", left: "4.4%", width: "35.5%", height: "18.2%" },
    { top: "42%", left: "4.4%", width: "35.52%", height: "18.2%" },
    { top: "64.55%", left: "4.4%", width: "35.5%", height: "18.2%" },
    { top: "18.9%", left: "59.4%", width: "35.7%", height: "18.2%" },
    { top: "41.95%", left: "59.35%", width: "35.7%", height: "18.4%" },
    { top: "65%", left: "59.4%", width: "35.7%", height: "18.4%" },
  ];

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const fileArray = Array.from(files).slice(0, MAX - photoList.length);
    if (fileArray.length === 0) return;

    // Compress and upload
    const promises = fileArray.map(
      (file) =>
        new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
              const canvas = document.createElement("canvas");
              let w = img.width;
              let h = img.height;
              const MAX_SIZE = 1000;
              if (w > h && w > MAX_SIZE) {
                h *= MAX_SIZE / w;
                w = MAX_SIZE;
              } else if (h > MAX_SIZE) {
                w *= MAX_SIZE / h;
                h = MAX_SIZE;
              }
              canvas.width = w;
              canvas.height = h;
              const ctx = canvas.getContext("2d");
              ctx?.drawImage(img, 0, 0, w, h);
              resolve(canvas.toDataURL("image/jpeg", 0.8));
            };
            img.src = e.target?.result as string;
          };
          reader.readAsDataURL(file);
        })
    );

    Promise.all(promises).then((urls) => {
      createPhotos.mutate({
        albumId,
        photos: urls.map((url) => ({ url })),
      });
    });
  };

  const go = (d: number) => {
    const n = page + d;
    if (n >= 0 && n < totalSpreads) setPage(n);
  };

  const handleShare = () => {
    enableShare.mutate(
      { id: albumId },
      {
        onSuccess: (data) => {
          setShareSlug(data.slug);
        },
      }
    );
  };

  const handleDisableShare = () => {
    disableShare.mutate({ id: albumId }, {
      onSuccess: () => setShareSlug(null),
    });
  };

  const copyLink = () => {
    const slug = shareSlug;
    if (!slug) return;
    const url = `${window.location.origin}/s/${slug}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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
      {/* Back Button */}
      <button
        onClick={onBack}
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

      {/* Edit Button */}
      <button
        onClick={() => setEditMode((e) => !e)}
        style={{
          position: "absolute",
          top: 18,
          right: editMode ? 100 : 18,
          zIndex: 60,
          background: "rgba(0,0,0,0.85)",
          border: `1px solid ${editMode ? "#3a3a3a" : "#1e1e1e"}`,
          borderRadius: 6,
          color: editMode ? "#ccc" : "#555",
          padding: "8px 14px",
          cursor: "pointer",
          fontSize: 10,
          letterSpacing: 2,
        }}
      >
        {editMode ? "완료" : "편집"}
      </button>

      {/* Share Button */}
      <button
        onClick={shareSlug ? handleDisableShare : handleShare}
        style={{
          position: "absolute",
          top: 18,
          right: 18,
          zIndex: 60,
          background: "rgba(0,0,0,0.85)",
          border: `1px solid ${shareSlug ? "#3a5a3a" : "#1e1e1e"}`,
          borderRadius: 6,
          color: shareSlug ? "#8f8" : "#555",
          padding: "8px 14px",
          cursor: "pointer",
          fontSize: 10,
          letterSpacing: 2,
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <Share2 size={12} />
        {shareSlug ? "공유 중" : "공유"}
      </button>

      {/* Share Link Display */}
      {shareSlug && (
        <div
          style={{
            position: "absolute",
            top: 62,
            right: 18,
            zIndex: 60,
            background: "rgba(0,0,0,0.9)",
            border: "1px solid #2a2a2a",
            borderRadius: 6,
            padding: "8px 12px",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <span
            style={{
              color: "#888",
              fontSize: 11,
              fontFamily: "monospace",
            }}
          >
            {window.location.origin}/s/{shareSlug.slice(0, 12)}...
          </span>
          <button
            onClick={copyLink}
            style={{
              background: "none",
              border: "none",
              color: copied ? "#8f8" : "#555",
              cursor: "pointer",
              padding: 2,
            }}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
        </div>
      )}

      {/* Edit Sidebar */}
      {editMode && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            bottom: 0,
            width: 100,
            background: "rgba(4,4,4,0.96)",
            borderRight: "1px solid #141414",
            display: "flex",
            flexDirection: "column",
            gap: 8,
            padding: "64px 8px 16px",
            overflowY: "auto",
            zIndex: 55,
          }}
        >
          <div
            style={{
              color: "#282828",
              fontSize: 8,
              letterSpacing: 3,
              textTransform: "uppercase",
              textAlign: "center",
              marginBottom: 4,
            }}
          >
            순서 변경
          </div>
          {photoList.map((p, i) => (
            <div
              key={p.id}
              draggable
              onDragStart={() => {
                dragFrom.current = i;
              }}
              onDragEnter={() => {
                dragTo.current = i;
              }}
              onDragEnd={() => {
                if (
                  dragFrom.current !== null &&
                  dragTo.current !== null &&
                  dragFrom.current !== dragTo.current
                ) {
                  const newOrder = [...photoList];
                  const [m] = newOrder.splice(dragFrom.current, 1);
                  newOrder.splice(dragTo.current, 0, m);
                  reorderPhotos.mutate({
                    albumId,
                    photoIds: newOrder.map((p) => p.id),
                  });
                }
                dragFrom.current = null;
                dragTo.current = null;
              }}
              onDragOver={(e) => e.preventDefault()}
              style={{
                width: "100%",
                aspectRatio: "4/3",
                overflow: "hidden",
                borderRadius: 3,
                border: "1px solid #1a1a1a",
                cursor: "grab",
                position: "relative",
                flexShrink: 0,
                background: "#111",
              }}
            >
              <img
                src={p.url}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  pointerEvents: "none",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 2,
                  right: 4,
                  fontSize: 9,
                  color: "rgba(255,255,255,0.6)",
                  background: "rgba(0,0,0,0.6)",
                  padding: "1px 4px",
                  borderRadius: 2,
                  fontFamily: "monospace",
                }}
              >
                {i + 1}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Title */}
      <div style={{ position: "absolute", top: 30, zIndex: 10 }}>
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            onUpdateTitle?.(albumId, e.target.value);
          }}
          style={{
            background: "transparent",
            border: "none",
            borderBottom: "1px solid #333",
            color: "#ccc",
            fontSize: 15,
            textAlign: "center",
            paddingBottom: 4,
            outline: "none",
            letterSpacing: 2,
            width: 200,
          }}
          placeholder="앨범 제목"
        />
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
            transition: "background 0.2s",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.background = "rgba(255,255,255,0.15)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = "rgba(255,255,255,0.05)")
          }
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
            transition: "background 0.2s",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.background = "rgba(255,255,255,0.15)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = "rgba(255,255,255,0.05)")
          }
        >
          ›
        </button>
      )}

      {/* Photo Upload */}
      {photoList.length < MAX && (
        <>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            style={{ display: "none" }}
            onChange={(e) => handleFiles(e.target.files)}
          />
          <button
            onClick={() => fileRef.current?.click()}
            style={{
              position: "absolute",
              bottom: 30,
              right: 30,
              background: "#fff",
              border: "none",
              borderRadius: 20,
              color: "#000",
              padding: "10px 20px",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: "bold",
              boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            }}
          >
            + 사진 추가 ({photoList.length}/{MAX})
          </button>
        </>
      )}
    </div>
  );
}
