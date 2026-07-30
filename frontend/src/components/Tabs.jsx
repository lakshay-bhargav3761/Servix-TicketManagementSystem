export default function Tabs({ tabs, activeTab, onChange }) {
  return (
    <div className="border-b border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-800">
      <div className="container-shell flex gap-4 overflow-x-auto sm:gap-8">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => onChange(tab.id)}
            className={`whitespace-nowrap border-b-2 px-2 py-4 text-sm font-medium transition ${
              activeTab === tab.id ? "border-brand-700 text-brand-700 dark:border-blue-400 dark:text-blue-400" : "border-transparent text-gray-500 hover:text-gray-700 dark:text-slate-400"
            }`}>
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}
