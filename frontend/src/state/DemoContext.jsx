import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { seedRequests, seedRules, seedStaff, seedUsers } from "../data/seed";

const DemoContext = createContext(null);
const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const normalizeId = (item) => item.id ? item : { ...item, id: item._id };
const normalizeUsers = (value) => Object.fromEntries(
  Object.entries(value).map(([role, user]) => [role, normalizeId(user)]),
);

export function DemoProvider({ children }) {
  const [requests, setRequests] = useState(() => read("ticketsync.requests", seedRequests).map(normalizeId));
  const [users, setUsers] = useState(() => normalizeUsers(read("ticketsync.users", seedUsers)));
  const [staff] = useState(() => read("ticketsync.staff", seedStaff).map(normalizeId));
  const [rules, setRules] = useState(() => read("ticketsync.rules", seedRules));
  const [theme, setTheme] = useState(() => read("ticketsync.theme", "light"));

  useEffect(() => localStorage.setItem("ticketsync.requests", JSON.stringify(requests)), [requests]);
  useEffect(() => localStorage.setItem("ticketsync.users", JSON.stringify(users)), [users]);
  useEffect(() => localStorage.setItem("ticketsync.rules", JSON.stringify(rules)), [rules]);
  useEffect(() => {
    localStorage.setItem("ticketsync.theme", JSON.stringify(theme));
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const actions = useMemo(() => ({
    addRequest(values) {
      setRequests((current) => {
        const nextNumber = Math.max(0, ...current.map(({ reqId }) => Number(reqId.replace(/\D/g, "")))) + 1;
        const createdAt = new Date().toISOString();
        const allowedHours = { High: 24, Medium: 48, Low: 72 }[values.priority] || 48;
        return [{
          id: crypto.randomUUID(), reqId: `REQ${String(nextNumber).padStart(3, "0")}`,
          userId: users.user.id, status: "Open", slaStatus: "Within", assignedTo: null,
          createdAt, updatedAt: createdAt,
          deadline: new Date(Date.now() + allowedHours * 3_600_000).toISOString(),
          resolutionNotes: "", ...values,
        }, ...current];
      });
    },
    updateRequest(id, changes) {
      setRequests((current) => current.map((request) =>
        request.id === id ? { ...request, ...changes, updatedAt: new Date().toISOString() } : request));
    },
    removeRequest(id) {
      setRequests((current) => current.filter((request) => request.id !== id));
    },
    updateUser(role, changes) {
      setUsers((current) => ({ ...current, [role]: { ...current[role], ...changes } }));
    },
    saveRule(rule) {
      setRules((current) => {
        const exists = current.some((item) => item.category === rule.category && item.priority === rule.priority);
        return exists
          ? current.map((item) => item.category === rule.category && item.priority === rule.priority ? rule : item)
          : [...current, rule];
      });
    },
    toggleTheme() {
      setTheme((current) => current === "dark" ? "light" : "dark");
    },
  }), [users.user.id]);

  return (
    <DemoContext.Provider value={{ requests, users, staff, rules, theme, ...actions }}>
      {children}
    </DemoContext.Provider>
  );
}

export const useDemo = () => useContext(DemoContext);
