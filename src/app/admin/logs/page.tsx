import { prisma } from "@/lib/prisma";
import { FileText } from "lucide-react";

export const instant = false;
export const metadata = { title: "لاگ‌های ادمین" };

export default async function AdminLogsPage() {
  const logs = await prisma.adminLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  // گرفتن اطلاعات کاربران مربوطه
  const userIds = [...new Set(logs.map((l) => l.userId))];
  const users = await prisma.user.findMany({
    where: { id: { in: userIds } },
    select: { id: true, name: true, email: true },
  });
  const userMap = new Map(users.map((u) => [u.id, u]));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-gray-800">لاگ‌های ادمین</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          {logs.length.toLocaleString("fa-IR")} فعالیت ثبت‌شده
        </p>
      </div>

      {logs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center">
          <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-sm font-bold text-gray-700">هنوز لاگی ثبت نشده</p>
        </div>
      ) : (
        <div className="space-y-2">
          {logs.map((l) => {
            const u = userMap.get(l.userId);
            return (
              <div
                key={l.id}
                className="bg-white rounded-2xl border border-gray-100 p-3 shadow-sm"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold bg-brand-50 text-brand-700 px-2 py-0.5 rounded">
                    {l.action}
                  </span>
                  <span className="text-[10px] text-gray-400">
                    {new Date(l.createdAt).toLocaleString("fa-IR")}
                  </span>
                </div>
                <div className="text-xs text-gray-700 leading-relaxed">
                  {l.details}
                </div>
                <div className="text-[10px] text-gray-500 mt-1">
                  توسط: {u?.name || "—"} ({u?.email})
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
