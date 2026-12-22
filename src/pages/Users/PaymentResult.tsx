import { useCallback, useState } from "react";
import { CircleAlert, CircleCheck, CircleHelp, Clock, LoaderCircle, X } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { money, paymentResultDisplay } from "../../components/bills/paymentDisplay";
import { useBillData } from "../../components/bills/useBillData";
import { Button } from "../../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { getVnPayStatus } from "../../services/billService";
import type { VnPayResult } from "../../types/bill";

const shouldPoll = (result: VnPayResult) => result.status === "Pending";

const resultStyles = {
  success: { Icon: CircleCheck, color: "bg-emerald-50 text-emerald-700" },
  error: { Icon: CircleAlert, color: "bg-red-50 text-red-700" },
  warning: { Icon: CircleAlert, color: "bg-amber-50 text-amber-800" },
  pending: { Icon: Clock, color: "bg-blue-50 text-blue-700" },
  neutral: { Icon: X, color: "bg-neutral-100 text-neutral-700" },
};

function ResultDialog({ result, error, loading = false, onRefresh }: {
  result?: VnPayResult | null;
  error?: string | null;
  loading?: boolean;
  onRefresh?: () => Promise<void>;
}) {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(false);
  const view = result ? paymentResultDisplay(result) : null;
  const { Icon, color } = view ? resultStyles[view.tone] : {
    Icon: loading ? LoaderCircle : CircleHelp,
    color: "bg-neutral-100 text-neutral-700",
  };
  const title = view?.title ?? (loading ? "Đang tải kết quả thanh toán" : "Chưa xem được kết quả thanh toán");
  const description = view?.description ?? (loading
    ? "Đang kiểm tra kết quả giao dịch VNPAY."
    : "Bạn có thể kiểm tra lại trạng thái từ danh sách hóa đơn.");
  const billPath = result ? `/my-bill#bill-${result.billId}` : "/my-bill";
  const canRetry = !!view?.canRetry && !error;

  async function checkAgain() {
    if (!onRefresh || checking) return;
    setChecking(true);
    try {
      await onRefresh();
    } finally {
      setChecking(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) void navigate(billPath, { replace: true }); }}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md sm:p-7">
        <DialogHeader className="gap-3 pr-6">
          <div className={`w-fit rounded-xl p-3 ${color}`}>
            <Icon size={27} className={loading ? "motion-safe:animate-spin" : undefined} aria-hidden="true" />
          </div>
          <div role="status" aria-live="polite" className="space-y-2">
            <DialogTitle className="text-xl leading-tight">{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </div>
        </DialogHeader>

        {result && (
          <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-sm">
            <dt className="text-neutral-600">Mã hóa đơn</dt><dd className="text-right font-medium">#{result.billId}</dd>
            <dt className="text-neutral-600">Số tiền giao dịch</dt><dd className="text-right font-semibold tabular-nums">{money(result.amount)}</dd>
            <dt className="text-neutral-600">Trạng thái hóa đơn</dt>
            <dd className="text-right font-medium">{result.billStatus === "Paid" ? "Đã thanh toán" : "Chưa thanh toán"}</dd>
          </dl>
        )}
        {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <DialogFooter>
          {onRefresh && (error || result?.status === "Pending") && (
            <Button type="button" variant="outline" onClick={() => void checkAgain()} disabled={checking}>
              {checking ? "Đang kiểm tra…" : "Kiểm tra lại trạng thái"}
            </Button>
          )}
          <Button asChild>
            <Link to={billPath} replace>{canRetry ? "Thử lại" : "Về hóa đơn"}</Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Result({ txnRef }: { txnRef: string }) {
  const load = useCallback((signal: AbortSignal) => getVnPayStatus(txnRef, signal), [txnRef]);
  const { data, error, loading, refresh } = useBillData(load, 3000, shouldPoll);
  return <ResultDialog result={data} error={error} loading={loading} onRefresh={refresh} />;
}

export default function PaymentResult() {
  const [params] = useSearchParams();
  const txnRef = params.get("txnRef");

  return txnRef && !params.has("invalid")
    ? <Result key={txnRef} txnRef={txnRef} />
    : <ResultDialog error="Không xác minh được thông tin giao dịch." />;
}
