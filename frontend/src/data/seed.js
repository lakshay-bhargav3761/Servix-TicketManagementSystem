const now = Date.now();
const hours = (value) => new Date(now + value * 3_600_000).toISOString();

export const seedUsers = {
  user: { id: "demo-user", name: "Olivia Brown", email: "olivia@ticketsync.demo", mobile: "9876540000", role: "User" },
  staff: { id: "staff-1", name: "Aarav Mehta", email: "aarav@ticketsync.demo", mobile: "9876543210", role: "Staff" },
  admin: { id: "demo-admin", name: "Jordan Lee", email: "admin@ticketsync.demo", mobile: "9876500000", role: "Admin" },
};

export const seedStaff = [
  seedUsers.staff,
  { id: "staff-2", name: "Priya Sharma", email: "priya@ticketsync.demo", mobile: "9876501234", role: "Staff" },
];

export const seedRequests = [
  { id: "r1", reqId: "REQ001", userId: "demo-user", title: "Wi-Fi disconnects frequently", category: "IT", priority: "High", description: "The connection drops every few minutes in the study area.", status: "In Progress", slaStatus: "Due Soon", assignedTo: "staff-1", deadline: hours(5), createdAt: hours(-18), updatedAt: hours(-2), resolutionNotes: "Router diagnostics are in progress." },
  { id: "r2", reqId: "REQ002", userId: "demo-user", title: "Leaking washroom tap", category: "Plumbing", priority: "Medium", description: "The tap on the second floor is leaking continuously.", status: "Open", slaStatus: "Within", assignedTo: "staff-2", deadline: hours(26), createdAt: hours(-6), updatedAt: hours(-6), resolutionNotes: "" },
  { id: "r3", reqId: "REQ003", userId: "demo-user", title: "Replace corridor light", category: "Electrical", priority: "Low", description: "One corridor light is no longer working.", status: "Resolved", slaStatus: "Within", assignedTo: "staff-1", deadline: hours(-12), createdAt: hours(-60), updatedAt: hours(-20), resolutionNotes: "The faulty bulb was replaced." },
  { id: "r4", reqId: "REQ004", userId: "demo-user-2", title: "Room lock is jammed", category: "Hostel", priority: "High", description: "The room lock cannot be opened reliably.", status: "In Progress", slaStatus: "Overdue", assignedTo: "staff-2", deadline: hours(-7), createdAt: hours(-34), updatedAt: hours(-3), resolutionNotes: "Replacement lock requested." },
  { id: "r5", reqId: "REQ005", userId: "demo-user-2", title: "Projector cable required", category: "IT", priority: "Low", description: "HDMI cable is missing from seminar room.", status: "Open", slaStatus: "Within", assignedTo: null, deadline: hours(48), createdAt: hours(-2), updatedAt: hours(-2), resolutionNotes: "" },
];

export const seedRules = [
  ["IT", "High", 24, 10], ["IT", "Medium", 48, 12], ["IT", "Low", 72, 24],
  ["Electrical", "High", 12, 4], ["Electrical", "Medium", 24, 8], ["Electrical", "Low", 48, 12],
  ["Hostel", "High", 24, 8], ["Hostel", "Medium", 48, 12], ["Hostel", "Low", 72, 24],
  ["Plumbing", "High", 12, 4], ["Plumbing", "Medium", 24, 8], ["Plumbing", "Low", 48, 12],
  ["Other", "High", 24, 10], ["Other", "Medium", 48, 12], ["Other", "Low", 72, 24],
].map(([category, priority, allowedTime, warningThreshold]) => ({ category, priority, allowedTime, warningThreshold }));
