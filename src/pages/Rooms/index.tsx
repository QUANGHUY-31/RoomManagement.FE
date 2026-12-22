import { Link } from "react-router-dom";
import { ImageOff, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { AddRoomModal } from "../../modals/AddRoomModal";
import { DeleteRoomModal } from "../../modals/DeleteRoomModal";
import { getRooms, deleteRoom } from "../../services/roomService";
import type { Room, RoomListResponse } from "../../types/room";
import { getMainRoomImage } from "../../types/roomImages";

export default function Rooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [filter, setFilter] = useState<"all" | "occupied" | "vacant">("all");
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [roomToDelete, setRoomToDelete] = useState<Room | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchRooms = () => {
    getRooms().then((data: RoomListResponse[]) => {
      const mapped: Room[] = data.map((r) => ({
        id: r.id,
        roomNumber: r.roomNumber,
        price: r.price,
        maxOccupancy: r.maxOccupancy,
        description: r.description,
        status: r.status,
        image: getMainRoomImage(r.mainImage, r.images),
      }));
      setRooms(mapped);
    });
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const filteredRooms = rooms.filter((room) => {
    const matchesFilter =
      filter === "all" ||
      (filter === "occupied" && room.status === "Occupied") ||
      (filter === "vacant" && room.status === "Empty");

    const matchesSearch =
      room.roomNumber.includes(search) ||
      room.description?.toLowerCase().includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const handleDeleteClick = (e: React.MouseEvent, room: Room) => {
    e.preventDefault();
    setRoomToDelete(room);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!roomToDelete) return;
    try {
      setDeleting(true);
      await deleteRoom(roomToDelete.id);
      setRooms((prev) => prev.filter((r) => r.id !== roomToDelete.id));
      setRoomToDelete(null);
      setShowDeleteModal(false);
      alert("Xóa phòng thành công");
    } catch (err) {
      console.error(err);
      alert("Xóa thất bại");
    } finally {
      setDeleting(false);
    }
  };

  const statusColor = (status: string) =>
    status === "Occupied"
      ? "bg-green-50 text-green-700 border-green-200"
      : "bg-blue-50 text-blue-700 border-blue-200";

  return (
    <div className="p-8">
      {/* HEADER */}
      <div className="flex justify-between mb-8">
        <div>
          <h2>Danh sách phòng</h2>
          <p>{filteredRooms.length} phòng</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-neutral-900 text-white rounded-lg"
        >
          <Plus size={18} />
          Thêm phòng
        </button>
      </div>

      {/* FILTER */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex gap-2">
          {(["all", "occupied", "vacant"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === f
                  ? "bg-neutral-900 text-white"
                  : "bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-50"
              }`}
            >
              {f === "all" ? "Tất cả" : f === "occupied" ? "Đã thuê" : "Trống"}
            </button>
          ))}
        </div>

        <div className="flex-1 max-w-md relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Tìm theo số phòng hoặc tên khách..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
          />
        </div>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-4 gap-4">
        {filteredRooms.map((room) => (
          <div
            key={room.id}
            className="bg-white rounded-lg border border-neutral-200 hover:border-neutral-900 transition-all overflow-hidden group relative"
          >
            <Link to={`/rooms/${room.id}`}>
              <div className="aspect-[4/3] overflow-hidden bg-neutral-100 relative">
                {room.image ? (
                  <img src={room.image} alt={`Phòng ${room.roomNumber}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="flex h-full items-center justify-center gap-2 text-sm text-neutral-600">
                    <ImageOff size={17} aria-hidden="true" /> Chưa có ảnh
                  </div>
                )}
                <div className={`absolute top-3 right-3 px-2 py-1 rounded border text-xs font-medium backdrop-blur-sm ${statusColor(room.status)}`}>
                  {room.status === "Occupied" ? "Đã thuê" : "Trống"}
                </div>
              </div>

              <div className="p-4">
                <div className="text-lg font-semibold text-neutral-900 mb-1">
                  Phòng {room.roomNumber}
                </div>
                <div className="text-sm text-neutral-600 mb-3 line-clamp-1">
                  {room.description}
                </div>
                <div className="space-y-1 text-sm text-neutral-600">
                  <div>Tối đa {room.maxOccupancy} người</div>
                  <div className="font-semibold text-neutral-900">
                    {room.price.toLocaleString("vi-VN")}₫/tháng
                  </div>
                </div>
              </div>
            </Link>

            <button
              onClick={(e) => handleDeleteClick(e, room)}
              className="absolute top-3 left-3 p-2 bg-white/90 backdrop-blur-sm rounded-lg border border-neutral-200 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 hover:border-red-200"
              title="Xóa phòng"
            >
              <Trash2 size={16} className="text-neutral-700 hover:text-red-600" />
            </button>
          </div>
        ))}
      </div>

      {/* MODALS */}
      <AddRoomModal
        open={showAddModal}
        onOpenChange={setShowAddModal}
        onSuccess={fetchRooms}
      />
      <DeleteRoomModal
        open={showDeleteModal}
        onOpenChange={setShowDeleteModal}
        room={roomToDelete}
        onConfirm={handleConfirmDelete}
        loading={deleting}
      />
    </div>
  );
}
