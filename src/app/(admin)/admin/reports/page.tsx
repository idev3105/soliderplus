import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function AdminReportsPage() {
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

  // Get today's date and last 7 days
  const today = new Date();
  const dates = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    return date.toISOString().split("T")[0];
  });

  // Get visits per day
  const visitsPromises = dates.map(async (date) => {
    const { count } = await supabase
      .from("visit_requests")
      .select("*", { count: "exact", head: true })
      .eq("visit_date", date)
      .eq("status", "approved");
    return { date, count: count || 0 };
  });

  const dailyVisits = await Promise.all(visitsPromises);
  const totalVisits = dailyVisits.reduce((sum, day) => sum + day.count, 0);
  const maxVisits = Math.max(...dailyVisits.map((d) => d.count), 1);

  // Get total stats
  const { count: totalAccounts } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true })
    .eq("role", "user");

  const { count: approvedAccounts } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true })
    .eq("role", "user")
    .eq("status", "approved");

  const { count: totalRequests } = await supabase
    .from("visit_requests")
    .select("*", { count: "exact", head: true });

  const { count: approvedRequests } = await supabase
    .from("visit_requests")
    .select("*", { count: "exact", head: true })
    .eq("status", "approved");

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
          <h1 className="text-2xl font-bold text-white">Báo cáo thống kê</h1>
          <p className="text-slate-400 mt-1">Tổng quan hoạt động hệ thống</p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5">
            <p className="text-slate-400 text-sm mb-1">Tổng tài khoản</p>
            <p className="text-2xl font-bold text-white">
              {totalAccounts || 0}
            </p>
            <p className="text-emerald-400 text-sm mt-1">
              {approvedAccounts || 0} đã duyệt
            </p>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5">
            <p className="text-slate-400 text-sm mb-1">Tổng yêu cầu</p>
            <p className="text-2xl font-bold text-white">
              {totalRequests || 0}
            </p>
            <p className="text-emerald-400 text-sm mt-1">
              {approvedRequests || 0} đã duyệt
            </p>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5">
            <p className="text-slate-400 text-sm mb-1">Khách 7 ngày</p>
            <p className="text-2xl font-bold text-white">{totalVisits}</p>
            <p className="text-slate-500 text-sm mt-1">lượt thăm</p>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5">
            <p className="text-slate-400 text-sm mb-1">Trung bình/ngày</p>
            <p className="text-2xl font-bold text-white">
              {(totalVisits / 7).toFixed(1)}
            </p>
            <p className="text-slate-500 text-sm mt-1">lượt thăm</p>
          </div>
        </div>

        {/* Daily Chart */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-8">
          <h2 className="text-lg font-semibold text-white mb-6">
            Lượt thăm 7 ngày gần đây
          </h2>

          <div className="space-y-4">
            {dailyVisits.reverse().map(({ date, count }) => {
              const percentage = (count / maxVisits) * 100;
              const isToday = date === today.toISOString().split("T")[0];

              return (
                <div key={date} className="flex items-center gap-4">
                  <div className="w-28 flex-shrink-0">
                    <p
                      className={`text-sm ${
                        isToday
                          ? "text-emerald-400 font-medium"
                          : "text-slate-400"
                      }`}
                    >
                      {new Date(date).toLocaleDateString("vi-VN", {
                        weekday: "short",
                        day: "numeric",
                        month: "numeric",
                      })}
                      {isToday && " (Nay)"}
                    </p>
                  </div>
                  <div className="flex-1 bg-slate-800 rounded-full h-8 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isToday
                          ? "bg-gradient-to-r from-emerald-500 to-teal-500"
                          : "bg-gradient-to-r from-purple-500/70 to-pink-500/70"
                      }`}
                      style={{ width: `${Math.max(percentage, 5)}%` }}
                    />
                  </div>
                  <div className="w-12 text-right">
                    <span className="text-white font-medium">{count}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Info */}
        <div className="bg-slate-700/30 border border-slate-700 rounded-xl p-4">
          <p className="text-slate-400 text-sm">
            📊 Báo cáo được cập nhật theo thời gian thực. Để xem chi tiết hơn,
            vui lòng truy cập Supabase Dashboard.
          </p>
        </div>
      </main>
    </div>
  );
}
