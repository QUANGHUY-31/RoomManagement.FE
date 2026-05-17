import * as Dialog from "@radix-ui/react-dialog";
import { X, AlertTriangle, Trash2 } from "lucide-react";

interface DeleteRoomModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  room: {
    id: number;
    roomNumber: string;
    status: "Occupied" | "Empty";
  } | null;
  onConfirm: () => void;
}
interface DeleteRoomModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  room: {
    id: number;
    roomNumber: string;
    status: "Occupied" | "Empty";
  } | null;
  onConfirm: () => void;
  loading?: boolean; // 🔥 thêm
}

export function DeleteRoomModal({
  loading,
  open,
  onOpenChange,
  room,
  onConfirm,
}: DeleteRoomModalProps) {
  // ❗ không render nếu chưa có room
  if (!room) return null;

  const handleConfirm = () => {
    onConfirm();
    onOpenChange(false);
  };

  const isOccupied = room.status === "Occupied";

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        {/* Overlay */}
        <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm" />

        {/* Modal */}
        <Dialog.Content className="fixed top-1/2 left-1/2 w-full max-w-md -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl">
          <div className="p-6">

            {/* HEADER */}
            <div className="flex items-start gap-4 mb-6">
              <div className="p-3 bg-red-50 rounded-full">
                <AlertTriangle size={24} className="text-red-600" />
              </div>

              <div className="flex-1">
                <Dialog.Title className="text-lg font-semibold text-neutral-900 mb-1">
                  Xác nhận xóa phòng
                </Dialog.Title>
                <Dialog.Description className="text-sm text-neutral-600">
                  Bạn có chắc chắn muốn xóa phòng này không? Hành động này không thể hoàn tác.
                </Dialog.Description>
              </div>

              <Dialog.Close className="p-2 hover:bg-neutral-100 rounded-lg transition-colors">
                <X size={20} />
              </Dialog.Close>
            </div>

            {/* ROOM INFO */}
            <div className="bg-neutral-50 p-4 rounded-lg mb-6">
              <div className="text-sm text-neutral-600 mb-1">
                Phòng sẽ bị xóa:
              </div>

              <div className="text-lg font-semibold text-neutral-900">
                Phòng {room.roomNumber}
              </div>

              <div className="text-sm text-neutral-600 mt-2">
                Trạng thái: {isOccupied ? "Đã thuê" : "Trống"}
              </div>
            </div>

            {/* WARNING */}
            {isOccupied && (
              <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg mb-6">
                <div className="flex items-start gap-2">
                  <AlertTriangle
                    size={16}
                    className="text-amber-600 mt-0.5"
                  />
                  <div className="text-sm text-amber-800">
                    <strong>Cảnh báo:</strong> Phòng này đang được thuê.
                    Vui lòng kết thúc hợp đồng trước khi xóa.
                  </div>
                </div>
              </div>
            )}

            {/* ACTIONS */}
            <div className="flex gap-3 justify-end">
              <Dialog.Close asChild>
                <button className="px-4 py-2 text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors">
                  Hủy
                </button>
              </Dialog.Close>

              <button
                onClick={handleConfirm}
                disabled={isOccupied || loading} // 🔥 disable nếu đang thuê hoặc đang xóa
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Trash2 size={18} />
                {loading ? "Đang xóa..." : "Xóa phòng"} 
              </button>
            </div>

          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}