const tones = {
  blue: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  orange: "bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-300",
  green: "bg-green-100 text-green-600 dark:bg-green-950 dark:text-green-300",
  red: "bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-300",
};

export default function StatCard({ label, value, icon, tone = "blue" }) {
  return (
    <div className="card flex items-center justify-between p-4">
      <div>
        <p className="text-sm text-gray-500 dark:text-slate-400">{label}</p>
        <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
      </div>
      <span className={`flex h-12 w-12 items-center justify-center rounded-lg text-xl ${tones[tone]}`}>{icon}</span>
    </div>
  );
}
