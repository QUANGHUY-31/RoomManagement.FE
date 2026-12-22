import { useCallback, useState, type FormEvent } from "react";
import { AdminActionDialog } from "../components/common/AdminActionDialog";
import { useAdminAction } from "../components/common/useAdminAction";
import { Input } from "../components/ui/input";
import { getContractDetail, updateContractTenants } from "../services/contractService";
import { getRoomDetail } from "../services/roomService";
import { getTenants } from "../services/tenantService";
import type { Tenant } from "../types/tenant";

export function EditContractTenantsModal({ id, onClose, onSaved }: {
  id: number;
  onClose: () => void;
  onSaved: () => void;
}) {
  const load = useCallback(async () => {
    const { data: contract } = await getContractDetail(id);
    if (contract.status !== "Active" || !contract.room || !contract.primaryTenant) {
      return { contract, room: null, tenants: [] };
    }
    const [room, { data: tenants }] = await Promise.all([getRoomDetail(contract.room.id), getTenants()]);
    return { contract, room, tenants };
  }, [id]);
  const action = useAdminAction(load, "Không tải được hợp đồng, sức chứa phòng hoặc danh sách người thuê.");
  const [selection, setSelection] = useState<number[] | null>(null);
  const [endDate, setEndDate] = useState("");
  const current = action.record;
  const contract = current?.contract;
  const primary = contract?.primaryTenant;
  const memberIds = new Set(selection ?? contract?.tenants?.map((tenant) => tenant.id) ?? []);
  if (primary) memberIds.add(primary.id);
  const room = current?.room;
  const editable = contract?.status === "Active" && !!room && !!primary;
  const overCapacity = !!room && memberIds.size > room.maxOccupancy;
  const dateBaseline = (contract?.endDate ?? contract?.startDate)?.slice(0, 10) ?? "";
  const invalidDate = endDate !== "" && endDate <= dateBaseline;
  const candidates = new Map<number, Pick<Tenant, "id" | "name" | "roomNumber">>(
    current?.tenants.map((tenant) => [tenant.id, tenant]),
  );
  for (const tenant of contract?.tenants ?? []) {
    if (!candidates.has(tenant.id)) candidates.set(tenant.id, { ...tenant, roomNumber: room?.roomNumber ?? null });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editable || overCapacity || invalidDate) return;
    void action.run(async () => {
      const request = { tenantIds: [...memberIds], ...(endDate ? { endDate: `${endDate}T00:00:00` } : {}) };
      await updateContractTenants(id, request);
      onSaved();
    }, "Không lưu được thành viên hoặc thời hạn hợp đồng.");
  }

  return (
    <AdminActionDialog {...action} title="Sửa thành viên và gia hạn" description={`Hợp đồng #${String(id).padStart(4, "0")}${room ? ` · Phòng ${room.roomNumber}` : ""}`}
      onClose={onClose} onSubmit={submit} blocked={!editable || overCapacity || invalidDate}>
      {contract && !editable && <p role="status">Chỉ hợp đồng đang hiệu lực và có đủ thông tin mới có thể chỉnh sửa.</p>}
      {editable && (
        <>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Người thuê ({memberIds.size}/{room.maxOccupancy})</legend>
            {overCapacity && <p role="alert" className="text-sm text-red-700">Danh sách vượt quá sức chứa phòng.</p>}
            <div className="max-h-48 space-y-2 overflow-y-auto rounded-md border p-3 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked disabled /> {primary.name} (người đứng tên)
              </label>
              {[...candidates.values()].filter((tenant) => tenant.id !== primary.id).map((tenant) => (
                <label key={tenant.id} className="flex items-center gap-2">
                  <input type="checkbox" checked={memberIds.has(tenant.id)} onChange={(event) => {
                    const next = new Set(memberIds);
                    if (event.target.checked) next.add(tenant.id);
                    else next.delete(tenant.id);
                    setSelection([...next]);
                  }} />
                  {tenant.name} · {tenant.roomNumber ? `Phòng ${tenant.roomNumber}` : "Chưa thuê"}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block space-y-1 text-sm">
            <span>Ngày kết thúc mới (tùy chọn)</span>
            <Input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)}
              aria-invalid={invalidDate || undefined} aria-describedby="contract-extension-date-help" />
            <span id="contract-extension-date-help" className={`block ${invalidDate ? "text-red-700" : "text-neutral-600"}`}>
              Chọn ngày sau {dateBaseline.split("-").reverse().join("/")}. Để trống để giữ nguyên thời hạn.
            </span>
          </label>
        </>
      )}
    </AdminActionDialog>
  );
}
