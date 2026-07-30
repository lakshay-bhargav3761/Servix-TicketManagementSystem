import api from "./axios";

export const createRequest = (formData) =>
  api.post("/requests", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
export const getRequest = (id) =>
  api.get(`/requests/one/${id}`);
export const getUserRequests = () =>
  api.get("/requests/user");

export const cancelRequest = (id) =>
  api.delete(`/requests/cancel/${id}`);

export const getAssignedRequests = () =>
  api.get("/requests/assigned");

export const getAllRequests = (page = 1, limit = 10) =>
  api.get(`/requests/admin?page=${page}&limit=${limit}`);

export const updateRequestStatus = (id, data) =>
  api.put(`/requests/update-status/${id}`, data);

export const assignRequest = (id, staffId) =>
  api.put(`/requests/assign/${id}`, {
    staffId,
  });
  export const getStaff = () =>
  api.get("/auth/admin/staff");
  export const reassignRequest = (id, staffId) =>
  api.put(`/requests/reassign/${id}`, {
    staffId,
  });