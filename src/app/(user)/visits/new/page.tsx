"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Unit, Relationship } from "@/types/database";

export default function NewVisitPage() {
  const router = useRouter();
  const supabase = createClient();

  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    soldierName: "",
    soldierRank: "",
    soldierUnitId: "",
    relationship: "" as Relationship | "",
    visitDate: "",
    timeSlot: "" as "morning" | "afternoon" | "",
    reason: "",
  });

  useEffect(() => {
    // Load units
    const loadUnits = async () => {
      const { data } = await supabase.from("units").select("*").order("name");
      if (data) setUnits(data);
    };
    loadUnits();
  }, [supabase]);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }

      // Validate form
      if (
        !formData.soldierName ||
        !formData.relationship ||
        !formData.visitDate ||
        !formData.timeSlot
      ) {
        setError("Vui lòng điền đầy đủ thông tin bắt buộc");
        setLoading(false);
        return;
      }

      // Check if date is in the future
      const visitDate = new Date(formData.visitDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (visitDate < today) {
        setError("Ngày thăm phải từ hôm nay trở đi");
        setLoading(false);
        return;
      }

      // Insert visit request
      const { error: insertError } = await supabase
        .from("visit_requests")
        .insert({
          user_id: user.id,
          soldier_name: formData.soldierName,
          soldier_rank: formData.soldierRank || null,
          soldier_unit_id: formData.soldierUnitId || null,
          relationship: formData.relationship,
          visit_date: formData.visitDate,
          time_slot: formData.timeSlot,
          reason: formData.reason || null,
        });

      if (insertError) {
        console.error("Insert error:", insertError);
        setError("Không thể tạo yêu cầu. Vui lòng thử lại.");
        setLoading(false);
        return;
      }

      // Success - redirect
      router.push("/visits?created=true");
      router.refresh();
    } catch {
      setError("Đã có lỗi xảy ra, vui lòng thử lại");
    } finally {
      setLoading(false);
    }
  };

  const relationships = [
    { value: "father", label: "Cha" },
    { value: "mother", label: "Mẹ" },
    { value: "spouse", label: "Vợ/Chồng" },
    { value: "sibling", label: "Anh/Chị/Em" },
    { value: "child", label: "Con" },
    { value: "other", label: "Khác" },
  ];

  const ranks = [
    "Binh nhì",
    "Binh nhất",
    "Hạ sĩ",
    "Trung sĩ",
    "Thượng sĩ",
    "Chuẩn uý",
    "Thiếu uý",
    "Trung uý",
    "Thượng uý",
    "Đại uý",
    "Thiếu tá",
    "Trung tá",
    "Thượng tá",
    "Đại tá",
    "Thiếu tướng",
    "Trung tướng",
    "Thượng tướng",
    "Đại tướng",
  ];

  // Get min date (today)
  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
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
            <span className="text-white font-semibold text-lg">Thăm Thân</span>
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <Link
            href="/visits"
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
          <h1 className="text-2xl font-bold text-white">Đặt lịch thăm mới</h1>
          <p className="text-slate-400 mt-1">
            Điền thông tin để đăng ký thăm quân nhân
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Soldier Info */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <svg
                className="w-5 h-5 text-emerald-400"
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
              Thông tin quân nhân
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Họ và tên quân nhân <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  name="soldierName"
                  value={formData.soldierName}
                  onChange={handleInputChange}
                  placeholder="Nguyễn Văn A"
                  className="block w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Cấp bậc
                  </label>
                  <select
                    name="soldierRank"
                    value={formData.soldierRank}
                    onChange={handleInputChange}
                    className="block w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                  >
                    <option value="">Chọn cấp bậc</option>
                    {ranks.map((rank) => (
                      <option key={rank} value={rank}>
                        {rank}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Đơn vị
                  </label>
                  <select
                    name="soldierUnitId"
                    value={formData.soldierUnitId}
                    onChange={handleInputChange}
                    className="block w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                  >
                    <option value="">Chọn đơn vị</option>
                    {units.map((unit) => (
                      <option key={unit.id} value={unit.id}>
                        {unit.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Quan hệ với quân nhân <span className="text-red-400">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {relationships.map((rel) => (
                    <label
                      key={rel.value}
                      className={`flex items-center justify-center px-4 py-3 rounded-xl border cursor-pointer transition-all ${
                        formData.relationship === rel.value
                          ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400"
                          : "bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-600"
                      }`}
                    >
                      <input
                        type="radio"
                        name="relationship"
                        value={rel.value}
                        checked={formData.relationship === rel.value}
                        onChange={handleInputChange}
                        className="sr-only"
                      />
                      {rel.label}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Visit Info */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <svg
                className="w-5 h-5 text-emerald-400"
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
              Thông tin lịch hẹn
            </h2>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Ngày thăm <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="date"
                    name="visitDate"
                    value={formData.visitDate}
                    onChange={handleInputChange}
                    min={today}
                    className="block w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Khung giờ <span className="text-red-400">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label
                      className={`flex items-center justify-center px-4 py-3 rounded-xl border cursor-pointer transition-all ${
                        formData.timeSlot === "morning"
                          ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400"
                          : "bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-600"
                      }`}
                    >
                      <input
                        type="radio"
                        name="timeSlot"
                        value="morning"
                        checked={formData.timeSlot === "morning"}
                        onChange={handleInputChange}
                        className="sr-only"
                      />
                      🌅 Buổi sáng
                    </label>
                    <label
                      className={`flex items-center justify-center px-4 py-3 rounded-xl border cursor-pointer transition-all ${
                        formData.timeSlot === "afternoon"
                          ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400"
                          : "bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-600"
                      }`}
                    >
                      <input
                        type="radio"
                        name="timeSlot"
                        value="afternoon"
                        checked={formData.timeSlot === "afternoon"}
                        onChange={handleInputChange}
                        className="sr-only"
                      />
                      🌆 Buổi chiều
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Lý do thăm
                </label>
                <textarea
                  name="reason"
                  value={formData.reason}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Mô tả lý do thăm gặp (không bắt buộc)"
                  className="block w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all resize-none"
                />
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
              <p className="text-red-400">{error}</p>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex gap-4">
            <Link
              href="/visits"
              className="flex-1 py-3 px-4 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-xl transition-all text-center"
            >
              Huỷ
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 px-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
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
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Đang gửi...
                </span>
              ) : (
                "Gửi yêu cầu"
              )}
            </button>
          </div>

          {/* Note */}
          <div className="p-4 bg-slate-700/30 border border-slate-700 rounded-xl">
            <p className="text-slate-400 text-sm">
              <span className="text-slate-300 font-medium">Lưu ý:</span> Sau khi
              gửi yêu cầu, admin sẽ xem xét và phản hồi trong thời gian sớm
              nhất. Bạn sẽ nhận được thông báo khi lịch hẹn được duyệt hoặc từ
              chối.
            </p>
          </div>
        </form>
      </main>
    </div>
  );
}
