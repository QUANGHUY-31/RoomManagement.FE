import { apiError } from "../api/apiError";
import axiosClient from "../api/axiosClient";
import type {
  Bill,
  BillDetail,
  CashPaymentResponse,
  CreateBillRequest,
  GetBillsResponseItem,
  UpdateBillRequest,
  UpdateBillResponse,
  VnPayResult,
  VnPaySession,
} from "../types/bill";

const VIETNAM_TIME_ZONE = "Asia/Ho_Chi_Minh";

function toBill(bill: GetBillsResponseItem): Bill {
  const createdAt = new Date(bill.createdAt);
  const parts = Number.isNaN(createdAt.getTime()) ? [] : new Intl.DateTimeFormat("en-US", {
    month: "numeric",
    year: "numeric",
    timeZone: VIETNAM_TIME_ZONE,
  }).formatToParts(createdAt);
  const fallbackMonth = Number(parts.find((part) => part.type === "month")?.value ?? 0);
  const fallbackYear = Number(parts.find((part) => part.type === "year")?.value ?? 0);
  const month = bill.month >= 1 && bill.month <= 12 ? bill.month : fallbackMonth;
  const year = bill.year > 0 ? bill.year : fallbackYear;
  const monthYear = month > 0 && year > 0
    ? `${String(month).padStart(2, "0")}/${year}`
    : bill.createdAt;
  return { ...bill, month, year, monthYear, roomPrice: bill.price };
}

export const createBill = (data: CreateBillRequest) =>
  axiosClient.post("/bills/calculate", data);

export async function getBills(signal?: AbortSignal) {
  const { data } = await axiosClient.get<GetBillsResponseItem[]>("/bills", { signal });
  return data.map(toBill);
}

export async function getMyBills(signal?: AbortSignal) {
  const { data } = await axiosClient.get<GetBillsResponseItem[]>("/bills/my-bills", { signal });
  return data.map(toBill);
}

export async function getBillDetail(id: number, signal?: AbortSignal): Promise<BillDetail> {
  const { data } = await axiosClient.get<{ bill: GetBillsResponseItem; transactions: BillDetail["transactions"] }>(
    `/bills/${id}`, { signal },
  );
  return { ...data, bill: toBill(data.bill) };
}

export const confirmCash = (billId: number, expectedTotal: number, note: string) =>
  axiosClient.put<CashPaymentResponse>("/bills/pay", { billId, expectedTotal, note: note.trim() || null });

export async function updateBill(id: number, request: UpdateBillRequest, current: Bill) {
  const { data } = await axiosClient.put<UpdateBillResponse>(`/bills/${id}`, request);
  return toBill({ ...current, ...data });
}

export async function openVnPaySession(billId: number, txnRef?: string) {
  const { data } = await axiosClient.post<VnPaySession>("/payment/pay", null, { params: { billId, txnRef } });
  return data;
}

export async function getVnPayStatus(txnRef: string, signal?: AbortSignal) {
  const { data } = await axiosClient.get<VnPayResult>(
    `/payment/vnpay/${encodeURIComponent(txnRef)}`, { signal },
  );
  return data;
}

export const billError = apiError;
