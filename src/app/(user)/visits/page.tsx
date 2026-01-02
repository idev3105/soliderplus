import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import type { VisitRequest, Unit } from "@/types/database";

export default async function VisitsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Get all visit requests with unit info
  const { data: visits } = (await supabase
    .from("visit_requests")
    .select(
      `
      *,
      unit:units(name)
    `
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })) as {
    data: (VisitRequest & { unit?: Unit })[] | null;
  };

  const statusConfig = {
    pending: {
      label: "Chờ duyệt",
      color: "bg-amber-500/20 text-amber-400 border-amber-500/30",
      icon: "⏳",
    },
    approved: {
      label: "Đã duyệt",
      color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
      icon: "✓",
    },
    rejected: {
      label: "Từ chối",
      color: "bg-red-500/20 text-red-400 border-red-500/30",
      icon: "✕",
    },
  };

  const relationshipLabels: Record<string, string> = {
    father: "Cha",
    mother: "Mẹ",
    spouse: "Vợ/Chồng",
    sibling: "Anh/Chị/Em",
    child: "Con",
    other: "Khác",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              </div>
              <span className="text-white font-semibold text-lg">
                Thăm Thân
              </span>
            </Link>
          </div>
          <Link
            href="/visits/new"
            className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl text-sm font-medium hover:from-emerald-600 hover:to-teal-600 transition-all flex items-center gap-2"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Đặt lịch mới
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <Link
            href="/dashboard"
            className="text-slate-400 hover:text-white text-sm mb-2 inline-flex items-center gap-1 transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Quay lại
          </Link>
          <h1 className="text-2xl font-bold text-white">Lịch sử thăm</h1>
          <p className="text-slate-400 mt-1">
            Danh sách tất cả yêu cầu thăm gặp của bạn
          </p>
        </div>

        {/* Visits List */}
        {visits && visits.length > 0 ? (
          <div className="space-y-4">
            {visits.map((visit) => (
              <div
                key={visit.id}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 hover:border-white/20 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-slate-700/50 rounded-xl flex items-center justify-center flex-shrink-0">
                      <svg
                        className="w-6 h-6 text-slate-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-white font-semibold text-lg">
                        {visit.soldier_name}
                      </h3>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <span className="px-2 py-1 bg-slate-700/50 rounded-lg text-slate-400 text-xs">
                          {visit.soldier_rank || "Không rõ cấp bậc"}
                        </span>
                        <span className="px-2 py-1 bg-slate-700/50 rounded-lg text-slate-400 text-xs">
                          {relationshipLabels[visit.relationship] ||
                            visit.relationship}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-3 text-sm text-slate-400">
                        <span className="flex items-center gap-1">
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                          {new Date(visit.visit_date).toLocaleDateString(
                            "vi-VN",
                            {
                              weekday: "long",
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            }
                          )}
                        </span>
                        <span className="flex items-center gap-1">
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          {visit.time_slot === "morning"
                            ? "Buổi sáng"
                            : "Buổi chiều"}
                        </span>
                      </div>
                      {visit.reason && (
                        <p className="text-slate-500 text-sm mt-2">
                          <span className="text-slate-400">Lý do:</span>{" "}
                          {visit.reason}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <span
                      className={`px-3 py-1.5 rounded-full text-sm font-medium border ${
                        statusConfig[visit.status].color
                      }`}
                    >
                      {statusConfig[visit.status].icon}{" "}
                      {statusConfig[visit.status].label}
                    </span>

                    {visit.status === "approved" && visit.qr_code && (
                      <Link
                        href={`/visits/${visit.id}`}
                        className="text-emerald-400 hover:text-emerald-300 text-sm font-medium transition-colors"
                      >
                        Xem mã QR →
                      </Link>
                    )}

                    {visit.status === "rejected" && visit.rejection_reason && (
                      <p className="text-red-400/70 text-sm max-w-xs text-right">
                        <span className="font-medium">Lý do:</span>{" "}
                        {visit.rejection_reason}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-12 text-center">
            <div className="w-20 h-20 bg-slate-700/50 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <svg
                className="w-10 h-10 text-slate-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">
              Chưa có lịch hẹn nào
            </h3>
            <p className="text-slate-400 mb-6">
              Bạn chưa đặt lịch thăm gặp quân nhân nào
            </p>
            <Link
              href="/visits/new"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-medium hover:from-emerald-600 hover:to-teal-600 transition-all"
            >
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
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Đặt lịch thăm ngay
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
