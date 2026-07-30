import usePreventBack from "../hooks/usePreventBack";
import AppLayout from "../components/AppLayout";
import Badge from "../components/Badge";
import PageHeader from "../components/PageHeader";
import { clearAllEscalations } from "../api/escalationApi";
import ProfileForm from "../components/ProfileForm";
import StatCard from "../components/StatCard";
import { useEffect, useMemo, useState } from "react";
import { getEscalations } from "../api/escalationApi";
import { useAuth } from "../context/AuthContext";
import {
  getCategories,
  getRules,
  saveRule,
} from "../api/slaApi";
import {
  updateProfile,
  changePassword,
} from "../api/authApi";
import {
  getAllRequests,
  assignRequest,
  getStaff,
  reassignRequest,
} from "../api/requestApi";
const tabs = [
  { id: "analytics", label: "Analytics" }, { id: "allRequests", label: "All Requests" },
  { id: "Overdue", label: "Overdue Requests" }, { id: "slaRules", label: "SLA Management" },
  { id: "staffPerformance", label: "Staff Performance" }, { id: "profile", label: "Profile" },
];
const emptyRule = { category: "", priority: "", allowedTime: "", warningThreshold: "" };

export default function AdminDashboard() {
    usePreventBack();
 const { user } = useAuth();

const [requests, setRequests] = useState([]);
const [allRequests, setAllRequests] = useState([]);
const [staff, setStaff] = useState([]);
const [selectedStaff, setSelectedStaff] = useState({});
const [rules, setRules] = useState([]);
const [categories, setCategories] = useState([]);
const [tab, setTab] = useState("analytics");
  const [filters, setFilters] = useState({ category: "all", sla: "all", staff: "all" });
  const [selectedId, setSelectedId] = useState("");
  const [rule, setRule] = useState(emptyRule);
  const [escalations, setEscalations] = useState([]);
  const [page, setPage] = useState(1);
const [totalPages, setTotalPages] = useState(1);
const [currentPage, setCurrentPage] = useState(1);

const rulesPerPage = 10;
const [chartFilter, setChartFilter] = useState("all");
useEffect(() => {
  loadEscalations();

  loadData();
}, [page]);
const loadData = async () => {
  try {

    const res = await getAllRequests(page, 10);

    setRequests(res.data.requests);
    setTotalPages(res.data.totalPages);

    const analyticsRes = await getAllRequests(1, 100000);
    console.log("ALL REQUESTS");
    setAllRequests(analyticsRes.data.requests);
    console.log(analyticsRes.data.requests);

    const staffRes = await getStaff();
    setStaff(staffRes.data);
    console.log("Staff List:", staffRes.data);
    const categoryRes = await getCategories();

setCategories(categoryRes.data);
const ruleRes = await getRules();
setRules(ruleRes.data);
    console.log("STAFF");
console.log(staffRes.data);

  } catch (err) {
    console.error(err);
  }
};
const loadEscalations = async () => {
  try {
    const res = await getEscalations();
    setEscalations(res.data);
  } catch (err) {
    console.error(err);
  }
};
const handleClearAll = async () => {

  if (!window.confirm("Are you sure you want to clear all escalated requests?")) {
    return;
  }

  try {

    await clearAllEscalations();

    await loadEscalations();

    alert("Escalated requests cleared successfully.");

  } catch (err) {

    console.error(err);

    alert("Failed to clear escalations.");

  }

};
  const staffName = (assignedTo) => {
  if (!assignedTo) return "Unassigned";

  // If backend already populated assignedTo
  if (typeof assignedTo === "object") {
    return assignedTo.name || "Unassigned";
  }

  // If only an ID is present
  const member = staff.find(
    (s) => s._id.toString() === assignedTo.toString()
  );

  return member ? member.name : "Unassigned";
};
  const selected = requests.find((request) => request._id === selectedId);
  const Overdue = allRequests.filter((request) => request.slaStatus === "Overdue");
  const resolved = allRequests.filter((request) => request.status === "Resolved");
  const averageHours = resolved.length ? Math.round(resolved.reduce((sum, request) => sum + (new Date(request.updatedAt) - new Date(request.createdAt)) / 3_600_000, 0) / resolved.length) : 0;
const activeStaff = new Set(
  allRequests
    .filter(
      (r) =>
        r.assignedTo &&
        r.status !== "Resolved"
    )
    .map((r) => r.assignedTo._id)
).size;
const filtered = useMemo(() => {

  const statusOrder = {
    "Waiting for Assignment": 0,
    "Open": 1,
    "In Progress": 2,
    "Resolved": 3,
  };

  return requests
    .filter((request) =>
      (filters.category === "all" || request.category === filters.category) &&
      (filters.sla === "all" || request.slaStatus === filters.sla) &&
      (filters.staff === "all" ||
        (filters.staff === "unassigned"
          ? !request.assignedTo
          : request.assignedTo?._id === filters.staff))
    )
    .sort((a, b) => {
      return (
        (statusOrder[a.status] ?? 999) -
        (statusOrder[b.status] ?? 999)
      );
    });

}, [requests, filters]);
const statuses = ["Open", "In Progress", "Waiting", "Resolved"].map((status) => ({
  status,
  count: allRequests.filter(
    (request) => request.status === status
  ).length,
}));
 const priorities = ["High", "Medium", "Low"].map((priority) => ({
  priority,
  count: allRequests.filter(
    (request) => request.priority === priority
  ).length,
}));
const indexOfLastRule = currentPage * rulesPerPage;

const indexOfFirstRule =
  indexOfLastRule - rulesPerPage;

const currentRules =
  rules.slice(
    indexOfFirstRule,
    indexOfLastRule
  );

const totalRulePages = Math.ceil(
  rules.length / rulesPerPage
);
const ruleSubmit = async (event) => {
  event.preventDefault();

  try {
    await saveRule({
      ...rule,
      allowedTime: Number(rule.allowedTime),
      warningThreshold: Number(rule.warningThreshold),
    });

    const ruleRes = await getRules();

    setRules(ruleRes.data);

    setRule(emptyRule);

    alert("SLA Rule saved successfully.");

    await loadData();

  } catch (err) {
    console.error(err);

    alert("Failed to save SLA Rule.");
  }
};
const handleReassign = async (requestId) => {

  try {

    if (!selectedStaff[requestId]) {
      alert("Please select a staff member.");
      return;
    }

    await reassignRequest(
      requestId,
      selectedStaff[requestId]
    );

    alert("Request reassigned successfully.");

    await loadData();

    await loadEscalations();

  } catch (err) {

    console.error(err);

    alert("Failed to reassign request.");

  }

};
const handleManualAssign = async () => {
  try {

    const staffId = selectedStaff[selected._id];

    if (!staffId) {
      alert("Please select a staff member.");
      return;
    }

    await reassignRequest(
      selected._id,
      staffId
    );

    alert("Request assigned successfully.");

    await loadData();
    await loadEscalations();

    setSelectedId("");

  } catch (err) {

    console.error(err);

    alert("Failed to assign request.");

  }
};
const handleProfileSave = async (changes) => {
  try {
    const response = await updateProfile({
      name: changes.name,
      mobile: changes.mobile,
    });

    if (changes.password && changes.password.trim() !== "") {
      await changePassword({
        newPassword: changes.password,
      });
    }

    localStorage.setItem(
      "user",
      JSON.stringify(response.data.user)
    );

    alert(
      changes.password
        ? "Profile & Password updated successfully."
        : "Profile updated successfully."
    );

    window.location.reload();

  } catch (err) {
    console.error(err);
    alert("Failed to update profile.");
  }
};
  return (
    <AppLayout user={user} tabs={tabs} activeTab={tab} onTabChange={setTab} admin>
      {tab === "analytics" && <>
        <PageHeader title="Analytics Dashboard" subtitle="Overview of system performance and metrics" />
       <div className="mb-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">

  <div
    onClick={() => setTab("allRequests")}
    className="cursor-pointer transition-all duration-200 hover:scale-[1.02] hover:shadow-lg"
  >
    <StatCard
      label="Total Requests"
      value={allRequests.length}
      icon="▤"
    />
  </div>

  <div
   onClick={() => {
  setTab("Overdue");
}}
    className="cursor-pointer transition-all duration-200 hover:scale-[1.02] hover:shadow-lg"
  >
    <StatCard
      label="Overdue Requests"
      value={Overdue.filter((r) => r.status !== "Resolved").length}
      icon="!"
      tone="red"
    />
  </div>

  <div
    onClick={() => setTab("allRequests")}
    className="cursor-pointer transition-all duration-200 hover:scale-[1.02] hover:shadow-lg"
  >
    <StatCard
      label="Avg Resolution Time"
      value={`${averageHours}h`}
      icon="◷"
      tone="green"
    />
  </div>

  <div
    onClick={() => {
  setTab("staffPerformance");
}}
    className="cursor-pointer transition-all duration-200 hover:scale-[1.02] hover:shadow-lg"
  >
    <StatCard
      label="Active Staff"
      value={activeStaff}
      icon="●"
    />
  </div>

</div>
<section className="card mb-6">
<div className="mb-4 flex items-center justify-between">

  <h2 className="text-lg font-semibold text-red-600">
    🚨 Escalated Requests
  </h2>

  <div className="flex gap-3">

    <button
      onClick={handleClearAll}
      className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
    >
      Clear All
    </button>

    <button
      onClick={() => setTab("Overdue")}
      className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
    >
      View All →
    </button>

  </div>

</div>
  {escalations.length === 0 ? (

    <p className="text-gray-500">
      No escalated requests.
    </p>

  ) : (

    <div className="max-h-[520px] overflow-y-auto pr-2 space-y-4">

      {escalations.map((item) => (

        <div
          key={item._id}
         className="rounded-xl border border-red-200 bg-red-50 p-5 transition hover:-translate-y-1 hover:border-red-400 hover:shadow-lg"
        >

         <div className="flex items-start justify-between">

            <div>

              <h3 className="text-lg font-bold text-red-700">
                {item.request?.reqId}
              </h3>

              <p className="text-sm text-gray-700">
                {item.message}
              </p>
<div className="mt-3 flex flex-wrap gap-6 text-sm">

  <span>
    <b>Created By:</b>{" "}
    {item.request?.user?.name || "Unknown"}
  </span>

  <span>
    <b>Assigned To:</b>{" "}
    {item.request?.assignedTo?.name || "Not Assigned"}
  </span>

</div>

            </div>
              <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white">
        Escalated
    </span>

           

          </div>

        </div>

      ))}

    </div>

  )}

</section>
        <div className="grid gap-6 lg:grid-cols-2">
         <section className="card transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"><h2 className="mb-6 text-lg font-semibold">Request Status Distribution</h2><div className="space-y-4">{statuses.map(({ status, count }) =><div
  key={status}
  className="cursor-pointer"
  onClick={() => {
    setFilters({
      ...filters,
      sla: "all",
    });

    setTab("allRequests");
  }}
><div className="mb-1 flex justify-between text-sm"><span>

{status === "Open" && "🔵 "}
{status === "In Progress" && "🟡 "}
{status === "Waiting" && "🟣 "}
{status === "Resolved" && "🟢 "}

{status}

</span><b>{count}</b></div><div className="group relative h-3 cursor-pointer overflow-visible rounded-full bg-gray-200 dark:bg-slate-700">

  <div
    className={`h-3 rounded-full transition-all duration-300 group-hover:h-4 group-hover:shadow-lg ${
      status === "Resolved"
        ? "bg-green-500"
        : status === "Waiting"
        ? "bg-purple-500"
        : status === "In Progress"
        ? "bg-yellow-500"
        : "bg-blue-500"
    }`}
    style={{
      width: `${allRequests.length
        ? (count / allRequests.length) * 100
        : 0}%`,
    }}
  />

  <div className="absolute left-1/2 top-[-65px] hidden -translate-x-1/2 rounded-lg bg-slate-900 px-3 py-2 text-xs text-white shadow-xl group-hover:block">

    <div className="font-semibold">
      {status}
    </div>

    <div>
      {count} Requests
    </div>

    <div>
      {(
        (count / Math.max(1, allRequests.length)) *
        100
      ).toFixed(1)}
      %
    </div>

  </div>

</div></div>)}</div></section>
          <section className="card transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"><h2 className="mb-6 text-lg font-semibold">Priority Breakdown</h2><div className="flex h-56 items-end justify-around gap-6 border-b border-gray-200 px-8 dark:border-slate-700">{priorities.map(({ priority, count }, index) => <div key={priority} className="flex h-full flex-1 flex-col justify-end text-center"><span className="mb-2 font-bold">{count}</span><div
  className={`group relative mx-auto w-full max-w-24 cursor-pointer rounded-t transition-all duration-300 hover:-translate-y-3 hover:shadow-xl ${
[
  "bg-red-500",
  "bg-orange-500",
  "bg-green-500",
][index]
  }`}
  style={{
    height: `${Math.max(
      8,
      (count /
        Math.max(
          1,
          ...priorities.map((item) => item.count)
        )) *
        75
    )}%`,
  }}
>

  <div className="absolute left-1/2 top-[-72px] hidden -translate-x-1/2 rounded-lg bg-slate-900 px-3 py-2 text-xs text-white shadow-xl group-hover:block">

    <div className="font-semibold">
      {priority}
    </div>

    <div>
      {count} Requests
    </div>

    <div>
      {(
        (count / Math.max(1, allRequests.length)) *
        100
      ).toFixed(1)}
      %
    </div>

  </div>

</div><span
  className={`mt-2 font-medium ${
    priority === "High"
      ? "text-red-600"
      : priority === "Medium"
      ? "text-orange-600"
      : "text-green-600"
  }`}
>
  {priority}
</span></div>)}</div></section>
        </div>
      </>}

      {tab === "allRequests" && <>
        <PageHeader title="All Requests" subtitle="View and manage all service requests" />
    <div className="card mb-6 flex flex-wrap items-end gap-4">

  <Filter
    label="Category"
    value={filters.category}
    onChange={(value) =>
      setFilters({ ...filters, category: value })
    }
  options={[
  "all",
  ...categories,
]}
  />

  <Filter
    label="SLA Status"
    value={filters.sla}
    onChange={(value) =>
      setFilters({ ...filters, sla: value })
    }
    options={[
      "all",
      "Within",
      "Due Soon",
      "Overdue",
    ]}
  />

  <Filter
    label="Staff"
    value={filters.staff}
    onChange={(value) =>
      setFilters({ ...filters, staff: value })
    }
    options={[
      "all",
      "unassigned",
      ...staff.map((member) => member._id),
    ]}
    labels={{
      ...Object.fromEntries(
        staff.map((member) => [member._id, member.name])
      ),
      all: "All Staff",
      unassigned: "Unassigned",
    }}
  />

  <button
    className="btn-secondary"
    onClick={() =>
      setFilters({
        category: "all",
        sla: "all",
        staff: "all",
      })
    }
  >
    Clear Filters
  </button>

</div>
        <RequestsTable requests={filtered} staffName={staffName} onView={setSelectedId} />
        <div className="mt-6 flex items-center justify-between">

  <button
    className="btn-secondary"
    disabled={page === 1}
    onClick={() => setPage((p) => p - 1)}
  >
    Previous
  </button>

  <span className="text-sm font-medium">
    Page {page} of {totalPages}
  </span>

  <button
    className="btn-secondary"
    disabled={page === totalPages}
    onClick={() => setPage((p) => p + 1)}
  >
    Next
  </button>

</div>
      </>}

      {tab === "Overdue" && <>
        <PageHeader title="Overdue Requests" subtitle="Manage SLA Overdue and time-exceeded requests" />
        <div className="mb-6 grid gap-6 sm:grid-cols-2"><StatCard label="Total Overdue" value={Overdue.length} icon="!" tone="red" /><StatCard label="Critical Priority" value={Overdue.filter((r) => r.priority === "High").length} icon="⚡" tone="orange" /></div>
        <div className="table-wrap"><table className="data-table"><thead>
<tr>
{
[
"Request ID",
"Title",
"Created By",
"Category",
"Priority",
"Assigned To",
"Time Exceeded",
"Reassign",
"Action"
].map((item) => <th key={item}>{item}</th>)}</tr></thead>
          <tbody>{Overdue.map((request) => <tr key={request._id}><td>{request.reqId}</td><td>

  <div className="flex items-center gap-2">

    <span>
      {request.title}
    </span>

    {request.needsSlaRule && (

      <span
        title="No SLA rule exists for this category. Please create one from SLA Management."
        className="cursor-help text-amber-500"
      >
        ⚠️
      </span>

    )}

  </div>

</td>

<td>
  {request.user?.name}
</td>

<td>{request.category}</td><td><Badge>{request.priority}</Badge></td><td>{staffName(request.assignedTo)}</td>

<td>
{Math.max(
0,
Math.floor(
(Date.now()-new Date(request.deadline))/3600000
)
)}h exceeded
</td>

<td>

<select
className="field"
value={selectedStaff[request._id] || ""}
onChange={(e)=>
setSelectedStaff({
...selectedStaff,
[request._id]:e.target.value,
})
}
>

<option value="">
Select Staff
</option>

{staff.map((member)=>(

<option
key={member._id}
value={member._id}
>

{member.name}

</option>

))}

</select>

</td>

<td>

<button
className="btn-primary"
onClick={()=>handleReassign(request._id)}
>

Reassign

</button>

</td></tr>)}</tbody></table></div>
      </>}

      {tab === "slaRules" && <>
        <PageHeader title="SLA Management" subtitle="Configure SLA rules and timeframes" />
        <section className="card mb-6"><h2 className="mb-4 text-lg font-semibold">Current SLA Rules</h2><div className="table-wrap"><table className="data-table"><thead><tr>{["Category", "Priority", "Allowed Time", "Warning Threshold"].map((item) => <th key={item}>{item}</th>)}</tr></thead><tbody>
  {currentRules.map((item) =><tr key={`${item.category}-${item.priority}`}><td>{item.category}</td><td><Badge>{item.priority}</Badge></td><td>{item.allowedTime} hours</td><td>{item.warningThreshold} hours</td></tr>)}</tbody></table></div><div className="mt-6 flex items-center justify-between">

  <button
    className="btn-secondary"
    disabled={currentPage === 1}
    onClick={() => setCurrentPage(currentPage - 1)}
  >
    Previous
  </button>

  <span className="text-sm font-medium">
    Page {currentPage} of {totalRulePages}
  </span>

  <button
    className="btn-secondary"
    disabled={currentPage === totalRulePages}
    onClick={() => setCurrentPage(currentPage + 1)}
  >
    Next
  </button>

</div></section>
        <form className="card space-y-6" onSubmit={ruleSubmit}><h2 className="text-lg font-semibold">Add/Edit SLA Rule</h2><div className="grid gap-6 sm:grid-cols-2">
         <SelectField
  label="Category *"
  value={rule.category}
  onChange={(value) =>
    setRule({
      ...rule,
      category: value,
    })
  }
  options={categories}
/>
          <SelectField label="Priority *" value={rule.priority} onChange={(value) => setRule({ ...rule, priority: value })} options={["High", "Medium", "Low"]} />
          <NumberField label="Allowed Time (hours) *" value={rule.allowedTime} onChange={(value) => setRule({ ...rule, allowedTime: value })} />
          <NumberField label="Warning Threshold (hours) *" value={rule.warningThreshold} onChange={(value) => setRule({ ...rule, warningThreshold: value })} />
        </div><button className="btn-primary">Save Rule</button></form>
      </>}

      {tab === "staffPerformance" && <>
        <PageHeader title="Staff Performance" subtitle="Overview of staff details and performance metrics" />
        <div className="table-wrap"><table className="data-table"><thead><tr>{[
  "Name",
  "Email",
  "Mobile",
  "Assigned",
  "In Progress",
  "Waiting",
  "Resolved",
  "Overdue",
  "Performance"
].map((item) => <th key={item}>{item}</th>)}</tr></thead>
       <tbody>
  {staff.map((member) => {

const assigned = allRequests.filter((request) => {
  if (!request.assignedTo) return false;

  return (
    request.assignedTo._id.toString() ===
    member._id.toString()
  );
});

    const inProgress = assigned.filter(
      (r) => r.status === "In Progress"
    ).length;

    const waiting = assigned.filter(
      (r) => r.status === "Waiting"
    ).length;

    const resolved = assigned.filter(
      (r) => r.status === "Resolved"
    ).length;

    const overdue = assigned.filter(
      (r) => r.slaStatus === "Overdue"
    ).length;

    const completion = assigned.length
      ? ((resolved / assigned.length) * 100).toFixed(1)
      : 0;

    return (
      <tr key={member._id}>
        <td>{member.name}</td>

        <td>{member.email}</td>

        <td>{member.mobile || "-"}</td>

        <td>{assigned.length}</td>

        <td>{inProgress}</td>

        <td>{waiting}</td>

        <td>{resolved}</td>

        <td>{overdue}</td>

        <td>
          <div className="w-28">
            <div className="h-2 rounded bg-gray-200">
              <div
                className={`h-2 rounded ${
                  completion >= 80
                    ? "bg-green-500"
                    : completion >= 60
                    ? "bg-yellow-500"
                    : "bg-red-500"
                }`}
                style={{
                  width: `${completion}%`,
                }}
              />
            </div>

            <p className="mt-1 text-xs font-semibold">
              {completion}%
            </p>
          </div>
        </td>
      </tr>
    );

  })}
</tbody></table></div>
      </>}
      {tab === "profile" && <><PageHeader title="Profile" subtitle="Manage your account information" /><ProfileForm
  user={user}
  onSave={handleProfileSave}
/></>}

      {selected && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setSelectedId("")}>
        <div className="card max-h-[90vh] w-full max-w-2xl overflow-y-auto" onClick={(event) => event.stopPropagation()}>
          <div className="mb-5 flex items-center justify-between border-b border-gray-200 pb-4 dark:border-slate-700"><h2 className="text-xl font-semibold">Request Details</h2><button onClick={() => setSelectedId("")} className="text-2xl">×</button></div>
          <div className="grid gap-4 rounded-lg bg-gray-50 p-4 sm:grid-cols-3 dark:bg-slate-900">
            {[["Request ID", selected.reqId], ["Category", selected.category], ["Priority", selected.priority], ["Status", selected.status], ["SLA Status", selected.slaStatus], ["Deadline", new Date(selected.deadline).toLocaleString()]].map(([label, value]) => <div key={label}><p className="text-xs font-semibold uppercase text-gray-500">{label}</p><p className="mt-1">{value}</p></div>)}
          </div>
         
          <div className="my-5">
  <h3 className="font-semibold">
    {selected.title}
  </h3>

  <p className="mt-2 text-sm text-gray-600 dark:text-slate-300">
    {selected.description}
  </p>

  {selected.attachments?.length > 0 && (
    <div className="mt-5">
      <h4 className="mb-3 font-semibold">
        Attachments
      </h4>

      <div className="flex flex-wrap gap-4">
        {selected.attachments.map((image, index) => (
          <a
            key={index}
            href={`http://localhost:5000${image}`}
            target="_blank"
            rel="noreferrer"
          >
            <img
              src={`http://localhost:5000${image}`}
              alt="Attachment"
              className="h-28 w-28 rounded-lg border object-cover hover:scale-105 transition"
            />
          </a>
        ))}
      </div>
    </div>
  )}
</div>
<div>

  {selected.status === "Waiting for Assignment" && (

    <div className="mb-5 rounded-lg border border-yellow-300 bg-yellow-50 p-4">

      <p className="font-semibold text-yellow-800">
        ⚠ This request is waiting for assignment.
      </p>

      <p className="mt-1 text-sm text-yellow-700">
        The previously assigned staff member is unavailable.
        Please assign another available staff member.
      </p>

    </div>

  )}

  <label className="label">
    Assigned Staff
  </label>

  <div className="field flex items-center bg-gray-50">

    {selected.assignedTo?.name || "Unassigned"}

  </div>

  {selected.status === "Waiting for Assignment" && (

    <>

      <label className="label mt-5">
        Reassign Request
      </label>

      <select
        className="field"
        value={selectedStaff[selected._id] || ""}
        onChange={(e) =>
          setSelectedStaff({
            ...selectedStaff,
            [selected._id]: e.target.value,
          })
        }
      >

        <option value="">
          Select Staff
        </option>

        {staff.map((member) => (

          <option
            key={member._id}
            value={member._id}
          >
            {member.name}
          </option>

        ))}

      </select>

      <div className="mt-4 flex justify-end">

        <button
          className="btn-primary"
          onClick={handleManualAssign}
        >
          Assign Request
        </button>

      </div>

    </>

  )}

</div>
        </div>
      </div>}
    </AppLayout>
  );
}

function RequestsTable({ requests, staffName, onView }) {
  return <div className="table-wrap"><table className="data-table"><thead><tr>{["Request ID", "Title", "Category", "Priority", "Status", "SLA Status", "Assigned To", "Deadline", "Actions"].map((item) => <th key={item}>{item}</th>)}</tr></thead><tbody>{requests.map((request) =><tr key={request._id}><td>{request.reqId}</td><td>
  <div className="flex items-center gap-2">
    <span>{request.title}</span>

    {request.needsSlaRule && (
      <span
        title="No SLA rule exists for this category. Please create one from the SLA Management tab."
        className="cursor-help text-amber-500 text-lg"
      >
        ⚠️
      </span>
    )}
  </div>
</td><td>{request.category}</td><td><Badge>{request.priority}</Badge></td><td><Badge>{request.status}</Badge></td><td><Badge>{request.slaStatus}</Badge></td><td>{staffName(request.assignedTo)}</td><td>{new Date(request.deadline).toLocaleDateString()}</td><td><button className="btn-link" onClick={() => onView(request._id)}>View</button></td></tr>)}</tbody></table></div>;
}
function Filter({ label, value, onChange, options, labels = {} }) {
  return <div><label className="label">{label}:</label><select className="field w-auto min-w-44" value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option} value={option}>{labels[option] || (option === "all" ? `All ${label}` : option)}</option>)}</select></div>;
}
function SelectField({ label, value, onChange, options }) {
  return <div><label className="label">{label}</label><select className="field" value={value} onChange={(event) => onChange(event.target.value)} required><option value="">Select option</option>{options.map((option) => <option key={option}>{option}</option>)}</select></div>;
}
function NumberField({ label, value, onChange }) {
  return <div><label className="label">{label}</label><input className="field" type="number" min="1" value={value} onChange={(event) => onChange(event.target.value)} required /></div>;
}
