import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, FileText, User, Users, Calendar, Home } from "lucide-react";
import { useEffect, useState } from "react";
import { getContractDetail, updateEndContract } from "../../services/contractService";
import type { ContractDetailModel } from "../../types/contract";

export default function ContractDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [contract, setContract] = useState<ContractDetailModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ending, setEnding] = useState(false);
  const [endError, setEndError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    getContractDetail(id)
      .then((res) => {
        const r = res.data;
        const tenants = r.primaryTenant
          ? [
              r.primaryTenant,
              ...(r.tenants || []).filter((tenant) => tenant.id !== r.primaryTenant?.id),
            ]
          : r.tenants || [];

        const mapped: ContractDetailModel = {
          id: r.id,
          roomNumber: r.room?.roomNumber || "",
          roomPrice: r.room?.price || 0,
          tenants,
          primaryTenant: r.primaryTenant || tenants[0] || { id: 0, name: 'N/A', phone: 'N/A' },
          startDate: r.startDate,
          endDate: r.endDate,
          isActive: r.status === "Active",
        };

        setContract(mapped);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching contract detail:", err);
        setError("Không thể tải dữ liệu hợp đồng. Vui lòng kiểm tra kết nối backend.");
        setLoading(false);
      });
  }, [id]);

  const handleEndContract = async () => {
    if (!contract || !id) return;
    
    const confirmed = window.confirm("Bạn chắc chắn muốn kết thúc hợp đồng này?");
    if (!confirmed) return;

    setEnding(true);
    setEndError(null);

    try {
      await updateEndContract(parseInt(id));
      alert("Hợp đồng đã được kết thúc thành công");
      navigate("/contracts");
    } catch (err) {
      console.error("Error ending contract:", err);
      setEndError("Không thể kết thúc hợp đồng. Vui lòng kiểm tra lại.");
    } finally {
      setEnding(false);
    }
  };

  if (loading) return <div className="p-8">Đang tải...</div>;

  if (error) return <div className="p-8 text-red-600">{error}</div>;

  if (!contract) return <div className="p-8">Không tìm thấy hợp đồng.</div>;

  const primaryTenant = contract.tenants[0];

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
          <div className="text-2xl font-semibold text-neutral-900">{contract.tenants.length} người</div>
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
            <div className="font-medium text-neutral-900">{primaryTenant.name}</div>
          </div>

          <div>
            <div className="text-sm text-neutral-600 mb-1">Số điện thoại</div>
            <div className="font-medium text-neutral-900">{primaryTenant.phone}</div>
          </div>

          <div>
            <div className="text-sm text-neutral-600 mb-1">CCCD</div>
            <div className="font-medium text-neutral-900">{primaryTenant.cccd}</div>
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
                {tenant.id === primaryTenant.id && (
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
        <div className="mt-6">
          {endError && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg border border-red-200">
              {endError}
            </div>
          )}
          <button 
            onClick={handleEndContract}
            disabled={ending}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-red-400 transition-colors disabled:cursor-not-allowed"
          >
            {ending ? "Đang xử lý..." : "Kết thúc hợp đồng"}
          </button>
        </div>
      )}

    </div>
  );
}
