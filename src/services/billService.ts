import axiosClient from "../api/axiosClient";
import type {
  CreateBillRequest,
  BillListItem,
  GetBillsResponseItem,
} from "../types/bill";

const VIETNAM_TIME_ZONE = "Asia/Ho_Chi_Minh";

const getVietnamMonthYear = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: VIETNAM_TIME_ZONE,
    month: "numeric",
    year: "numeric",
  }).formatToParts(date);

  const month = Number(parts.find((part) => part.type === "month")?.value ?? 0);
  const year = Number(parts.find((part) => part.type === "year")?.value ?? 0);

  if (!month || !year) {
    return null;
  }

  return { month, year };
};

export const createBill = (data: CreateBillRequest) => {
  return axiosClient.post("/bills/calculate", data);
};

export const getBills = async (): Promise<BillListItem[]> => {
  const response = await axiosClient.get<GetBillsResponseItem[]>("/bills");

  return response.data.map((bill) => {
    const fallbackPeriod = getVietnamMonthYear(bill.createdAt);
    const month =
      bill.month > 0 && bill.month <= 12 ? bill.month : fallbackPeriod?.month ?? 0;
    const year = bill.year > 0 ? bill.year : fallbackPeriod?.year ?? 0;
    const monthYear =
      month > 0 && year > 0
        ? `${month.toString().padStart(2, "0")}/${year}`
        : bill.createdAt;

    return {
      ...bill,
      roomPrice: bill.price,
      month,
      year,
      monthYear,
    };
  });
};

export const updateBillStatus = (billId: number) => {
  return axiosClient.put(`/bills/pay`, { billId });
};

export const getMyBills = async () => {
  const res = await axiosClient.get("/bills/my-bills");

  return res.data;
};