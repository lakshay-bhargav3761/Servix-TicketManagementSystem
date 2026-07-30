import usePreventBack from "../hooks/usePreventBack";
import RequestDetailsModal from "../components/RequestDetailsModal";
import { useLocation } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import RequestChat from "../components/RequestChat";
import {
  getCategories,
  createCategory,
} from "../api/categoryApi";
import { useEffect, useMemo, useState } from "react";
import AppLayout from "../components/AppLayout";
import Badge from "../components/Badge";
import { FiPaperclip } from "react-icons/fi";
import PageHeader from "../components/PageHeader";
import ProfileForm from "../components/ProfileForm";
import StatCard from "../components/StatCard";
import { useDemo } from "../state/DemoContext";
import { useAuth } from "../context/AuthContext";
import CreatableSelect from "react-select/creatable";

import {
  getUserRequests,
  createRequest,
  cancelRequest,
} from "../api/requestApi";
import {
  updateProfile,
  changePassword,
} from "../api/authApi";

const tabs = [
  { id: "dashboard", label: "Dashboard" }, { id: "raise", label: "Raise Request" },
  { id: "requests", label: "My Requests" }, { id: "profile", label: "Profile" },
];
const emptyForm = { title: "", category: "", priority: "", description: "" };
const DEFAULT_CATEGORIES = [
  "Electrical",
  "Plumbing",
  "Carpentry",
  "Cleaning",
  "Housekeeping",
  "HVAC / Air Conditioning",
  "Internet / Wi-Fi",
  "Network",
  "Hardware",
  "Software",
  "Printer",
  "Email",
  "Access Card",
  "Security",
  "CCTV",
  "Furniture",
  "Projector / AV",
  "Meeting Room",
  "Office Supplies",
  "Vehicle",
  "Maintenance",
  "Civil Work",
  "Gardening",
  "Other",
];

export default function UserDashboard() {
   usePreventBack();
  const { users, updateUser } = useDemo();
  const { user } = useAuth();
  const [refreshChat, setRefreshChat] = useState(false);

const [dbRequests, setDbRequests] = useState([]);
 const location = useLocation();

const [tab, setTab] = useState(
  
  location.pathname.endsWith("/profile")
    ? "profile"
    : "dashboard"
);
useEffect(() => {
  if (tab === "dashboard") {
    setSearch("");
    setStatusFilter("");
    setPriorityFilter("");
    setCategoryFilter("");
    setSlaFilter("");
    setFromDate("");
    setToDate("");
    setCurrentPage(1);
  }
}, [tab]);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
const [statusFilter, setStatusFilter] = useState("");
const [priorityFilter, setPriorityFilter] = useState("");
const [categoryFilter, setCategoryFilter] = useState("");
const [slaFilter, setSlaFilter] = useState("");
const [fromDate, setFromDate] = useState("");
const [toDate, setToDate] = useState("");
const [chatRequest,setChatRequest]=useState(null);
const [currentPage, setCurrentPage] = useState(1);
const requestsPerPage = 10;
  const [cancelMode, setCancelMode] = useState(false);
const [selectedRequest, setSelectedRequest] =
  useState(null);
  const [attachments, setAttachments] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
const [priorities] = useState([
  "Low",
  "Medium",
  "High",
]);
useEffect(() => {
  loadRequests();
  loadCategories();
}, []);

const loadRequests = async () => {
  try {
    const response = await getUserRequests();
    console.log(response.data);
    console.log("REQUEST API RESPONSE");
    console.log(response);
    console.log(response.data);

    setDbRequests(response.data);
  } catch (err) {
    console.error("REQUEST ERROR", err);
  }
};
const loadCategories = async () => {
  try {
    const res = await getCategories();
const merged = [
  ...new Set([
    ...DEFAULT_CATEGORIES,
    ...res.data,
  ]),
].sort((a, b) => a.localeCompare(b));

setCategories(merged);

setCategories(merged);
  } catch (err) {
    console.error(err);
  }
};

const userRequests = useMemo(() => {

const statusOrder = {
  Open: 1,
  "In Progress": 2,
  Waiting: 3,
  "Waiting for Assignment": 3,
  Resolved: 4,
  Cancelled: 5,
};
  return dbRequests
    .filter((request) => {

      const searchMatch =
        (request.reqId || "").toLowerCase().includes(search.toLowerCase()) ||
        (request.title || "").toLowerCase().includes(search.toLowerCase());

      const statusMatch =
        !statusFilter ||
        request.status === statusFilter;

      const priorityMatch =
        !priorityFilter ||
        request.priority === priorityFilter;

      const categoryMatch =
        !categoryFilter ||
        request.category === categoryFilter;

      const slaMatch =
        !slaFilter ||
        request.slaStatus === slaFilter;

      const created = new Date(request.createdAt);

      const fromMatch =
        !fromDate ||
        created >= new Date(fromDate);

      const toMatch =
        !toDate ||
        created <= new Date(toDate);

      return (
        searchMatch &&
        statusMatch &&
        priorityMatch &&
        categoryMatch &&
        slaMatch &&
        fromMatch &&
        toMatch
      );
    })
    .sort((a, b) => {
      return (
        (statusOrder[a.status] || 99) -
        (statusOrder[b.status] || 99)
      );
    });

}, [
  dbRequests,
  search,
  statusFilter,
  priorityFilter,
  categoryFilter,
  slaFilter,
  fromDate,
  toDate,
]);
const indexOfLastRequest = currentPage * requestsPerPage;

const indexOfFirstRequest =
  indexOfLastRequest - requestsPerPage;

const currentRequests =
  userRequests.slice(
    indexOfFirstRequest,
    indexOfLastRequest
  );

const totalPages = Math.ceil(
  userRequests.length / requestsPerPage
);
useEffect(() => {
  setCurrentPage(1);
}, [
  search,
  statusFilter,
  priorityFilter,
  categoryFilter,
  slaFilter,
  fromDate,
  toDate,
]);
const submitRequest = async (event) => {
  event.preventDefault();

  try {
    const formData = new FormData();

formData.append("title", form.title);
formData.append("category", form.category);
formData.append("priority", form.priority);
formData.append("description", form.description);

attachments.forEach((file) => {
  formData.append("attachments", file);
});

await createRequest(formData);

    await loadRequests();
    

    setForm(emptyForm);
    setAttachments([]);
    setTab("requests");
  } catch (err) {
    console.error(err);
    alert("Failed to create request");
  }
};
const handleDelete = async (request) => {
const ok = window.confirm(
  `Are you sure you want to cancel request ${request.reqId}?`
);

  if (!ok) return;

  try {
    await cancelRequest(request._id);

    await loadRequests();
    setTab("dashboard");

   alert("Request cancelled successfully.");
  } catch (err) {
    console.error(err);
    alert("Failed to delete request.");
  }
};
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const handleAttachmentChange = (e) => {
  const files = Array.from(e.target.files);

  if (files.length + attachments.length > 3) {
    alert("Maximum 3 images allowed.");
    return;
  }

  setAttachments((prev) => [...prev, ...files]);
};

const removeAttachment = (index) => {
  setAttachments((prev) =>
    prev.filter((_, i) => i !== index)
  );
};
const handleProfileSave = async (changes) => {
  try {
    // Update profile details
    const response = await updateProfile({
      name: changes.name,
      mobile: changes.mobile,
    });

    // Update password if provided
    if (changes.password && changes.password.trim() !== "") {
      await changePassword({
        newPassword: changes.password,
      });
    }

    localStorage.setItem(
      "user",
      JSON.stringify(response.data.user)
    );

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

  return (
   <AppLayout
  user={user}
  tabs={tabs}
  activeTab={tab}
  onTabChange={setTab}
>
      {tab === "dashboard" && <>
        <PageHeader title="Dashboard" subtitle="Overview of your service requests" />
       <div className="mb-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">

  <div
   onClick={() => {
  setStatusFilter("");
  setSlaFilter("");
  setTab("requests");
}}
    className="cursor-pointer transition-all duration-200 hover:scale-[1.02] hover:shadow-lg"
  >
    <StatCard
      label="Total Requests"
     value={dbRequests.length}
      icon="▤"
    />
  </div>

  <div
   onClick={() => {
  setStatusFilter("Open");
  setSlaFilter("");
  setTab("requests");
}}
    className="cursor-pointer transition-all duration-200 hover:scale-[1.02] hover:shadow-lg"
  >
    <StatCard
      label="Open Requests"
    value={dbRequests.filter((r) => r.status === "Open").length}
      icon="◷"
      tone="orange"
    />
  </div>

  <div
   onClick={() => {
  setStatusFilter("Resolved");
  setSlaFilter("");
  setTab("requests");
}}
    className="cursor-pointer transition-all duration-200 hover:scale-[1.02] hover:shadow-lg"
  >
    <StatCard
      label="Resolved Requests"
      value={dbRequests.filter((r) => r.status === "Resolved").length}
      icon="✓"
      tone="green"
    />
  </div>

  <div
onClick={() => {
  setSearch("");
  setStatusFilter("");
  setPriorityFilter("");
  setCategoryFilter("");
  setSlaFilter("Overdue");
  setFromDate("");
  setToDate("");
  setCurrentPage(1);
  setTab("requests");
}}
    className="cursor-pointer transition-all duration-200 hover:scale-[1.02] hover:shadow-lg"
  >
    <StatCard
      label="Overdue Requests"
     value={dbRequests.filter((r) => r.slaStatus === "Overdue").length}
      icon="!"
      tone="red"
    />
  </div>

</div>
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="card">
            <h2 className="mb-4 text-lg font-semibold">Recent Activity</h2>
           <div className="space-y-3">
  {dbRequests.slice(0, 5).map((request) => (
    <div
      key={request._id}
      className="flex items-center justify-between border-b border-gray-200 pb-3 last:border-0 dark:border-slate-700"
    >
      <div className="flex gap-3">
        <span className="mt-2 h-2 w-2 rounded-full bg-blue-500" />

        <div>
         <p className="text-sm font-medium">
  Request {request.reqId} created by {request.user?.name}
</p>

          <small className="text-gray-500">
            {new Date(request.createdAt).toLocaleString()}
          </small>
        </div>
      </div>
      

      {cancelMode && (
        <button
          onClick={() => handleDelete(request)}
          className="rounded-full w-8 h-8 flex items-center justify-center text-red-600 hover:bg-red-100 hover:text-red-800"
        >
          ✕
        </button>
      )}
    </div>
  ))}
</div>
</section>
<section className="card">
  <h2 className="mb-4 text-lg font-semibold">Quick Actions</h2>

  <div className="space-y-3">
    <button
      onClick={() => setTab("raise")}
      className="btn-primary w-full"
    >
      Raise New Request →
    </button>

    <button
      onClick={() => setTab("requests")}
      className="btn-secondary w-full"
    >
      View My Requests →
    </button>

    <button
      onClick={() => setCancelMode((value) => !value)}
      className="w-full rounded-lg border border-red-500 px-6 py-2 font-semibold text-red-600 hover:bg-red-500 hover:text-white"
    >
      {cancelMode ? "Exit Cancel Mode" : "Cancel Request"}
    </button>
  </div>
</section>
</div>
</>}
      {tab === "raise" && <>
        <PageHeader title="Raise New Request" subtitle="Submit a new service request" />
        <form
  onSubmit={submitRequest}
  className="card w-full max-w-7xl space-y-8"
>
          <div><label className="label">Title *</label><input className="field w-full" name="title" value={form.title} onChange={update} required placeholder="Brief description of the issue" /></div>
          <div className="grid gap-8 lg:grid-cols-2">
            <div><label className="label">Category *</label><CreatableSelect
            isSearchable
menuPlacement="auto"
            formatCreateLabel={(input) => `Create "${input}"`}
noOptionsMessage={() => "Press Enter to create a new category"}
onCreateOption={async (inputValue) => {

  const category = inputValue.trim();

  try {

    await createCategory(category);

    await loadCategories();

    setForm({
      ...form,
      category,
      priority: "",
    });

  } catch (err) {

    console.error(err);

    alert("Unable to create category.");

  }

}}
  placeholder="Select a category or type a new one..."
options={categories.map((item) => ({
  value: item,
  label: item,
}))}
  value={
    form.category
      ? {
          value: form.category,
          label: form.category,
        }
      : null
  }
  onChange={(selected) =>
    setForm({
      ...form,
      category: selected?.value || "",
        priority: "",
    })
  }
  isClearable
/></div>
            <div><label className="label">Priority *</label><select
  className="field"
  name="priority"
  value={form.priority}
  onChange={update}
  required
>
  <option value="">Select priority</option>

  {priorities.map((item) => (
    <option key={item} value={item}>
      {item}
    </option>
  ))}
</select>
</div>
          </div>
          <div><label className="label">Description *</label><textarea
className="field w-full min-h-48"
  name="description"
  value={form.description}
  onChange={update}
  required
  placeholder="Provide detailed information about the issue..."
/></div>
         <div className="flex flex-wrap items-center gap-4">

  <button className="btn-primary">
    Submit Request
  </button>

  <button
    type="button"
    className="btn-secondary"
    onClick={() => {
      setForm(emptyForm);
      setAttachments([]);
    }}
  >
    Reset Form
  </button>

<label
  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-gray-300 hover:bg-blue-50 hover:border-blue-500 transition"
  title="Attach Images"
>
  <FiPaperclip size={20} className="text-gray-600" />

  <input
    type="file"
    hidden
    multiple
    accept="image/*"
    onChange={handleAttachmentChange}
  />
</label>

</div>
{attachments.length > 0 && (
  <div className="mt-4 flex flex-wrap gap-4">
    {attachments.map((file, index) => (
      <div
        key={index}
        className="relative"
      >
        <img
          src={URL.createObjectURL(file)}
          alt=""
          className="h-24 w-24 rounded-lg border object-cover"
        />

        <button
          type="button"
          onClick={() => removeAttachment(index)}
          className="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-red-600 text-white"
        >
          ×
        </button>
      </div>
    ))}
  </div>
)}
        </form>
      </>}

      {tab === "requests" && <>
        <PageHeader title="My Requests" subtitle="Track all your service requests" />
        <div className="mb-6 flex flex-wrap items-center gap-3">

  <input
    className="field w-56"
    placeholder="Search..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
  />

  <select
    className="field w-44"
    value={statusFilter}
    onChange={(e) => setStatusFilter(e.target.value)}
  >
    <option value="">All Status</option>
    <option>Open</option>
    <option>In Progress</option>
    <option>Waiting</option>
    <option>Resolved</option>
    <option>Cancelled</option>
  </select>

  <select
    className="field w-44"
    value={priorityFilter}
    onChange={(e) => setPriorityFilter(e.target.value)}
  >
    <option value="">All Priorities</option>
    <option>High</option>
    <option>Medium</option>
    <option>Low</option>
  </select>

  <button
    className="btn-secondary"
    onClick={() => {
      setSearch("");
      setStatusFilter("");
      setPriorityFilter("");
      setCategoryFilter("");
      setSlaFilter("");
      setFromDate("");
      setToDate("");
    }}
  >
    Clear Filters
  </button>

</div>
        <div className="table-wrap">
          <table className="data-table"><thead><tr>{["Request ID", "Title", "Category", "Priority", "Status", "SLA Status", "Deadline", "Actions"].map((item) => <th key={item}>{item}</th>)}</tr></thead>
            <tbody>{currentRequests.map((request) => <tr key={request._id || request.id}>
<td>
  <div className="flex items-center gap-2">

    <button
      className="font-semibold text-brand-700 hover:underline"
      onClick={() => setChatRequest(request)}
    >
      {request.reqId}
    </button>
{request.userUnread && (
  <MessageCircle
    size={16}
    className="text-brand-700"
  />
)}

  </div>
</td>
              <td>{request.title}</td><td>{request.category}</td><td><Badge>{request.priority}</Badge></td>
              <td><Badge>{request.status}</Badge></td><td><Badge>{request.slaStatus}</Badge></td>
              <td>{new Date(request.deadline).toLocaleDateString()}</td><td><button className="btn-link" onClick={() => setSelectedRequest(request)}>View</button></td>
            </tr>)}</tbody>
          </table>
        </div>
<div className="mt-6 flex flex-col items-center gap-3">

  <div className="flex items-center gap-4">

    <button
      className="btn-secondary disabled:opacity-50"
      disabled={currentPage === 1}
      onClick={() =>
        setCurrentPage((page) => page - 1)
      }
    >
      ← Previous
    </button>

    <span className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold shadow-sm dark:border-slate-700 dark:bg-slate-800">
      Page {currentPage} of {Math.max(totalPages, 1)}
    </span>

    <button
      className="btn-secondary disabled:opacity-50"
      disabled={
        currentPage === totalPages ||
        totalPages === 0
      }
      onClick={() =>
        setCurrentPage((page) => page + 1)
      }
    >
      Next →
    </button>

  </div>

  <p className="text-sm text-gray-500">
    Showing{" "}
    {userRequests.length === 0 ? 0 : indexOfFirstRequest + 1}
    {" - "}
    {Math.min(indexOfLastRequest, userRequests.length)}
    {" of "}
    {userRequests.length} requests
  </p>

</div>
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

{selectedRequest && (
  <RequestDetailsModal
    request={selectedRequest}
    onClose={() =>
      setSelectedRequest(null)
    }
  />
)}
       {chatRequest && (
  <RequestChat
    request={chatRequest}
    onClose={() => setChatRequest(null)}
  />
)}
    </AppLayout>
  );
}
