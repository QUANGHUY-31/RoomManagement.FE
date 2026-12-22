import { useCallback, useState, type FormEvent } from "react";
import { AdminActionDialog } from "../components/common/AdminActionDialog";
import { useAdminAction } from "../components/common/useAdminAction";
import { Input } from "../components/ui/input";
import { getTenants, updateTenant } from "../services/tenantService";
import type { Tenant, UpdateTenantRequest, UpdateTenantResponse } from "../types/tenant";

const fields = [
  { key: "name", label: "Họ tên", type: "text" },
  { key: "phone", label: "Số điện thoại", type: "tel" },
  { key: "cccd", label: "CCCD", type: "text" },
] as const;

export function EditTenantModal({ tenant, onClose, onSaved }: {
  tenant: Tenant;
  onClose: () => void;
  onSaved: (tenant: UpdateTenantResponse) => void;
}) {
  const load = useCallback(async () => {
    const { data } = await getTenants();
    return data.find((candidate) => candidate.id === tenant.id) ?? null;
  }, [tenant.id]);
  const action = useAdminAction(load, "Không tải được thông tin người thuê.", tenant);
  const [draft, setDraft] = useState<Partial<UpdateTenantRequest>>({});
  const current = { ...tenant, ...action.record, ...draft };

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!action.record) return;
    const { name, phone, cccd } = current;
    void action.run(async () => {
      const saved = await updateTenant(tenant.id, { name: name.trim(), phone: phone.trim(), cccd: cccd.trim() });
      onSaved(saved);
    }, "Không lưu được thông tin người thuê.");
  }

  return (
    <AdminActionDialog {...action} title="Sửa người thuê" description={`Người thuê #${tenant.id} · ${action.record?.roomNumber || "Chưa thuê"}`}
      onClose={onClose} onSubmit={submit} blocked={!action.record}>
      {!action.record && !action.loading && !action.loadError && <p role="status">Người thuê không còn trong danh sách.</p>}
      {fields.map(({ key, label, type }) => (
        <label key={key} className="block space-y-1 text-sm">
          <span>{label}</span>
          <Input type={type} required pattern=".*\S.*" value={current[key]}
            onChange={(event) => setDraft({ ...draft, [key]: event.target.value })} />
        </label>
      ))}
    </AdminActionDialog>
  );
}
