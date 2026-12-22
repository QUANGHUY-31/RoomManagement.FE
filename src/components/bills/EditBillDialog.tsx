import { useCallback, useState, type FormEvent } from "react";
import { AdminActionDialog } from "../common/AdminActionDialog";
import { useAdminAction } from "../common/useAdminAction";
import { Input } from "../ui/input";
import { getBillDetail, updateBill } from "../../services/billService";
import type { Bill, UpdateBillRequest } from "../../types/bill";
import { money } from "./paymentDisplay";

const fields = [
  { key: "electricityOld", label: "Chỉ số điện đầu kỳ", min: 0, max: 2147483647, step: 1 },
  { key: "electricityNew", label: "Chỉ số điện cuối kỳ", min: 0, max: 2147483647, step: 1 },
  { key: "electricityPrice", label: "Đơn giá điện (₫/kWh)", min: 0, step: "any" },
  { key: "waterPrice", label: "Tiền nước (₫)", min: 0, step: "any" },
  { key: "servicePrice", label: "Phí dịch vụ (₫)", min: 0, step: "any" },
  { key: "month", label: "Tháng", min: 1, max: 12, step: 1 },
  { key: "year", label: "Năm", min: 1, max: 2147483647, step: 1 },
] as const;

export default function EditBillDialog({ billId, onClose, onSaved, onRefresh }: {
  billId: number;
  onClose: () => void;
  onSaved: (bill: Bill) => void;
  onRefresh: () => Promise<void>;
}) {
  const load = useCallback(async () => (await getBillDetail(billId)).bill, [billId]);
  const action = useAdminAction(load, "Không tải được chi tiết hóa đơn.");
  const [draft, setDraft] = useState<Partial<Record<keyof UpdateBillRequest, string>>>({});
  const bill = action.record;
  const pending = bill?.latestVnPay?.status === "Pending";
  const editable = bill?.status === "Unpaid" && !pending;
  const value = (key: keyof UpdateBillRequest) => draft[key] ?? String(bill?.[key] ?? "");
  const request: UpdateBillRequest = {
    electricityOld: Number(value("electricityOld")),
    electricityNew: Number(value("electricityNew")),
    electricityPrice: Number(value("electricityPrice")),
    waterPrice: Number(value("waterPrice")),
    servicePrice: Number(value("servicePrice")),
    month: Number(value("month")),
    year: Number(value("year")),
  };
  const invalidMeter = value("electricityOld") !== "" && value("electricityNew") !== "" &&
    request.electricityNew < request.electricityOld;
  const total = (bill?.price ?? 0) + (request.electricityNew - request.electricityOld) * request.electricityPrice +
    request.waterPrice + request.servicePrice;
  const showTotal = fields.slice(0, 5).every(({ key, min, step }) =>
    value(key) !== "" && Number.isFinite(request[key]) && request[key] >= min && (step !== 1 || Number.isInteger(request[key])),
  ) && !invalidMeter && Number.isFinite(total);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!bill || !editable || !showTotal) return;
    void action.run(async () => {
      onSaved(await updateBill(billId, request, bill));
    }, "Không lưu được hóa đơn. Hãy kiểm tra chỉ số, các khoản phí và kỳ hóa đơn.", {
      onReloaded: () => { void onRefresh(); },
      onMissing: () => { void onRefresh(); },
    });
  }

  return (
    <AdminActionDialog {...action} title="Sửa hóa đơn" description={`Hóa đơn #${billId}${bill ? ` · Phòng ${bill.roomNumber} · Hợp đồng #${bill.contractId}` : ""}`}
      onClose={onClose} onSubmit={submit} blocked={!editable || !showTotal} allowCheck={pending}>
      {pending && <p role="status" className="text-sm text-amber-800">VNPAY đang chờ xác nhận. Hãy kiểm tra lại trạng thái trước khi sửa.</p>}
      {bill?.status === "Paid" && <p role="status">Hóa đơn đã được thanh toán.</p>}
      {bill && (editable || Object.keys(draft).length > 0) && (
        <fieldset disabled={!editable} className="space-y-4">
          <p className="text-sm">Tiền phòng đã chốt <strong>{money(bill.price)}</strong></p>
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map(({ key, label, min, step, ...bounds }) => (
              <label key={key} className="block space-y-1 text-sm">
                <span>{label}</span>
                <Input type="number" min={min} step={step} {...bounds} required value={value(key)}
                  aria-invalid={key === "electricityNew" && invalidMeter ? true : undefined}
                  onChange={(event) => setDraft({ ...draft, [key]: event.target.value })} />
                {key === "electricityNew" && invalidMeter && (
                  <span role="alert" className="block text-red-700">Chỉ số cuối kỳ phải lớn hơn hoặc bằng chỉ số đầu kỳ.</span>
                )}
              </label>
            ))}
          </div>
          <p className="rounded-md bg-neutral-100 p-3 text-sm">Tổng dự kiến <strong>{showTotal ? money(total) : "—"}</strong></p>
        </fieldset>
      )}
    </AdminActionDialog>
  );
}
