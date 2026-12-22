export type BillStatus = "Paid" | "Unpaid";
export type PaymentMethod = "VNPAY" | "CASH";
export type PaymentStatus = "Pending" | "Success" | "Failed" | "Expired" | "ReconciliationRequired";

export interface OnlinePayment {
  txnRef: string;
  status: PaymentStatus;
  expiresAt: string | null;
}

export interface GetBillsResponseItem {
  id: number;
  contractId: number;
  roomNumber: string;
  price: number;
  electricityOld: number;
  electricityNew: number;
  electricityPrice: number;
  waterPrice: number;
  servicePrice: number;
  total: number;
  status: BillStatus;
  createdAt: string;
  paidAt: string | null;
  month: number;
  year: number;
  paymentMethod: PaymentMethod | null;
  retryUntil: string | null;
  serverTime: string;
  latestVnPay: OnlinePayment | null;
  needsReconciliation: boolean;
}

export interface Bill extends GetBillsResponseItem {
  monthYear: string;
  roomPrice: number;
}

export type BillListItem = Bill;

export interface CreateBillRequest {
  contractId: number;
  monthYear: string;
  electricityOld: number;
  electricityNew: number;
  electricityPrice: number;
  waterPrice: number;
  servicePrice: number;
  price: number;
}

export type UpdateBillRequest = Pick<Bill,
  "electricityOld" | "electricityNew" | "electricityPrice" | "waterPrice" | "servicePrice" | "month" | "year"
>;

export type UpdateBillResponse = UpdateBillRequest & Pick<Bill, "id" | "contractId" | "price" | "total" | "status">;

export interface CashPaymentResponse {
  billId: number;
  status: "Paid";
  total: number;
  method: "CASH";
  paidAt: string;
  confirmedByUserId: number;
  note: string | null;
}

export interface VnPaySession {
  url: string;
  txnRef: string;
  expiresAt: string;
  retryUntil: string | null;
  serverTime: string;
}

export interface VnPayResult extends OnlinePayment {
  billId: number;
  amount: number;
  billStatus: BillStatus;
  failureCode?: string | null;
  retryUntil: string | null;
  serverTime: string;
}

export interface BillTransaction extends OnlinePayment {
  method: PaymentMethod;
  amount: number;
  createdAt: string;
  completedAt: string | null;
  vnPayTranNo: string | null;
  bankCode: string | null;
  gatewayResponseCode: string | null;
  gatewayTransactionStatus: string | null;
  gatewayPaidAt: string | null;
  confirmedByUserId: number | null;
  note: string | null;
}

export interface BillDetail {
  bill: Bill;
  transactions: BillTransaction[];
}
