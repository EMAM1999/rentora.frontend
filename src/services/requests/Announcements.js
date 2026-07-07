import { createGetRequest, createDeleteRequest, createPostRequest, createUpdateRequest } from "../../api";

export const getAnnouncementsRequest = createGetRequest({ endPoint: "/admin/announcements" });
export const postAnnouncementRequest = createPostRequest({ endPoint: "/admin/announcements" });
export const updateAnnouncementRequest = createUpdateRequest({ endPoint: "/admin/announcements" });
export const deleteAnnouncementRequest = createDeleteRequest({ endPoint: "/admin/announcements" });