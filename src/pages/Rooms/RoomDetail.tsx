import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Home, Users, FileText, Receipt, DollarSign, ChevronLeft, ChevronRight, X, ImageOff } from "lucide-react";
import { useEffect, useState } from "react";
import { apiError } from "../../api/apiError";
import { Button } from "../../components/ui/button";
import { getRoomDetail } from "../../services/roomService";
import type { RoomDetailModel, RoomDetailResponse } from "../../types/room";
import { CreateContractModal } from "../../modals/CreateContractModal";
import { EditRoomModal } from "../../modals/EditRoomModal";
import { normalizeRoomImages } from "../../types/roomImages";

function roomDisplayImages(room: RoomDetailResponse) {
  return normalizeRoomImages(room.imageItems ?? room.images, room.mainImage);
}

export default function RoomDetail() {
  const { id } = useParams();
  if (!id) return <p className="p-8">Không tìm thấy phòng.</p>;
  return <RoomDetailScreen key={id} id={id} />;
}

function RoomDetailScreen({ id }: { id: string }) {
  const [room, setRoom] = useState<RoomDetailModel | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0); // ✅ thêm
  const [showImageViewer, setShowImageViewer] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false); // tạo hơp đồng ngay từ trang chi tiết phòng
  useEffect(() => {
    let current = true;

    const fetchData = async () => {
      const r = await getRoomDetail(id);
      const mapped: RoomDetailModel = {
        id: r.id,
        roomNumber: r.roomNumber,
        price: r.price,
        maxOccupancy: r.maxOccupancy,
        description: r.description,
        images: roomDisplayImages(r),
        status: r.status,
        contract: r.primaryTenant && r.contractStartDate && r.activeContractId
          ? {
            id: r.activeContractId,
            roomNumber: r.roomNumber,
            roomPrice: r.price,
            tenants: r.tenants || [],
            primaryTenant: r.primaryTenant,
            startDate: r.contractStartDate,
            endDate: r.contractEndDate ?? null,
            isActive: true
          }
          : null,
        bills: (r.bills || []).map((bill) => {
          let monthYear: string;
          if (bill.month && bill.year && bill.month > 0 && bill.year > 0) {
            monthYear = `${bill.month.toString().padStart(2, '0')}/${bill.year}`;
          } else {
            const date = new Date(bill.createdAt);
            const month = (date.getMonth() + 1).toString().padStart(2, '0');
            const year = date.getFullYear();
            monthYear = `${month}/${year}`;
          }
          return {
            ...bill,
            monthYear,
            status: bill.status === 'Paid' ? 'Paid' : 'Unpaid'
          };
        })
      };

      if (current) {
        setRoom(mapped);
        setCurrentImageIndex(0);
        setError(null);
      }
    };

    void fetchData().catch((failure: unknown) => {
      if (current) setError(apiError(failure, "Không tải được chi tiết phòng."));
    });
    return () => { current = false; };
  }, [id]);

  // ✅ Slideshow tự động mỗi 3s
  useEffect(() => {
    if (!room?.images?.length || room.images.length <= 1 || showImageViewer || showEditModal) return;

    const interval = setInterval(() => {
      setCurrentImageIndex((prev) =>
        prev === room.images.length - 1 ? 0 : prev + 1
      );
    }, 3000);

    return () => clearInterval(interval); // cleanup khi unmount
  }, [room?.images, showImageViewer, showEditModal]);

  const handlePreviousImage = () => {
    if (!room?.images.length) return;

    setCurrentImageIndex((prev) =>
      prev === 0 ? room.images.length - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    if (!room?.images.length) return;

    setCurrentImageIndex((prev) =>
      prev === room.images.length - 1 ? 0 : prev + 1
    );
  };

  if (error) return <p className="p-8 text-red-700" role="alert">{error}</p>;
  if (!room) return <p className="p-8" role="status">Đang tải chi tiết phòng…</p>;
  const currentImage = room.images[currentImageIndex]?.imageUrl;

  return (
    <div className="p-8">

      {/* BACK */}
      <Link
        to="/rooms"
        className="inline-flex items-center gap-2 text-neutral-600 hover:text-neutral-900 mb-6 transition-colors"
      >
        <ArrowLeft size={18} />
        Quay lại danh sách
      </Link>

      {/* ✅ SLIDESHOW */}
      <div className="mb-8 rounded-lg overflow-hidden border border-neutral-200 relative h-80">
        {currentImage ? (
          <button type="button" onClick={() => setShowImageViewer(true)}
            className="block h-full w-full cursor-zoom-in" aria-label="Xem ảnh phòng">
            <img src={currentImage} alt={`Phòng ${room.roomNumber}`}
              className="w-full h-full object-cover transition-opacity duration-500" />
          </button>
        ) : (
          <div className="flex h-full items-center justify-center gap-2 bg-neutral-100 text-sm text-neutral-600">
            <ImageOff size={18} aria-hidden="true" /> Phòng chưa có ảnh.
          </div>
        )}
        {room.images.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePreviousImage}
              className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-white/85 text-neutral-900 shadow-sm transition-colors hover:bg-white"
              aria-label="Ảnh trước"
            >
              <ChevronLeft size={22} />
            </button>
            <button
              type="button"
              onClick={handleNextImage}
              className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-white/85 text-neutral-900 shadow-sm transition-colors hover:bg-white"
              aria-label="Ảnh sau"
            >
              <ChevronRight size={22} />
            </button>
          </>
        )}
        {/* Dots — chỉ hiện khi có nhiều hơn 1 ảnh */}
        {room.images.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
            {room.images.map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-colors duration-300 ${i === currentImageIndex ? "bg-white" : "bg-white/50"
                  }`}
              />
            ))}
          </div>
        )}
      </div>

      {showImageViewer && currentImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowImageViewer(false)}
        >
          <button
            type="button"
            onClick={() => setShowImageViewer(false)}
            className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
            aria-label="Đóng ảnh"
          >
            <X size={22} />
          </button>

          {room.images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handlePreviousImage();
              }}
              className="absolute left-4 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
              aria-label="Ảnh trước"
            >
              <ChevronLeft size={26} />
            </button>
          )}

          <img
            src={currentImage}
            alt={`Phòng ${room.roomNumber}`}
            className="max-h-[90vh] max-w-[92vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />

          {room.images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleNextImage();
              }}
              className="absolute right-4 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
              aria-label="Ảnh sau"
            >
              <ChevronRight size={26} />
            </button>
          )}
        </div>
      )}

      {/* TITLE */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-2">
          <h2 className="text-neutral-900">Phòng {room.roomNumber}</h2>
          <div className={`px-3 py-1 rounded border text-sm font-medium ${room.status === "Occupied"
            ? "bg-green-50 text-green-700 border-green-200"
            : "bg-blue-50 text-blue-700 border-blue-200"
            }`}>
            {room.status === "Occupied" ? "Đã thuê" : "Trống"}
          </div>
          <Button type="button" variant="outline" onClick={() => { setSuccess(null); setShowEditModal(true); }}>
            Sửa phòng
          </Button>
        </div>
        <p className="text-neutral-600">{room.description}</p>
        {success && <p role="status" className="mt-2 text-sm text-green-700">{success}</p>}
      </div>

      {/* INFO */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg border border-neutral-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Home size={20} className="text-blue-600" />
            </div>
            <div className="text-sm text-neutral-600">Sức chứa</div>
          </div>
          <div className="text-2xl font-semibold text-neutral-900">
            {room.maxOccupancy} người
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-neutral-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-amber-50 rounded-lg">
              <DollarSign size={20} className="text-amber-600" />
            </div>
            <div className="text-sm text-neutral-600">Giá thuê</div>
          </div>
          <div className="text-2xl font-semibold text-neutral-900">
            {room.price.toLocaleString('vi-VN')}₫
          </div>
          <div className="text-sm text-neutral-600 mt-1">/ tháng</div>
        </div>

        {room.contract && (
          <div className="bg-white p-6 rounded-lg border border-neutral-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-purple-50 rounded-lg">
                <Users size={20} className="text-purple-600" />
              </div>
              <div className="text-sm text-neutral-600">Số người đang ở</div>
            </div>
            <div className="text-2xl font-semibold text-neutral-900">
              {room.contract.tenants.length} người
            </div>
          </div>
        )}
      </div>

      {/* CONTRACT */}
      {room.contract ? (
        <>
          <div className="bg-white p-6 rounded-lg border border-neutral-200 mb-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FileText size={20} className="text-neutral-900" />
                <h3 className="text-neutral-900">Hợp đồng hiện tại</h3>
              </div>
              <Link
                to={`/contracts/${room.contract.id}`}
                className="text-sm text-neutral-900 hover:underline"
              >
                Xem chi tiết
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-6">
              <div>
                <div className="text-sm text-neutral-600 mb-1">Khách thuê chính</div>
                <div className="font-medium text-neutral-900">{room.contract.primaryTenant.name}</div>
                <div className="text-sm text-neutral-600 mt-1">{room.contract.primaryTenant.phone}</div>
              </div>
              <div>
                <div className="text-sm text-neutral-600 mb-1">Thời hạn hợp đồng</div>
                <div className="text-sm text-neutral-900">
                  {new Date(room.contract.startDate).toLocaleDateString('vi-VN')} -{" "}
                  {room.contract.endDate
                    ? new Date(room.contract.endDate).toLocaleDateString('vi-VN')
                    : 'Không xác định'}
                </div>
              </div>
              <div>
                <div className="text-sm text-neutral-600 mb-1">Số người thuê</div>
                <div className="font-medium text-neutral-900">{room.contract.tenants.length} người</div>
              </div>
            </div>
          </div>

          {/* Bills History */}
          <div className="bg-white rounded-lg border border-neutral-200">
            <div className="p-6 border-b border-neutral-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt size={20} className="text-neutral-900" />
                <h3 className="text-neutral-900">Hóa đơn gần đây</h3>
              </div>
              <Link to="/bills" className="text-sm text-neutral-900 hover:underline">
                Xem tất cả
              </Link>
            </div>

            <div className="divide-y divide-neutral-100">
              {room.bills.map((bill) => (
                <div key={bill.id} className="p-6 flex items-center justify-between">
                  <div>
                    <div className="font-medium text-neutral-900 mb-1">Tháng {bill.monthYear}</div>
                  </div>
                  <div className="text-right flex items-center gap-4">
                    <div className="font-semibold text-neutral-900">
                      {bill.total.toLocaleString('vi-VN')}₫
                    </div>
                    <div className={`inline-flex px-2 py-1 rounded border text-xs font-medium ${bill.status === "Paid"
                        ? "border-green-200 bg-green-50 text-green-700"
                        : "border-amber-200 bg-amber-50 text-amber-700"
                      }`}>
                      {bill.status === "Paid" ? "Đã thanh toán" : "Chưa thanh toán"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white p-12 rounded-lg border border-neutral-200 text-center">
          <div className="text-neutral-400 mb-2">
            <Home size={48} className="mx-auto" />
          </div>
          <h3 className="text-neutral-900 mb-2">Phòng trống</h3>
          <p className="text-neutral-600 mb-6">Phòng này hiện chưa có hợp đồng thuê</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors"
          >
            Tạo hợp đồng mới
          </button>
        </div>
      )}
      <CreateContractModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
      />
      {showEditModal && (
        <EditRoomModal key={room.id} id={room.id} onClose={() => setShowEditModal(false)} onGalleryReload={(fresh) => {
          setRoom((current) => current?.id === fresh.id ? { ...current, images: roomDisplayImages(fresh) } : current);
          setCurrentImageIndex(0);
        }} onSaved={(saved) => {
          setRoom((current) => current?.id === saved.id
            ? { ...current, ...saved, contract: current.contract && { ...current.contract, roomPrice: saved.price } }
            : current);
          setShowEditModal(false);
          setSuccess("Đã lưu thông tin phòng.");
        }} />
      )}
    </div>

  );
}
