import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ApproveRejectButtons } from "@/components/admin/ApproveRejectButtons";
import type { VisitRequest, Unit, Profile } from "@/types/database";

export default async function AdminRequestsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Check admin role
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") redirect("/dashboard");

  // Get pending requests with user info
  const { data: pendingRequests } = (await supabase
    .from("visit_requests")
    .select(
      `
      *,
      unit:units(name),
      profile:profiles(full_name, phone)
    `
    )
    .eq("status", "pending")
    .order("visit_date", { ascending: true })) as {
    data: (VisitRequest & { unit?: Unit; profile?: Profile })[] | null;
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
            <Link href="/admin" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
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
                Admin Panel
              </span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <Link
            href="/admin"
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
          <h1 className="text-2xl font-bold text-white">
            Duyệt yêu cầu thăm gặp
          </h1>
          <p className="text-slate-400 mt-1">
            Xem xét và phê duyệt các yêu cầu thăm
          </p>
        </div>

        {/* Requests List */}
        {pendingRequests && pendingRequests.length > 0 ? (
          <div className="space-y-4">
            {pendingRequests.map((request) => (
              <div
                key={request.id}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                  {/* Info */}
                  <div className="flex-1">
                    {/* Visitor Info */}
                    <div className="flex items-center gap-3 mb-4 pb-4 border-b border-slate-700/50">
                      <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                        <svg
                          className="w-5 h-5 text-blue-400"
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
                        <p className="text-slate-400 text-xs">Người yêu cầu</p>
                        <p className="text-white font-medium">
                          {request.profile?.full_name || "N/A"}
                        </p>
                        <p className="text-slate-500 text-sm">
                          {request.profile?.phone}
                        </p>
                      </div>
                    </div>

                    {/* Soldier Info */}
                    <div className="mb-4">
                      <p className="text-slate-500 text-xs mb-1">
                        Quân nhân cần thăm
                      </p>
                      <h3 className="text-white font-semibold text-lg">
                        {request.soldier_name}
                      </h3>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {request.soldier_rank && (
                          <span className="px-2 py-1 bg-slate-700/50 rounded-lg text-slate-400 text-xs">
                            {request.soldier_rank}
                          </span>
                        )}
                        {request.unit?.name && (
                          <span className="px-2 py-1 bg-slate-700/50 rounded-lg text-slate-400 text-xs">
                            {request.unit.name}
                          </span>
                        )}
                        <span className="px-2 py-1 bg-purple-500/20 rounded-lg text-purple-400 text-xs">
                          {relationshipLabels[request.relationship] ||
                            request.relationship}
                        </span>
                      </div>
                    </div>

                    {/* Visit Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-3 bg-slate-800/50 rounded-xl">
                        <p className="text-slate-500 text-xs mb-1">Ngày thăm</p>
                        <p className="text-white font-medium">
                          {new Date(request.visit_date).toLocaleDateString(
                            "vi-VN",
                            {
                              weekday: "short",
                              day: "numeric",
                              month: "numeric",
                              year: "numeric",
                            }
                          )}
                        </p>
                      </div>
                      <div className="p-3 bg-slate-800/50 rounded-xl">
                        <p className="text-slate-500 text-xs mb-1">Khung giờ</p>
                        <p className="text-white font-medium">
                          {request.time_slot === "morning"
                            ? "🌅 Buổi sáng"
                            : "🌆 Buổi chiều"}
                        </p>
                      </div>
                      <div className="p-3 bg-slate-800/50 rounded-xl">
                        <p className="text-slate-500 text-xs mb-1">
                          Yêu cầu lúc
                        </p>
                        <p className="text-white font-medium">
                          {new Date(request.created_at).toLocaleString("vi-VN")}
                        </p>
                      </div>
                    </div>

                    {request.reason && (
                      <div className="mt-3 p-3 bg-slate-800/50 rounded-xl">
                        <p className="text-slate-500 text-xs mb-1">
                          Lý do thăm
                        </p>
                        <p className="text-slate-300">{request.reason}</p>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex lg:flex-col gap-3 lg:w-40">
                    <ApproveRejectButtons type="request" id={request.id} />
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
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">
              Không có yêu cầu chờ duyệt
            </h3>
            <p className="text-slate-400">Tất cả yêu cầu đã được xử lý</p>
          </div>
        )}
      </main>
    </div>
  );
}
