const tones = {
  High: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  Medium: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300",
  Low: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  Resolved: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  Cancelled:
"bg-gray-200 text-gray-700",
  Overdue: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  Within: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  "Due Soon": "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300",
  "In Progress": "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  Open: "bg-gray-200 text-gray-700 dark:bg-slate-700 dark:text-slate-200",
  Waiting: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
};
export default function Badge({ children }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tones[children] || tones.Open}`}>{children}</span>;
}
