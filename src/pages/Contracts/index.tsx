import { Plus, Search, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getContractSummaries } from "../../services/contractService";
import type { ContractSummary } from "../../types/contract";
import { CreateContractModal } from "../../modals/CreateContractModal";

export default function Contracts() {
  const [contracts, setContracts] = useState<ContractSummary[]>([]);
  const [filter, setFilter] = useState<"all" | "Active" | "Ended">("all");
  const [search, setSearch] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadContracts = async () => {
    setLoading(true);
    try {
      const data = await getContractSummaries();
      setContracts(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContracts();
  }, []);

  const filteredContracts = contracts.filter((c) => {
    const matchesFilter = filter === "all" || c.status === filter;
    const primaryTenant = c.primaryTenantName || "";
    const roomNumber = c.roomNumber || "";
    const matchesSearch =
      roomNumber.includes(search) ||
      primaryTenant.toLowerCase().includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const statusColor = (isActive: boolean) =>
    isActive
      ? "bg-green-50 text-green-700 border-green-200"
      : "bg-neutral-100 text-neutral-600 border-neutral-200";

  return (
    <div className="p-8">
      <div className="flex justify-between mb-8">
        <div>
          <h2>Hợp đồng thuê</h2>
          <p>{filteredContracts.length} hợp đồng</p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-neutral-900 text-white rounded-lg"
        >
          <Plus size={18} />
          Tạo hợp đồng
        </button>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <div className="flex gap-2">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === "all"
                ? "bg-neutral-900 text-white"
                : "bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-50"
            }`}
          >
            Tất cả
          </button>
          <button
            onClick={() => setFilter("Active")}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === "Active"
                ? "bg-neutral-900 text-white"
                : "bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-50"
            }`}
          >
            Đang hiệu lực
          </button>
          <button
            onClick={() => setFilter("Ended")}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === "Ended"
                ? "bg-neutral-900 text-white"
                : "bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-50"
            }`}
          >
            Đã kết thúc
          </button>
        </div>

        <div className="flex-1 max-w-md relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
          />
          <input
            type="text"
            placeholder="Tìm theo số phòng hoặc tên khách..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg border border-neutral-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50">
              <th className="text-left px-6 py-3 text-sm font-medium text-neutral-700">
                Mã HĐ
              </th>
              <th className="text-left px-6 py-3 text-sm font-medium text-neutral-700">
                Phòng
              </th>
              <th className="text-left px-6 py-3 text-sm font-medium text-neutral-700">
                Khách thuê chính
              </th>
              <th className="text-left px-6 py-3 text-sm font-medium text-neutral-700">
                Số người
              </th>
              <th className="text-left px-6 py-3 text-sm font-medium text-neutral-700">
                Ngày bắt đầu
              </th>
              <th className="text-left px-6 py-3 text-sm font-medium text-neutral-700">
                Ngày kết thúc
              </th>
              <th className="text-left px-6 py-3 text-sm font-medium text-neutral-700">
                Trạng thái
              </th>
              <th className="text-left px-6 py-3 text-sm font-medium text-neutral-700"></th>
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-neutral-500">
                  Đang tải hợp đồng...
                </td>
              </tr>
            )}

            {!loading && filteredContracts.length === 0 && (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-neutral-500">
                  Không có hợp đồng phù hợp
                </td>
              </tr>
            )}

            {!loading &&
              filteredContracts.map((c) => (
                <tr
                  key={c.id}
                  className="border-b border-neutral-100 hover:bg-neutral-50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-neutral-600">
                      <FileText size={16} />
                      <span className="font-medium">#{c.id}</span>
                    </div>
                  </td>

                  <td className="px-6 py-4">Phòng {c.roomNumber}</td>

                  <td className="px-6 py-4">{c.primaryTenantName || "—"}</td>

                  <td className="px-6 py-4">{c.totalTenants}</td>

                  <td className="px-6 py-4">
                    {new Date(c.startDate).toLocaleDateString("vi-VN")}
                  </td>

                  <td className="px-6 py-4">
                    {c.endDate
                      ? new Date(c.endDate).toLocaleDateString("vi-VN")
                      : "—"}
                  </td>

                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 border rounded ${statusColor(c.isActive)}`}>
                      {c.status}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <Link to={`/contracts/${c.id}`}>Chi tiết</Link>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <CreateContractModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
        onCreated={loadContracts}
      />
    </div>
  );
}
