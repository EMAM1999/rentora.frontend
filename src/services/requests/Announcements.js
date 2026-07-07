import { createGetRequest, createDeleteRequest, createPostRequest, createUpdateRequest } from "../../api";
import { createCachableGetRequest } from "../../api/requests";
import { removeStorage } from "../../utils/Storage";

export const getAnnouncementsRequest = createCachableGetRequest({ endPoint: "/admin/announcements" });
export const postAnnouncementRequest = createPostRequest({
    endPoint: "/admin/announcements",
    ifSuccess: (_) => removeStorage("/admin/announcements")
});
export const updateAnnouncementRequest = createUpdateRequest({
    endPoint: "/admin/announcements",
    ifSuccess: (_) => removeStorage("/admin/announcements")
});
export const deleteAnnouncementRequest = createDeleteRequest({
    endPoint: "/admin/announcements",
    ifSuccess: (_) => removeStorage("/admin/announcements")
});