import {
  Home,
  Users,
  TrendingUp,
  FileText,
  Receipt,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  emptyDashboardData,
  getDashboardData,
  type DashboardData,
} from "../../services/dashboardService";

const formatValue = (value: number | null) => (value === null ? "—" : value.toString());

const formatCurrency = (value: number | null) =>
  value === null ? "—" : `${value.toLocaleString("vi-VN")}₫`;

const formatCompactCurrency = (value: number | null) => {
  if (value === null) return "—";
  return `${(value / 1_000_000).toFixed(2)}tr`;
};

const normalizeChartValue = (
  value: number | string | readonly (number | string)[] | undefined
) => {
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number(value);
  if (Array.isArray(value)) return Number(value[0] ?? 0);
  return 0;
};

const renderEmptyChart = (message: string) => (
  <div className="h-[280px] flex items-center justify-center rounded-lg border border-dashed border-neutral-200 bg-neutral-50 text-sm text-neutral-500">
    {message}
  </div>
);

const currentYear = new Date().getFullYear();
const selectableYears = Array.from({ length: 5 }, (_, index) => currentYear - index);
const selectableMonths = Array.from({ length: 12 }, (_, index) => index + 1);

const getPeriodLabel = (year: number, month: number | null) =>
  month ? `tháng ${month}/${year}` : `năm ${year}`;

export default function Dashboard() {
  const [dashboardData, setDashboardData] =
    useState<DashboardData>(emptyDashboardData);
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setLoadError(null);
        const data = await getDashboardData(selectedYear, selectedMonth);
        setDashboardData(data);
      } catch (error) {
        console.error("Load dashboard error:", error);
        setDashboardData({
          ...emptyDashboardData,
          selectedYear,
          selectedMonth,
        });
        setLoadError("Chưa sẵn sàng hoặc chưa có dữ liệu.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [selectedYear, selectedMonth]);

  const periodLabel = getPeriodLabel(selectedYear, selectedMonth);

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h2 className="text-neutral-900 mb-1">Tổng quan</h2>
            <p className="text-neutral-600">
              {loading
                ? "Đang tải dữ liệu dashboard..."
                : `Cập nhật lần cuối: ${dashboardData.lastUpdated ?? "Chưa có dữ liệu"}`}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="text-sm text-neutral-600">Năm</span>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="px-3 py-2 border border-neutral-200 rounded-lg bg-white text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900"
              >
                {selectableYears.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm text-neutral-600">Tháng</span>
              <select
                value={selectedMonth ?? 0}
                onChange={(e) => {
                  const month = Number(e.target.value);
                  setSelectedMonth(month === 0 ? null : month);
                }}
                className="px-3 py-2 border border-neutral-200 rounded-lg bg-white text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900"
              >
                <option value={0}>Cả năm</option>
                {selectableMonths.map((month) => (
                  <option key={month} value={month}>
                    Tháng {month}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        {loadError && <p className="text-sm text-amber-600 mt-2">{loadError}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg border border-neutral-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Home size={20} className="text-blue-600" />
            </div>
          </div>
          <div className="text-3xl font-semibold text-neutral-900 mb-1">
            {formatValue(dashboardData.totalRooms)}
          </div>
          <div className="text-neutral-600">Tổng số phòng</div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-neutral-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-green-50 rounded-lg">
              <TrendingUp size={20} className="text-green-600" />
            </div>
          </div>
          <div className="text-3xl font-semibold text-neutral-900 mb-1">
            {formatValue(dashboardData.occupiedRooms)}
          </div>
          <div className="text-neutral-600">Phòng đã thuê</div>
          <div className="mt-2 text-sm text-green-600">
            {dashboardData.occupancyRate === null
              ? "Chưa có dữ liệu"
              : `${dashboardData.occupancyRate}% lấp đầy`}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-neutral-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-purple-50 rounded-lg">
              <Users size={20} className="text-purple-600" />
            </div>
          </div>
          <div className="text-3xl font-semibold text-neutral-900 mb-1">
            {formatValue(dashboardData.totalTenants)}
          </div>
          <div className="text-neutral-600">Khách thuê</div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-neutral-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-indigo-50 rounded-lg">
              <FileText size={20} className="text-indigo-600" />
            </div>
          </div>
          <div className="text-3xl font-semibold text-neutral-900 mb-1">
            {formatValue(dashboardData.activeContracts)}
          </div>
          <div className="text-neutral-600">Hợp đồng active</div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-neutral-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-amber-50 rounded-lg">
              <Receipt size={20} className="text-amber-600" />
            </div>
          </div>
          <div className="text-3xl font-semibold text-neutral-900 mb-1">
            {formatValue(dashboardData.unpaidBillsCount)}
          </div>
          <div className="text-neutral-600">Hóa đơn chưa thu</div>
          <div className="mt-2 text-sm text-amber-600">
            {formatCompactCurrency(dashboardData.unpaidBillsAmount)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg border border-neutral-200">
          <h3 className="text-neutral-900 mb-1">Doanh thu {periodLabel}</h3>
          <p className="text-sm text-neutral-600 mb-6">Đơn vị: triệu đồng</p>

          {loading ? (
            renderEmptyChart("Đang tải dữ liệu doanh thu...")
          ) : dashboardData.revenueData.length === 0 ? (
            renderEmptyChart("Chưa có dữ liệu doanh thu")
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={dashboardData.revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" vertical={false} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#737373", fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#737373", fontSize: 12 }}
                  tickFormatter={(value) => `${value / 1000000}`}
                />
                <Tooltip
                  formatter={(value) => [
                    `${(normalizeChartValue(value) / 1000000).toFixed(0)}tr`,
                    "Doanh thu",
                  ]}
                  contentStyle={{
                    border: "1px solid #e5e5e5",
                    borderRadius: "8px",
                    fontSize: "14px",
                  }}
                />
                <Bar dataKey="revenue" fill="#171717" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg border border-neutral-200">
          <h3 className="text-neutral-900 mb-1">Tỷ lệ lấp đầy {periodLabel}</h3>
          <p className="text-sm text-neutral-600 mb-6">Phần trăm phòng đã cho thuê</p>

          {loading ? (
            renderEmptyChart("Đang tải dữ liệu lấp đầy...")
          ) : dashboardData.occupancyData.length === 0 ? (
            renderEmptyChart("Chưa có dữ liệu lấp đầy")
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={dashboardData.occupancyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" vertical={false} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#737373", fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#737373", fontSize: 12 }}
                  domain={[0, 100]}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip
                  formatter={(value) => [`${normalizeChartValue(value)}%`, "Tỷ lệ"]}
                  contentStyle={{
                    border: "1px solid #e5e5e5",
                    borderRadius: "8px",
                    fontSize: "14px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="rate"
                  stroke="#171717"
                  strokeWidth={2}
                  dot={{ fill: "#171717", r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg border border-neutral-200 overflow-hidden">
        <div className="p-6 border-b border-neutral-200 flex items-center justify-between">
          <div>
            <h3 className="text-neutral-900 mb-1">Hóa đơn chưa thanh toán</h3>
            <p className="text-sm text-neutral-600">Cần thu tiền trong tháng này</p>
          </div>
          <Link to="/bills" className="text-sm text-neutral-900 hover:underline">
            Xem tất cả
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-neutral-500">
            Đang tải danh sách hóa đơn chưa thanh toán...
          </div>
        ) : dashboardData.unpaidBills.length === 0 ? (
          <div className="p-8 text-center text-neutral-500">
            Chưa có dữ liệu hóa đơn chưa thanh toán
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {dashboardData.unpaidBills.map((bill) => (
              <div
                key={bill.id}
                className="p-6 flex items-center justify-between hover:bg-neutral-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-amber-50 rounded-lg">
                    <Receipt size={20} className="text-amber-600" />
                  </div>
                  <div>
                    <div className="font-medium text-neutral-900">
                      Phòng {bill.roomNumber}
                    </div>
                    <div className="text-sm text-neutral-600">Tháng {bill.monthYear}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-neutral-900">
                    {formatCurrency(bill.total)}
                  </div>
                  <div className="text-sm text-amber-600">Chưa thanh toán</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
