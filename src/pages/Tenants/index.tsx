import { Plus, Search, Phone, CreditCard, Home } from "lucide-react";
import { useEffect, useState } from "react";
import {AddTenantModal} from "../../modals/AddTenantModal";
import { getTenants } from "../../services/tenantService";
import type { Tenant } from "../../types/tenant";
import { EditTenantModal } from "../../modals/EditTenantModal";
import { Button } from "../../components/ui/button";
import { apiError } from "../../api/apiError";

export default function Tenants() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editing, setEditing] = useState<Tenant | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    getTenants()
      .then((res) => { if (current) setTenants(res.data); })
      .catch((failure: unknown) => {
        if (current) setError(apiError(failure, "Không tải được danh sách người thuê."));
      })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, []);

  const filteredTenants = tenants.filter((tenant) => {
    return (
      tenant.name.toLowerCase().includes(search.toLowerCase()) ||
      tenant.phone.includes(search) ||
      (tenant.roomNumber?.includes(search) ?? false)
    );
  });

  return (
    <div className="p-8">

      {/* HEADER */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-neutral-900 mb-1">Khách thuê</h2>
          <p className="text-neutral-600">{filteredTenants.length} khách</p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800"
        >
          <Plus size={18} />
          Thêm khách thuê
        </button>
      </div>

      {/* SEARCH */}
      <div className="mb-6 max-w-md relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
        <input
          type="text"
          placeholder="Tìm theo tên, phòng, hoặc số điện thoại..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
        />
      </div>

      {loading && <p className="mb-4 text-neutral-600" role="status">Đang tải danh sách người thuê…</p>}
      {error && <p className="mb-4 text-red-700" role="alert">{error}</p>}
      {success && <p className="mb-4 text-green-700" role="status">{success}</p>}

      {/* TABLE */}
      <div className="bg-white rounded-lg border overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-neutral-50 border-b">
              <th className="px-6 py-3 text-left">Họ tên</th>
              <th className="px-6 py-3 text-left">CCCD</th>
              <th className="px-6 py-3 text-left">SĐT</th>
              <th className="px-6 py-3 text-left">Phòng hiện tại</th>
              <th className="px-6 py-3 text-left">Ngày tạo</th>
              <th className="px-6 py-3 text-left">Thao tác</th>
            </tr>
          </thead>

          <tbody>
            {filteredTenants.map((tenant) => (
              <tr key={tenant.id} className="border-b hover:bg-neutral-50">

                <td className="px-6 py-4 font-medium">
                  {tenant.name}
                </td>

                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <CreditCard size={14} />
                    {tenant.cccd}
                  </div>
                </td>

                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <Phone size={14} />
                    {tenant.phone}
                  </div>
                </td>

                <td className="px-6 py-4">
                  {tenant.roomNumber ? (
                    <div className="flex items-center gap-2 font-medium">
                      <Home size={14} />
                      Phòng {tenant.roomNumber}
                    </div>
                  ) : (
                    <span className="text-gray-400">
                      Chưa thuê
                    </span>
                  )}
                </td>

                <td className="px-6 py-4 text-sm text-gray-600">
                  {new Date(tenant.createdAt).toLocaleDateString("vi-VN")}
                </td>
                <td className="px-6 py-4">
                  <Button type="button" variant="outline" size="sm" aria-label={`Sửa ${tenant.name}`}
                    onClick={() => { setSuccess(null); setEditing(tenant); }}>
                    Sửa
                  </Button>
                </td>

              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AddTenantModal
        open={showAddModal}
        onOpenChange={setShowAddModal}
      />
      {editing && (
        <EditTenantModal tenant={editing} onClose={() => setEditing(null)} onSaved={(saved) => {
          setTenants((current) => current.map((tenant) => tenant.id === saved.id ? { ...tenant, ...saved } : tenant));
          setEditing(null);
          setSuccess("Đã lưu thông tin người thuê.");
        }} />
      )}
    </div>
  );
}
