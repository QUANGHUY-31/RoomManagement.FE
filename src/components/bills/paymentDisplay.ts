import type { Bill, PaymentMethod, PaymentStatus, VnPayResult } from "../../types/bill";

export const paymentLabel: Record<PaymentStatus, string> = {
  Pending: "Đang chờ xác nhận",
  Success: "Thanh toán thành công",
  Failed: "Thanh toán thất bại",
  Expired: "Phiên thanh toán đã hết hạn",
  ReconciliationRequired: "Cần đối soát",
};

export const paymentMethodLabel: Record<PaymentMethod, string> = {
  VNPAY: "VNPAY",
  CASH: "Tiền mặt",
};

export const money = (amount: number) => `${amount.toLocaleString("vi-VN")} ₫`;

const failureReasons: Partial<Record<string, string>> = {
  "09": "Tài khoản hoặc thẻ chưa đăng ký Internet Banking.",
  "10": "Bạn đã vượt quá số lần xác thực thông tin cho phép.",
  "11": "Phiên thanh toán đã hết hạn.",
  "12": "Tài khoản hoặc thẻ đang bị khóa.",
  "13": "Mã OTP không chính xác.",
  "51": "Tài khoản không đủ số dư.",
  "65": "Tài khoản đã vượt hạn mức giao dịch trong ngày.",
  "75": "Ngân hàng đang bảo trì.",
  "79": "Bạn đã vượt quá số lần nhập sai mật khẩu thanh toán cho phép.",
};

export function paymentResultDisplay(result: VnPayResult) {
  const canRetry = result.billStatus === "Unpaid" && (result.status === "Failed" || result.status === "Expired");

  switch (result.status) {
    case "Success":
      return { title: paymentLabel.Success, description: "Hệ thống đã ghi nhận thanh toán.", tone: "success", canRetry } as const;
    case "Failed":
      return result.failureCode === "24"
        ? { title: "Bạn đã hủy thanh toán", description: "Giao dịch này đã được hủy tại VNPAY.", tone: "neutral", canRetry } as const
        : { title: "Thanh toán không thành công", description: failureReasons[result.failureCode ?? ""] ?? "VNPAY báo giao dịch thất bại.", tone: "error", canRetry } as const;
    case "Expired":
      return { title: paymentLabel.Expired, description: "Thời gian thanh toán của phiên này đã kết thúc.", tone: "neutral", canRetry } as const;
    case "Pending":
      return { title: "Đang xác nhận thanh toán", description: "Kết quả sẽ tự cập nhật khi hệ thống nhận được thông báo từ VNPAY.", tone: "pending", canRetry } as const;
    case "ReconciliationRequired":
      return { title: "Giao dịch cần đối soát", description: "Chủ trọ cần kiểm tra khoản thu này. Hãy chờ kết quả đối soát trước khi thanh toán tiếp.", tone: "warning", canRetry } as const;
  }
}

function secondsUntil(date: string | null, now: number) {
  const end = Date.parse(date ?? "");
  return end > now ? Math.ceil((end - now) / 1000) : 0;
}

export function paymentAction(bill: Bill, now: number) {
  const pendingSeconds = bill.latestVnPay?.status === "Pending"
    ? secondsUntil(bill.latestVnPay.expiresAt, now)
    : 0;
  const pending = pendingSeconds > 0;
  const retrySeconds = secondsUntil(bill.retryUntil, now);
  const newSession = bill.latestVnPay?.status === "Expired" ||
    (bill.latestVnPay?.status === "Pending" && !pending) ||
    (bill.retryUntil !== null && retrySeconds === 0);
  const label = retrySeconds > 0
    ? "Thử thanh toán lại"
    : newSession ? "Tạo phiên thanh toán mới" : "Thanh toán online";
  return { label, pending, pendingSeconds, retrySeconds };
}

export function countdown(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}
