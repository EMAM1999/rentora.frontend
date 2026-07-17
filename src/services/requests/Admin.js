import toast from "react-hot-toast";
import { createGetRequest, createPostRequest, createUpdateRequest } from "../../api";
import { createCachableGetRequest, createDeleteRequest } from "../../api/requests";
import { removeStorage } from "../../utils/Storage";

// export const getPendingStoresRequest = createCachableGetRequest({ endPoint: "/admin/stores/pending" });
export const getPendingStoresRequest = createGetRequest({ endPoint: "/admin/stores/pending" });
export const getStoreAnalyticsRequest = createGetRequest({ endPoint: "/admin/analytics/:id" });
export const getAllStoresRequest = createGetRequest({
    endPoint: "/admin/stores/all",
    ifFailure: (error) => toast.error('Failed to load Stores data')
});
// export const putAnnouncementRequest = createUpdateRequest({
//     endPoint: "/admin/announcements/:id"
// });
// export const postNewAnnouncementRequest = createPostRequest({
//     endPoint: "/admin/announcements"
// });
export const putStoreApproveRequest = createUpdateRequest({
    endPoint: "/admin/stores/:id/approve",
    ifSuccess: (_) => removeStorage("/admin/stores/pending")
});
export const postStoreTypeRequest = createPostRequest({
    endPoint: "/admin/store-types",
    ifSuccess: (_) => {
        toast.success('Store type created successfully');
        removeStorage("/stores/types");
    },
    ifFailure: (error) => toast.error(error?.data?.message || 'Failed to create store type')
});
export const deleteStoreRequest = createDeleteRequest({
    endPoint: "/admin/stores/:id",
    ifSuccess: (_) => {
        toast.success('Store deleted successfully');
    },
    ifFailure: (error) => toast.error(error?.data?.message || 'Failed to delete store')
});
export const deleteStoreTypeRequest = createDeleteRequest({
    endPoint: "/admin/store-types/:id",
    ifSuccess: (_) => {
        toast.success('Store type deleted successfully');
        removeStorage("/stores/types");;
    },
    ifFailure: (error) => toast.error(error?.data?.message || 'Failed to delete store type')
});

