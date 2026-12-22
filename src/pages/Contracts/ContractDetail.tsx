import { useParams, Link } from "react-router-dom";
import { ArrowLeft, FileText, User, Users, Calendar, Home } from "lucide-react";
import { useEffect, useState } from "react";
import { apiError } from "../../api/apiError";
import { Button } from "../../components/ui/button";
import { EditContractTenantsModal } from "../../modals/EditContractTenantsModal";
import { EndContractModal } from "../../modals/EndContractModal";
import { getContractDetail } from "../../services/contractService";
import { getRoomDetail, getRooms } from "../../services/roomService";
import type { ContractDetailResponse } from "../../types/contract";
import type { RoomListResponse } from "../../types/room";

export default function ContractDetail() {
  const { id } = useParams();
  if (!id) return <p className="p-8">Không tìm thấy hợp đồng.</p>;
  return <ContractDetailScreen key={id} id={id} />;
}

function ContractDetailScreen({ id }: { id: string }) {
  const [detail, setDetail] = useState<ContractDetailResponse | null>(null);
  const [room, setRoom] = useState<Pick<RoomListResponse, "status" | "maxOccupancy"> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [reloading, setReloading] = useState(false);
  const [dialog, setDialog] = useState<"edit" | "end" | null>(null);

  useEffect(() => {
    let current = true;
    getContractDetail(id)
      .then(({ data }) => { if (current) setDetail(data); })
      .catch((failure: unknown) => {
        if (current) setError(apiError(failure, "Không tải được chi tiết hợp đồng."));
      });
    return () => { current = false; };
  }, [id]);

  async function refresh(roomId: number | undefined, loadRoomList: boolean) {
    setReloading(true);
    setError(null);
    try {
      const reloadRoom = async () => {
        if (loadRoomList) {
          const rooms = await getRooms();
          setRoom(rooms.find((item) => item.id === roomId) ?? null);
        } else if (roomId !== undefined) {
          setRoom(await getRoomDetail(roomId));
        }
      };
      const loads = await Promise.allSettled([getContractDetail(id).then(({ data }) => setDetail(data)), reloadRoom()]);
      const failure = loads.find((result) => result.status === "rejected");
      if (failure) setError(apiError(failure.reason, "Không tải lại được thông tin hợp đồng hoặc phòng."));
    } finally {
      setReloading(false);
    }
  }

  if (!detail) return error
    ? <p className="p-8 text-red-700" role="alert">{error}</p>
    : <p className="p-8" role="status">Đang tải hợp đồng…</p>;

  const primaryTenant = detail.primaryTenant ?? detail.tenants?.[0];
  const contract = {
    ...detail,
    roomNumber: detail.room?.roomNumber ?? "—",
    roomPrice: detail.room?.price ?? 0,
    tenants: primaryTenant
      ? [primaryTenant, ...(detail.tenants ?? []).filter((tenant) => tenant.id !== primaryTenant.id)]
      : detail.tenants ?? [],
    isActive: detail.status === "Active",
  };

  return (
    <div className="p-8">

      {/* BACK */}
      <Link to="/contracts" className="inline-flex items-center gap-2 text-neutral-600 hover:text-neutral-900 mb-6 transition-colors">
        <ArrowLeft size={18} /> Quay lại danh sách
      </Link>

      {/* HEADER */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-2">
          <FileText size={28} className="text-neutral-900" />
          <h2 className="text-neutral-900">Hợp đồng #{contract.id.toString().padStart(4, '0')}</h2>
          <div className={`px-3 py-1 rounded border text-sm font-medium ${
            contract.isActive
              ? "bg-green-50 text-green-700 border-green-200"
              : "bg-neutral-100 text-neutral-600 border-neutral-200"
          }`}>
            {contract.isActive ? "Đang hiệu lực" : "Đã kết thúc"}
          </div>
        </div>
        <p className="text-neutral-600">Thông tin chi tiết hợp đồng thuê phòng</p>
        {success && <p role="status" className="mt-2 text-sm text-green-700">{success}</p>}
        {reloading && <p role="status" className="mt-2 text-sm text-neutral-600">Đang tải lại hợp đồng và phòng…</p>}
        {error && (
          <p role="alert" className="mt-2 text-sm text-red-700">
            {error} <button type="button" className="underline" onClick={() => void refresh(detail.room?.id, !contract.isActive)}>Tải lại</button>
          </p>
        )}
      </div>

      {/* INFO contracts */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg border border-neutral-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Home size={20} className="text-blue-600" />
            </div>
            <div className="text-sm text-neutral-600">Phòng</div>
          </div>
          <div className="text-2xl font-semibold text-neutral-900 mb-1">Phòng {contract.roomNumber}</div>
          <div className="text-sm text-neutral-600">{contract.roomPrice.toLocaleString('vi-VN')}₫/tháng</div>
          {room && <Link to="/rooms" className="text-sm text-neutral-600 underline">{room.status === "Empty" ? "Trống" : "Đã thuê"}</Link>}
        </div>

        <div className="bg-white p-6 rounded-lg border border-neutral-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-green-50 rounded-lg">
              <Calendar size={20} className="text-green-600" />
            </div>
            <div className="text-sm text-neutral-600">Thời hạn</div>
          </div>
          <div className="text-sm text-neutral-600 mb-1">Từ: {new Date(contract.startDate).toLocaleDateString('vi-VN')}</div>
          <div className="text-sm text-neutral-600">Đến: {contract.endDate ? new Date(contract.endDate).toLocaleDateString('vi-VN') : "—"}</div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-neutral-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-purple-50 rounded-lg">
              <Users size={20} className="text-purple-600" />
            </div>
            <div className="text-sm text-neutral-600">Số người thuê</div>
          </div>
          <div className="text-2xl font-semibold text-neutral-900">
            {contract.tenants.length}{room ? `/${room.maxOccupancy}` : ""} người
          </div>
        </div>
      </div>

      {/* PRIMARY TENANT */}
      <div className="bg-white p-6 rounded-lg border border-neutral-200 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <User size={20} className="text-neutral-900" />
          <h3 className="text-neutral-900">Khách thuê chính</h3>
        </div>

        <div className="grid grid-cols-3 gap-6">
          <div>
            <div className="text-sm text-neutral-600 mb-1">Họ tên</div>
            <div className="font-medium text-neutral-900">{primaryTenant?.name ?? "—"}</div>
          </div>

          <div>
            <div className="text-sm text-neutral-600 mb-1">Số điện thoại</div>
            <div className="font-medium text-neutral-900">{primaryTenant?.phone ?? "—"}</div>
          </div>

          <div>
            <div className="text-sm text-neutral-600 mb-1">CCCD</div>
            <div className="font-medium text-neutral-900">{primaryTenant?.cccd ?? "—"}</div>
          </div>
        </div>
      </div>

      {/*All TENANTS */}
<div className="bg-white rounded-lg border border-neutral-200">
        <div className="p-6 border-b border-neutral-200">
          <div className="flex items-center gap-2">
            <Users size={20} className="text-neutral-900" />
            <h3 className="text-neutral-900">Danh sách người thuê</h3>
          </div>
        </div>

        <div className="divide-y divide-neutral-100">
          {contract.tenants.map((tenant) => (
            <div key={tenant.id} className="p-6 grid grid-cols-4 gap-6">
              <div>
                <div className="text-sm text-neutral-600 mb-1">Họ tên</div>
                <div className="font-medium text-neutral-900">{tenant.name}</div>
                {tenant.id === primaryTenant?.id && (
                  <div className="inline-flex px-2 py-0.5 mt-1 rounded bg-blue-50 text-blue-700 text-xs font-medium">
                    Người đại diện
                  </div>
                )}
              </div>

              <div>
                <div className="text-sm text-neutral-600 mb-1">Số điện thoại</div>
                <div className="font-medium text-neutral-900">{tenant.phone}</div>
              </div>

              <div>
                <div className="text-sm text-neutral-600 mb-1">CCCD</div>
                <div className="font-medium text-neutral-900">{tenant.cccd}</div>
              </div>

              <Link to={`/tenants`} className="flex items-end justify-end">
                <button className="text-sm text-neutral-600 hover:text-neutral-900">
                  Xem chi tiết
                </button>
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* ACTION */}
      {contract.isActive && (
        <div className="mt-6 flex flex-wrap gap-3">
          <Button type="button" variant="outline" disabled={reloading || !!error}
            onClick={() => { setSuccess(null); setDialog("edit"); }}>
            Sửa thành viên và gia hạn
          </Button>
          <Button type="button" variant="destructive" disabled={reloading || !!error}
            onClick={() => { setSuccess(null); setDialog("end"); }}>
            Kết thúc hợp đồng
          </Button>
        </div>
      )}

      {dialog === "edit" && (
        <EditContractTenantsModal id={contract.id} onClose={() => setDialog(null)} onSaved={() => {
          setDialog(null);
          setSuccess("Đã lưu thành viên và thời hạn hợp đồng.");
          void refresh(detail.room?.id, false);
        }} />
      )}
      {dialog === "end" && (
        <EndContractModal id={contract.id} onClose={() => setDialog(null)} onEnded={(endDate) => {
          setDialog(null);
          setDetail({ ...detail, status: "Ended", endDate });
          setSuccess("Đã kết thúc hợp đồng.");
          void refresh(detail.room?.id, true);
        }} />
      )}

    </div>
  );
}
