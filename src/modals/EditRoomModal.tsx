import { useCallback, useState, type FormEvent } from "react";
import { AdminActionDialog } from "../components/common/AdminActionDialog";
import { useAdminAction } from "../components/common/useAdminAction";
import { RoomImageEditor } from "../components/rooms/RoomImageEditor";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { getRoomDetail, updateRoom } from "../services/roomService";
import type { RoomDetailResponse, UpdateRoomResponse } from "../types/room";

export function EditRoomModal({ id, onClose, onSaved, onGalleryReload }: {
  id: number;
  onClose: () => void;
  onSaved: (room: UpdateRoomResponse) => void;
  onGalleryReload: (room: RoomDetailResponse) => void;
}) {
  const load = useCallback(() => getRoomDetail(id), [id]);
  const action = useAdminAction(load, "Không tải được chi tiết phòng.");
  const room = action.record;
  const [imageBusy, setImageBusy] = useState(false);
  const [draft, setDraft] = useState<{ price?: string; maxOccupancy?: string; description?: string }>({});
  const occupants = room?.tenants?.length ?? 0;
  const minimum = Math.max(1, occupants);
  const price = draft.price ?? String(room?.price ?? "");
  const capacity = draft.maxOccupancy ?? String(room?.maxOccupancy ?? "");
  const description = draft.description ?? room?.description ?? "";
  const descriptionText = room
    ? `Phòng ${room.roomNumber} · ${room.status === "Occupied" ? "Đã thuê" : "Trống"}`
    : "Cập nhật giá thuê, sức chứa và mô tả phòng.";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!room || imageBusy) return;

    void action.run(async () => {
      const saved = await updateRoom(room.id, { price: Number(price), maxOccupancy: Number(capacity), description });
      onSaved(saved);
    }, "Không lưu được thông tin phòng.");
  }

  return (
    <AdminActionDialog {...action} title="Sửa phòng" description={descriptionText} onClose={onClose}
      onSubmit={submit} blocked={!room || imageBusy} closeDisabled={imageBusy} contentClassName="sm:max-w-2xl"
      submitLabel="Lưu thông tin phòng">
      {room && (
        <>
          <label className="block space-y-1 text-sm">
            <span>Giá thuê mỗi tháng (₫)</span>
            <Input type="number" step="any" required value={price} onChange={(event) => {
              const input = event.currentTarget;
              input.setCustomValidity(input.value && input.valueAsNumber <= 0 ? "Giá phòng phải lớn hơn 0." : "");
              setDraft({ ...draft, price: input.value });
            }} />
          </label>
          <label className="block space-y-1 text-sm">
            <span>Sức chứa</span>
            <Input type="number" min={minimum} max={2147483647} step={1} required value={capacity}
              onChange={(event) => setDraft({ ...draft, maxOccupancy: event.target.value })} />
            <span className="block text-neutral-600">{occupants} người đang thuê. Sức chứa tối thiểu là {minimum}.</span>
          </label>
          <label className="block space-y-1 text-sm">
            <span>Mô tả</span>
            <Textarea rows={3} value={description}
              onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
          </label>
          <RoomImageEditor room={room} disabled={action.loading || action.saving || !!action.loadError}
            onBusyChange={setImageBusy} onGalleryReload={onGalleryReload} />
        </>
      )}
    </AdminActionDialog>
  );
}
