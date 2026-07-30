import api from "./axios";

// Categories
export const getCategories = () =>
  api.get("/sla/categories");

export const getPriorities = (category) =>
  api.get(`/sla/priorities/${category}`);

// SLA Rules
export const getRules = () =>
  api.get("/sla");

export const saveRule = (data) =>
  api.post("/sla", data);