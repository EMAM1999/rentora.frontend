import toast from "react-hot-toast";
import { createGetRequest, createPostRequest, createUpdateRequest } from "../../api";
import { createCachableGetRequest } from "../../api/requests";

export const getPendingStoresRequest = createCachableGetRequest({ endPoint: "/admin/stores/pending" });
export const getAllStoresRequest = createGetRequest({
    endPoint: "/admin/stores/all",
    ifFailure: (error) => toast.error('Failed to load Stores data')
});
export const putAnnouncementRequest = createUpdateRequest({
    endPoint: "/admin/announcements/${editingAnnouncement.id}"
});
export const postNewAnnouncementRequest = createUpdateRequest({
    endPoint: "/admin/announcements"
});
export const putStoreApproveRequest = createUpdateRequest({
    endPoint: "/admin/stores/:id/approve",
    ifSuccess: (_) => removeStorage("/admin/stores/pending")
});
export const postStoreTypeRequest = createPostRequest({
    endPoint: "/admin/store-types",
    ifSuccess: (_) => removeStorage("/stores/types")
});
