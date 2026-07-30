import api from "./axios";

export const getActivity = (id) =>
  api.get(`/activity/${id}`);
export const getStaffRecentUpdates = () =>
  api.get("/activity/staff");