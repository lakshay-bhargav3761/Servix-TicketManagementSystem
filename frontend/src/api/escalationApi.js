import api from "./axios";

export const getEscalations = () =>
  api.get("/escalations");
export const clearAllEscalations = () =>
  api.delete("/escalations/clear-all");