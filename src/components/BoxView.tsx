import { useRef, useState } from "react";
import { trpc } from "@/providers/trpc";
import BoxCard from "./BoxCard";
import { Search, LogOut, Plus, ImagePlus } from "lucide-react";

interface BoxViewProps {
  onOpenBox: (id: number) => void;
  onSearch: () => void;
}

export default function BoxView({ onOpenBox, onSearch }: BoxViewProps) {
  const utils = trpc.useUtils();
  const { data: boxes, isLoading } = trpc.box.list.useQuery();
  const createBox = trpc.box.create.useMutation({
    onSuccess: () => utils.box.list.invalidate(),
  });
  const updateBox = trpc.box.update.useMutation({
    onSuccess: () => utils.box.list.invalidate(),
  });
  const { logout } = useLogout();

  const fileRef = useRef<HTMLInputElement>(null);
  const [boxImage, setBoxImage] = useState("/box.png");
  const [bgImage] = useState("/bg_box.png");

  const handleAddBox = () => {
    const year = new Date().getFullYear();
    const count = boxes?.length ?? 0;
    createBox.mutate({
      label: String(year + count),
      boxImage,
      bgImage,
      ox: Math.floor(Math.random() * 100 - 50),
    });
  };

  const handleLabelChange = (id: number, label: string) => {
    updateBox.mutate({ id, label });
  };

  const handleBoxImgChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = (r) => {
      const result = r.target?.result as string;
      setBoxImage(result);
    };
    reader.readAsDataURL(f);
  };

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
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

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        overflowY: "auto",
        backgroundImage: `url('${bgImage}')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      }}
    >
      {/* Header */}
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          width: "100%",
          padding: "20px 28px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "linear-gradient(to bottom,#000 65%,transparent)",
        }}
      >
        <span
          style={{
            color: "#888",
            fontSize: 10,
            letterSpacing: 5,
            textTransform: "uppercase",
            fontFamily: "sans-serif",
          }}
        >
          Archive
        </span>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button
            onClick={onSearch}
            title="검색"
            style={{
              width: 30,
              height: 30,
              borderRadius: "50%",
              background: "none",
              border: "1px solid #1e1e1e",
              color: "#555",
              fontSize: 14,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.15s",
            }}
          >
            <Search size={14} />
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            title="상자 이미지 변경"
            style={{
              width: 30,
              height: 30,
              borderRadius: "50%",
              background: "none",
              border: "1px solid #1e1e1e",
              color: "#555",
              fontSize: 14,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.15s",
            }}
          >
            <ImagePlus size={14} />
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={handleBoxImgChange}
          />
          <button
            onClick={handleAddBox}
            style={{
              width: 30,
              height: 30,
              borderRadius: "50%",
              background: "none",
              border: "1px solid #1e1e1e",
              color: "#555",
              fontSize: 18,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              lineHeight: 1,
            }}
          >
            <Plus size={14} />
          </button>
          <button
            onClick={logout}
            title="로그아웃"
            style={{
              width: 30,
              height: 30,
              borderRadius: "50%",
              background: "none",
              border: "1px solid #1e1e1e",
              color: "#555",
              fontSize: 14,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>

      {/* Boxes Stack */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-end",
          minHeight: "calc(100vh - 80px)",
          paddingBottom: 70,
          paddingTop: 30,
        }}
      >
        {boxes && boxes.length > 0 ? (
          [...boxes].reverse().map((box, i) => (
            <div
              key={box.id}
              style={{ zIndex: boxes.length - i, marginTop: i === 0 ? 0 : -15 }}
            >
              <BoxCard
                box={{
                  id: box.id,
                  label: box.label,
                  ox: box.ox,
                  boxImage: box.boxImage,
                }}
                onClick={() => onOpenBox(box.id)}
                onLabel={handleLabelChange}
              />
            </div>
          ))
        ) : (
          <div style={{ color: "#444", fontSize: 13, letterSpacing: 2 }}>
            + 버튼으로 상자를 추가하세요
          </div>
        )}
      </div>
    </div>
  );
}

function useLogout() {
  const utils = trpc.useUtils();
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: async () => {
      await utils.invalidate();
      window.location.reload();
    },
  });
  return { logout: () => logoutMutation.mutate() };
}
