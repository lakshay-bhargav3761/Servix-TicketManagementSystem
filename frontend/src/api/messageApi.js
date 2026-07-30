import api from "./axios";

export const getMessages = (requestId) =>
  api.get(`/messages/${requestId}`);

export const sendMessage = (data) =>
  api.post("/messages", data);