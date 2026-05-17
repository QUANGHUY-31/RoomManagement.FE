import axiosClient from "../api/axiosClient";
import { getBills } from "./billService";
import { getContractSummaries } from "./contractService";
import { getRooms } from "./roomService";
import type { ContractSummary } from "../types/contract";
import type { BillListItem } from "../types/bill";

export type RevenuePoint = {
  id: string;
  month: string;
  revenue: number;
};

export type OccupancyPoint = {
  id: string;
  month: string;
  rate: number;
};

export type UnpaidBill = {
  id: number;
  roomNumber: string;
  monthYear: string;
  total: number;
};

export type DashboardData = {
  selectedYear: number;
  selectedMonth: number | null;
  lastUpdated: string | null;
  totalRooms: number | null;
  occupiedRooms: number | null;
  occupancyRate: number | null;
  totalTenants: number | null;
  activeContracts: number | null;
  unpaidBillsCount: number | null;
  unpaidBillsAmount: number | null;
  revenueData: RevenuePoint[];
  occupancyData: OccupancyPoint[];
  unpaidBills: UnpaidBill[];
};

const VIETNAM_TIME_ZONE = "Asia/Ho_Chi_Minh";

const vietnamDateTimeFormatter = new Intl.DateTimeFormat("vi-VN", {
  timeZone: VIETNAM_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const getCurrentVietnamYear = () =>
  Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: VIETNAM_TIME_ZONE,
      year: "numeric",
    }).format(new Date())
  );

const parseBackendUtcDateTime = (value: string) => {
  const match = value.match(
    /^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2})(?::(\d{2}))?)?$/
  );

  if (!match) {
    return null;
  }

  const [, day, month, year, hour = "00", minute = "00"] = match;

  return new Date(
    Date.UTC(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute)
    )
  );
};

const formatVietnamDateTime = (value: string | null | undefined) => {
  if (!value) {
    return null;
  }

  const date = parseBackendUtcDateTime(value) ?? new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return vietnamDateTimeFormatter.format(date);
};

const hasMeaningfulRevenueData = (revenueData: RevenuePoint[]) =>
  revenueData.some((point) => point.revenue > 0);

const hasMeaningfulOccupancyData = (occupancyData: OccupancyPoint[]) =>
  occupancyData.some((point) => point.rate > 0);

const currentYear = getCurrentVietnamYear();

export const emptyDashboardData: DashboardData = {
  selectedYear: currentYear,
  selectedMonth: null,
  lastUpdated: null,
  totalRooms: null,
  occupiedRooms: null,
  occupancyRate: null,
  totalTenants: null,
  activeContracts: null,
  unpaidBillsCount: null,
  unpaidBillsAmount: null,
  revenueData: [],
  occupancyData: [],
  unpaidBills: [],
};

type DashboardResponse = Partial<Omit<DashboardData, "selectedYear" | "selectedMonth">>;

const normalizeDashboardData = (
  response: DashboardResponse | null | undefined,
  selectedYear: number,
  selectedMonth: number | null
): DashboardData => ({
  selectedYear,
  selectedMonth,
  lastUpdated: formatVietnamDateTime(
    response?.lastUpdated ?? emptyDashboardData.lastUpdated
  ),
  totalRooms: response?.totalRooms ?? emptyDashboardData.totalRooms,
  occupiedRooms: response?.occupiedRooms ?? emptyDashboardData.occupiedRooms,
  occupancyRate: response?.occupancyRate ?? emptyDashboardData.occupancyRate,
  totalTenants: response?.totalTenants ?? emptyDashboardData.totalTenants,
  activeContracts: response?.activeContracts ?? emptyDashboardData.activeContracts,
  unpaidBillsCount: response?.unpaidBillsCount ?? emptyDashboardData.unpaidBillsCount,
  unpaidBillsAmount:
    response?.unpaidBillsAmount ?? emptyDashboardData.unpaidBillsAmount,
  revenueData: response?.revenueData ?? emptyDashboardData.revenueData,
  occupancyData: response?.occupancyData ?? emptyDashboardData.occupancyData,
  unpaidBills: response?.unpaidBills ?? emptyDashboardData.unpaidBills,
});

const mergeWithFallbackDashboardData = (
  apiData: DashboardData,
  fallbackData: DashboardData
): DashboardData => ({
  ...apiData,
  lastUpdated: apiData.lastUpdated ?? fallbackData.lastUpdated,
  totalRooms: apiData.totalRooms ?? fallbackData.totalRooms,
  occupiedRooms:
    apiData.occupiedRooms && apiData.occupiedRooms > 0
      ? apiData.occupiedRooms
      : fallbackData.occupiedRooms,
  occupancyRate:
    apiData.occupancyRate && apiData.occupancyRate > 0
      ? apiData.occupancyRate
      : fallbackData.occupancyRate,
  totalTenants: apiData.totalTenants ?? fallbackData.totalTenants,
  activeContracts: apiData.activeContracts ?? fallbackData.activeContracts,
  unpaidBillsCount: apiData.unpaidBillsCount ?? fallbackData.unpaidBillsCount,
  unpaidBillsAmount: apiData.unpaidBillsAmount ?? fallbackData.unpaidBillsAmount,
  revenueData: hasMeaningfulRevenueData(apiData.revenueData)
    ? apiData.revenueData
    : fallbackData.revenueData,
  occupancyData: hasMeaningfulOccupancyData(apiData.occupancyData)
    ? apiData.occupancyData
    : fallbackData.occupancyData,
  unpaidBills:
    apiData.unpaidBills.length > 0 || (apiData.unpaidBillsCount ?? 0) === 0
      ? apiData.unpaidBills
      : fallbackData.unpaidBills,
});

const toMonthLabel = (month: number) => `T${month}`;

const getPeriodBounds = (year: number, month: number | null) => {
  const periodStart = month
    ? new Date(year, month - 1, 1)
    : new Date(year, 0, 1);
  const periodEnd = month
    ? new Date(year, month, 0, 23, 59, 59, 999)
    : new Date(year, 11, 31, 23, 59, 59, 999);

  return { periodStart, periodEnd };
};

const buildMonthNumbers = (month: number | null) =>
  month ? [month] : Array.from({ length: 12 }, (_, index) => index + 1);

const buildRevenueData = (
  bills: BillListItem[],
  selectedYear: number,
  selectedMonth: number | null
): RevenuePoint[] =>
  buildMonthNumbers(selectedMonth).map((monthNumber) => {
    const revenue = bills
      .filter((bill) => bill.year === selectedYear && bill.month === monthNumber)
      .reduce((sum, bill) => sum + bill.total, 0);

    return {
      id: `rev-${selectedYear}-${monthNumber.toString().padStart(2, "0")}`,
      month: toMonthLabel(monthNumber),
      revenue,
    };
  });

const buildOccupancyData = (
  contracts: ContractSummary[],
  totalRooms: number,
  selectedYear: number,
  selectedMonth: number | null
): OccupancyPoint[] =>
  buildMonthNumbers(selectedMonth).map((monthNumber) => {
    const monthStart = new Date(selectedYear, monthNumber - 1, 1);
    const monthEnd = new Date(selectedYear, monthNumber, 0, 23, 59, 59, 999);

    const occupiedRooms = new Set(
      contracts
        .filter((contract) => {
          const startDate = new Date(contract.startDate);
          const endDate = contract.endDate ? new Date(contract.endDate) : null;

          return startDate <= monthEnd && (!endDate || endDate >= monthStart);
        })
        .map((contract) => contract.roomId)
    ).size;

    const rate =
      totalRooms === 0 ? 0 : Number(((occupiedRooms * 100) / totalRooms).toFixed(2));

    return {
      id: `occ-${selectedYear}-${monthNumber.toString().padStart(2, "0")}`,
      month: toMonthLabel(monthNumber),
      rate,
    };
  });

const buildFallbackDashboardData = async (
  selectedYear: number,
  selectedMonth: number | null
) => {
  const [rooms, contracts, bills] = await Promise.all([
    getRooms(),
    getContractSummaries(),
    getBills(),
  ]);

  const { periodStart, periodEnd } = getPeriodBounds(selectedYear, selectedMonth);

  const periodContracts = contracts.filter((contract) => {
    const startDate = new Date(contract.startDate);
    const endDate = contract.endDate ? new Date(contract.endDate) : null;

    return startDate <= periodEnd && (!endDate || endDate >= periodStart);
  });

  const occupiedRooms = new Set(periodContracts.map((contract) => contract.roomId)).size;
  const totalTenants = new Set(
    periodContracts.flatMap((contract) => contract.tenants.map((tenant) => tenant.id))
  ).size;

  const filteredBills = bills.filter((bill) => {
    if (bill.year !== selectedYear) return false;
    if (selectedMonth !== null && bill.month !== selectedMonth) return false;
    return true;
  });

  const unpaidBills = filteredBills
    .filter((bill) => bill.status === "Unpaid")
    .sort((a, b) => {
      if (b.year !== a.year) return b.year - a.year;
      if (b.month !== a.month) return b.month - a.month;
      return b.id - a.id;
    })
    .slice(0, 5)
    .map((bill) => ({
      id: bill.id,
      roomNumber: bill.roomNumber,
      monthYear: bill.monthYear,
      total: bill.total,
    }));

  const unpaidBillsCount = filteredBills.filter((bill) => bill.status === "Unpaid").length;
  const unpaidBillsAmount = filteredBills
    .filter((bill) => bill.status === "Unpaid")
    .reduce((sum, bill) => sum + bill.total, 0);

  const occupancyRate =
    rooms.length === 0 ? 0 : Number(((occupiedRooms * 100) / rooms.length).toFixed(2));

  return {
    selectedYear,
    selectedMonth,
    lastUpdated: formatVietnamDateTime(new Date().toISOString()),
    totalRooms: rooms.length,
    occupiedRooms,
    occupancyRate,
    totalTenants,
    activeContracts: periodContracts.length,
    unpaidBillsCount,
    unpaidBillsAmount,
    revenueData: buildRevenueData(bills, selectedYear, selectedMonth),
    occupancyData: buildOccupancyData(contracts, rooms.length, selectedYear, selectedMonth),
    unpaidBills,
  } satisfies DashboardData;
};

export const getDashboardData = async (
  year: number = currentYear,
  month: number | null = null
) => {
  try {
    const response = await axiosClient.get<DashboardResponse>("/dashboard/summary", {
      params: {
        year,
        month: month ?? undefined,
      },
    });

    const normalizedDashboard = normalizeDashboardData(response.data, year, month);
    const fallbackDashboard = await buildFallbackDashboardData(year, month);

    return mergeWithFallbackDashboardData(normalizedDashboard, fallbackDashboard);
  } catch (dashboardError) {
    console.warn("Dashboard summary API failed, using fallback aggregation.", dashboardError);
    return buildFallbackDashboardData(year, month);
  }
};
