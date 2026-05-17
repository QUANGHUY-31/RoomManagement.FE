export type BillStatus = "Paid" | "Unpaid";

export interface Bill {
  id: number;
  contractId: number;
  roomNumber: string;
  monthYear: string;

  roomPrice?: number;
  price?: number;

  electricityOld?: number;
  electricityNew?: number;
  electricityPrice?: number;

  waterPrice?: number;
  servicePrice?: number;

  total: number;
  status: BillStatus;

  createdAt: string;
  paidAt?: string | null;
  month?: number;
  year?: number;
}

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

export interface BillListItem {
  id: number;
  contractId: number;
  roomNumber: string;
  total: number;
  status: "Paid" | "Unpaid";
  createdAt: string;
  paidAt?: string | null;
  month: number;
  year: number;
  monthYear: string;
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
  status: "Paid" | "Unpaid";
  createdAt: string;
  paidAt?: string | null;
  month: number;
  year: number;
}