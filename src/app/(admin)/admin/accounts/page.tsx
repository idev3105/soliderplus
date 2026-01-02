import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ApproveRejectButtons } from "@/components/admin/ApproveRejectButtons";
import type { Profile } from "@/types/database";

export default async function AdminAccountsPage() {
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

  // Get pending accounts
  const { data: pendingAccounts } = (await supabase
    .from("profiles")
    .select("*")
    .eq("status", "pending")
    .eq("role", "user")
    .order("created_at", { ascending: false })) as { data: Profile[] | null };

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
          <h1 className="text-2xl font-bold text-white">Duyệt tài khoản</h1>
          <p className="text-slate-400 mt-1">
            Xác minh thông tin người thân đăng ký
          </p>
        </div>

        {/* Accounts List */}
        {pendingAccounts && pendingAccounts.length > 0 ? (
          <div className="space-y-4">
            {pendingAccounts.map((account) => (
              <div
                key={account.id}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                  {/* Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center">
                        <svg
                          className="w-6 h-6 text-amber-400"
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
                          {account.full_name}
                        </h3>
                        <p className="text-slate-400 text-sm">
                          Đăng ký lúc:{" "}
                          {new Date(account.created_at).toLocaleString("vi-VN")}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                      <div className="p-3 bg-slate-800/50 rounded-xl">
                        <p className="text-slate-500 text-xs mb-1">
                          Số điện thoại
                        </p>
                        <p className="text-white font-medium">
                          {account.phone}
                        </p>
                      </div>
                      <div className="p-3 bg-slate-800/50 rounded-xl">
                        <p className="text-slate-500 text-xs mb-1">Số CCCD</p>
                        <p className="text-white font-medium">{account.cccd}</p>
                      </div>
                    </div>

                    {/* CCCD Images */}
                    <div className="grid grid-cols-2 gap-3">
                      {account.cccd_front_url && (
                        <div>
                          <p className="text-slate-500 text-xs mb-2">
                            CCCD mặt trước
                          </p>
                          <a
                            href={account.cccd_front_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block aspect-video bg-slate-800 rounded-xl overflow-hidden hover:ring-2 hover:ring-emerald-500/50 transition-all"
                          >
                            <img
                              src={account.cccd_front_url}
                              alt="CCCD Front"
                              className="w-full h-full object-cover"
                            />
                          </a>
                        </div>
                      )}
                      {account.cccd_back_url && (
                        <div>
                          <p className="text-slate-500 text-xs mb-2">
                            CCCD mặt sau
                          </p>
                          <a
                            href={account.cccd_back_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block aspect-video bg-slate-800 rounded-xl overflow-hidden hover:ring-2 hover:ring-emerald-500/50 transition-all"
                          >
                            <img
                              src={account.cccd_back_url}
                              alt="CCCD Back"
                              className="w-full h-full object-cover"
                            />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex lg:flex-col gap-3 lg:w-40">
                    <ApproveRejectButtons type="account" id={account.id} />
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
              Không có tài khoản chờ duyệt
            </h3>
            <p className="text-slate-400">Tất cả tài khoản đã được xử lý</p>
          </div>
        )}
      </main>
    </div>
  );
}
