"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface ApproveRejectButtonsProps {
  type: "account" | "request";
  id: string;
}

export function ApproveRejectButtons({ type, id }: ApproveRejectButtonsProps) {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState<"approve" | "reject" | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const handleApprove = async () => {
    setLoading("approve");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (type === "account") {
        await supabase
          .from("profiles")
          .update({ status: "approved", updated_at: new Date().toISOString() })
          .eq("id", id);
      } else {
        // Generate QR code (simple UUID-based)
        const qrCode = `VISIT-${id}-${Date.now()}`;

        await supabase
          .from("visit_requests")
          .update({
            status: "approved",
            qr_code: qrCode,
            reviewed_by: user?.id,
            reviewed_at: new Date().toISOString(),
          })
          .eq("id", id);
      }

      router.refresh();
    } catch (error) {
      console.error("Error approving:", error);
    } finally {
      setLoading(null);
    }
  };

  const handleReject = async () => {
    if (type === "request" && !rejectReason.trim()) {
      return;
    }

    setLoading("reject");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (type === "account") {
        await supabase
          .from("profiles")
          .update({ status: "rejected", updated_at: new Date().toISOString() })
          .eq("id", id);
      } else {
        await supabase
          .from("visit_requests")
          .update({
            status: "rejected",
            rejection_reason: rejectReason,
            reviewed_by: user?.id,
            reviewed_at: new Date().toISOString(),
          })
          .eq("id", id);
      }

      setShowRejectModal(false);
      router.refresh();
    } catch (error) {
      console.error("Error rejecting:", error);
    } finally {
      setLoading(null);
    }
  };

  return (
    <>
      <button
        onClick={handleApprove}
        disabled={loading !== null}
        className="flex-1 py-2.5 px-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-medium rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading === "approve" ? (
          <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        ) : (
          <>
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
            Duyệt
          </>
        )}
      </button>

      <button
        onClick={() =>
          type === "request" ? setShowRejectModal(true) : handleReject()
        }
        disabled={loading !== null}
        className="flex-1 py-2.5 px-4 bg-red-500/20 hover:bg-red-500/30 text-red-400 font-medium rounded-xl border border-red-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading === "reject" ? (
          <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        ) : (
          <>
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
            Từ chối
          </>
        )}
      </button>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-white mb-4">
              Lý do từ chối
            </h3>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Nhập lý do từ chối yêu cầu này..."
              rows={4}
              className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 resize-none mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowRejectModal(false)}
                className="flex-1 py-2.5 px-4 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-xl transition-all"
              >
                Huỷ
              </button>
              <button
                onClick={handleReject}
                disabled={!rejectReason.trim() || loading === "reject"}
                className="flex-1 py-2.5 px-4 bg-red-500 hover:bg-red-600 text-white font-medium rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Xác nhận từ chối
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
