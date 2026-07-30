import usePreventBack from "../hooks/usePreventBack";
import {
  updateProfile,
  changePassword,
} from "../api/authApi";
import {
    MessageCircle,
} from "lucide-react";
import AppLayout from "../components/AppLayout";
import Badge from "../components/Badge";
import PageHeader from "../components/PageHeader";
import ProfileForm from "../components/ProfileForm";
import StatCard from "../components/StatCard";
import { useEffect, useMemo, useState } from "react";
import RequestChat from "../components/RequestChat";
import { useAuth } from "../context/AuthContext";
import {
  getAssignedRequests,
  updateRequestStatus,
} from "../api/requestApi";

import {
  getStaffRecentUpdates,
} from "../api/activityApi";
const tabs = [{ id: "assigned", label: "Dashboard" }, { id: "update", label: "Update Status" }, { id: "profile", label: "Profile" }];

export default function StaffDashboard() {
    usePreventBack();
  const { user, setUser } = useAuth();

const [requests, setRequests] = useState([]);
const [tab, setTab] = useState("assigned");
  const [priority, setPriority] = useState("all");
  const [sla, setSla] = useState("all");
  const [selectedId, setSelectedId] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [notes, setNotes] = useState("");
  const [recent, setRecent] = useState([]);
  const [page, setPage] = useState(1);
  const [chatRequest,setChatRequest]=useState(null);
  const [currentPage, setCurrentPage] = useState(1);

const requestsPerPage = 10;

const updatesPerPage = 5;
useEffect(() => {
  loadRequests();
  loadRecentUpdates();
}, []);

const loadRequests = async () => {
  try {
    const res = await getAssignedRequests();
    setRequests(res.data);
  } catch (err) {
    console.error(err);
  }
};
const loadRecentUpdates = async () => {
  try {
    const res = await getStaffRecentUpdates();
    setRecent(res.data);
  } catch (err) {
    console.error(err);
  }
};
 const assigned = useMemo(() => requests, [requests]);
 const filtered = assigned
  .filter(
    (request) =>
      (priority === "all" || request.priority === priority) &&
      (sla === "all" || request.slaStatus === sla)
  )
  .sort((a, b) => {

    const order = {
      "Open": 0,
      "In Progress": 1,
      "Resolved": 2,
      "Cancelled": 3,
    };

    return (order[a.status] ?? 99) - (order[b.status] ?? 99);

  });
  const indexOfLastRequest =
  currentPage * requestsPerPage;

const indexOfFirstRequest =
  indexOfLastRequest - requestsPerPage;

const currentRequests =
  filtered.slice(
    indexOfFirstRequest,
    indexOfLastRequest
  );

const totalRequestPages = Math.ceil(
  filtered.length / requestsPerPage
);
useEffect(() => {
  setCurrentPage(1);
}, [priority, sla]);
  const selected = assigned.find((request) => request._id === selectedId);

  const openUpdate = (request) => {

  if (request.status === "Cancelled") {
    alert("Cancelled requests cannot be updated.");
    return;
  }

  setSelectedId(request._id);
  setStatus("");
  setNotes("");
  setTab("update");
};
  const searchRequest = () => {
    const request = assigned.find((item) => item.reqId.toLowerCase() === search.trim().toLowerCase());
    if (!request) return alert("Request not found");
    openUpdate(request);
  };
const submit = async (event) => {
  event.preventDefault();

  try {
    await updateRequestStatus(selected._id, {
      status,
      notes,
    });

    await loadRequests();
    await loadRecentUpdates();



    setSelectedId("");
    setStatus("");
    setNotes("");

    alert("Request updated successfully.");
  } catch (err) {
    console.error(err);
    alert("Failed to update request.");
  }
};
const handleProfileSave = async (changes) => {
  try {
   const response = await updateProfile({
  name: changes.name,
  mobile: changes.mobile,
  availability: changes.availability,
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
setUser(response.data.user);
    window.location.reload();

    alert(
      changes.password
        ? "Profile & Password updated successfully."
        : "Profile updated successfully."
    );

  } catch (err) {
    console.error(err);
    alert("Failed to update profile.");
  }
};
const totalPages = Math.ceil(
  recent.length / updatesPerPage
);

const paginatedRecent = recent.slice(
  (page - 1) * updatesPerPage,
  page * updatesPerPage
);
  return (
    <AppLayout user={user} tabs={tabs} activeTab={tab} onTabChange={setTab}>
      {tab === "assigned" && <>
        <PageHeader title="Assigned Requests" subtitle="Requests assigned to you, sorted by urgency" />
       <div className="mb-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">

  <div
    onClick={() => setTab("assigned")}
    className="cursor-pointer transition-all duration-200 hover:scale-[1.02] hover:shadow-lg"
  >
    <StatCard
      label="Total Assigned"
      value={filtered.length}
      icon="▤"
    />
  </div>

  <div
    onClick={() => setTab("assigned")}
    className="cursor-pointer transition-all duration-200 hover:scale-[1.02] hover:shadow-lg"
  >
    <StatCard
      label="Pending"
      value={filtered.filter((r) => r.status === "Open").length}
      icon="◷"
      tone="orange"
    />
  </div>

  <div
    onClick={() => setTab("assigned")}
    className="cursor-pointer transition-all duration-200 hover:scale-[1.02] hover:shadow-lg"
  >
    <StatCard
      label="In Progress"
      value={filtered.filter((r) => r.status === "In Progress").length}
      icon="↻"
    />
  </div>

  <div
    onClick={() => setTab("assigned")}
    className="cursor-pointer transition-all duration-200 hover:scale-[1.02] hover:shadow-lg"
  >
    <StatCard
      label="Overdue Requests"
      value={filtered.filter((r) => r.slaStatus === "Overdue").length}
      icon="!"
      tone="red"
    />
  </div>

</div>
       <div className="card mb-6 flex flex-wrap items-center gap-4">

  <label className="text-sm font-medium">
    Filter by Priority:
  </label>

  <select
    className="field w-auto"
    value={priority}
    onChange={(e) => setPriority(e.target.value)}
  >
    <option value="all">All Priorities</option>
    {["High", "Medium", "Low"].map((item) => (
      <option key={item}>{item}</option>
    ))}
  </select>

  <select
    className="field w-auto"
    value={sla}
    onChange={(e) => setSla(e.target.value)}
  >
    <option value="all">All SLA Status</option>
    {["Overdue", "Due Soon", "Within"].map((item) => (
      <option key={item}>{item}</option>
    ))}
  </select>

  <button
    className="btn-secondary"
    onClick={() => {
      setPriority("all");
      setSla("all");
    }}
  >
    Clear Filters
  </button>

</div>
        <div className="table-wrap"><table className="data-table"><thead><tr>{["Request ID", "Title", "Created By", "Category", "Priority", "Status", "SLA Status", "Deadline", "Actions"].map((item) => <th key={item}>{item}</th>)}</tr></thead>
        <tbody>
  {currentRequests.map((request) =>  <tr key={request._id}><td>
  <div className="flex items-center gap-2">

    <button
      className="font-semibold text-brand-700 hover:underline"
      onClick={() => setChatRequest(request)}
    >
      {request.reqId}
    </button>
{request.staffUnread && (
  <MessageCircle
    size={16}
    className="text-brand-700"
  />
)}
  </div>
</td><td>{request.title}</td>

<td>
  {request.user?.name}
</td>

<td>{request.category}</td><td><Badge>{request.priority}</Badge></td><td><Badge>{request.status}</Badge></td><td><Badge>{request.slaStatus}</Badge></td><td>{new Date(request.deadline).toLocaleString()}</td><td>{request.status === "Cancelled" ? (
  <span className="text-gray-400 font-medium">
    Cancelled
  </span>
) : (
  <button
    className="btn-link"
    onClick={() => openUpdate(request)}
  >
    Update
  </button>
)}</td></tr>)}</tbody></table></div>
{filtered.length > requestsPerPage && (
  <div className="mt-6 flex flex-col items-center gap-3">

    <div className="flex items-center gap-4">

      <button
        className="btn-secondary"
        disabled={currentPage === 1}
        onClick={() =>
          setCurrentPage((page) => page - 1)
        }
      >
        ← Previous
      </button>

      <span className="rounded-lg border bg-white px-4 py-2 text-sm font-semibold shadow-sm">
        Page {currentPage} of {Math.max(totalRequestPages, 1)}
      </span>

      <button
        className="btn-secondary"
        disabled={currentPage === totalRequestPages}
        onClick={() =>
          setCurrentPage((page) => page + 1)
        }
      >
        Next →
      </button>

    </div>

    <p className="text-sm text-gray-500">
      Showing{" "}
      {filtered.length === 0
        ? 0
        : indexOfFirstRequest + 1}
      {" - "}
      {Math.min(
        indexOfLastRequest,
        filtered.length
      )}
      {" of "}
      {filtered.length} requests
    </p>

  </div>
)}
      </>}

      {tab === "update" && <>
        <PageHeader title="Update Status" subtitle="Update progress and status of assigned requests" />
        <div className="mb-6 max-w-2xl"><label className="label">Search by Request ID</label><div className="flex gap-2"><input className="field" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Enter Request ID (e.g., REQ001)" /><button className="btn-primary" onClick={searchRequest}>Search</button></div></div>
{selected ? (
<section className="card mb-6">
  <form onSubmit={submit}>
         
          <div className="mb-6 grid gap-4 rounded-lg bg-gray-50 p-4 sm:grid-cols-3 dark:bg-slate-900">
            {[["Request ID", selected.reqId], ["Category", selected.category], ["Priority", selected.priority], ["Current Status", selected.status], ["SLA Status", selected.slaStatus], ["Deadline", new Date(selected.deadline).toLocaleString()]].map(([label, value]) => <div key={label}><p className="text-xs font-semibold uppercase text-gray-500">{label}</p><p className="mt-1 text-sm">{value}</p></div>)}
          </div>
          <h4 className="font-semibold">{selected.title}</h4><p className="mb-6 text-sm text-gray-600 dark:text-slate-300">{selected.description}</p>
          {selected.attachments?.length > 0 && (
  <div className="mb-6">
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
            alt=""
            className="h-28 w-28 rounded-lg border object-cover hover:scale-105 transition"
          />
        </a>
      ))}
    </div>
  </div>
)}
<div className="space-y-5">

  <div>
    <label className="label">
      Change Status *
    </label>

    <select
      className="field"
      value={status}
      onChange={(e) => setStatus(e.target.value)}
      required
    >
      <option value="">
        Select new status
      </option>

      {["In Progress", "Resolved"].map((item) => (
        <option key={item} value={item}>
          {item}
        </option>
      ))}
    </select>
  </div>

  <div>
    <label className="label">
      Resolution Notes
    </label>

    <textarea
      className="field min-h-28"
      value={notes}
      onChange={(e) => setNotes(e.target.value)}
    />
  </div>

  <button
    type="submit"
    className="btn-primary"
  >
    Save Update
  </button>

</div>

</form>
</section>

) : (

<div className="card py-20 text-center">

  <h3 className="text-2xl font-semibold text-gray-700 dark:text-white">
    No Request Selected
  </h3>

  <p className="mt-3 text-gray-500 dark:text-slate-400">
    Search for a Request ID above or click <strong>Update</strong> from the Dashboard to begin.
  </p>

</div>

)}
      </>}
     {tab === "profile" && <>
  <PageHeader
    title="Profile"
    subtitle="Manage your account information"
  />
<ProfileForm
  user={user}
  onSave={handleProfileSave}
/>
</>}
{chatRequest && (

<RequestChat

request={chatRequest}

onClose={()=>setChatRequest(null)}

/>

)}
    </AppLayout>
  );
}
