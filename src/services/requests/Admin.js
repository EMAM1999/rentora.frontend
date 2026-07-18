import toast from "react-hot-toast";
import { createGetRequest, createPostRequest, createUpdateRequest } from "../../api";
import { createCachableGetRequest, createDeleteRequest } from "../../api/requests";
import { removeStorage } from "../../utils/Storage";

// ==================== STORE STATS ====================
// export const getPendingStoresRequest = createCachableGetRequest({ endPoint: "/admin/stores/pending" });
export const getPendingStoresRequest = createGetRequest({ endPoint: "/admin/stores/pending" });
export const getAllStoresRequest = createGetRequest({
    endPoint: "/admin/stores/all",
    ifFailure: (error) => toast.error('Failed to load Stores data')
});
export const getStoreAnalyticsRequest = createGetRequest({ endPoint: "/admin/analytics/:id" });

// ==================== ANNOUNCEMENTS ====================
export const getAnnouncementsAdminRequest = createCachableGetRequest({
    endPoint: "/admin/announcements"
});
export const postAnnouncementRequest = createPostRequest({
    endPoint: "/admin/announcements",
    ifSuccess: (_) => removeStorage("/admin/announcements")
});
export const putAnnouncementRequest = createUpdateRequest({
    endPoint: "/admin/announcements/:id",
    ifSuccess: (_) => removeStorage("/admin/announcements")
});
export const deleteAnnouncementRequest = createDeleteRequest({
    endPoint: "/admin/announcements/:id",
    ifSuccess: (_) => removeStorage("/admin/announcements")
});

// ==================== STORES ====================
export const putStoreApproveRequest = createUpdateRequest({
    endPoint: "/admin/stores/:id/approve",
    ifSuccess: (_) => removeStorage("/admin/stores/pending")
});
export const deleteStoreRequest = createDeleteRequest({
    endPoint: "/admin/stores/:id",
    ifSuccess: (_) => {
        toast.success('Store deleted successfully');
    },
    ifFailure: (error) => toast.error(error?.data?.message || 'Failed to delete store')
});

// ==================== STORE TYPES ====================
export const postStoreTypeRequest = createPostRequest({
    endPoint: "/admin/store-types",
    ifSuccess: (_) => {
        toast.success('Store type created successfully');
        removeStorage("/stores/types");
    },
    ifFailure: (error) => toast.error(error?.data?.message || 'Failed to create store type')
});
export const deleteStoreTypeRequest = createDeleteRequest({
    endPoint: "/admin/store-types/:id",
    ifSuccess: (_) => {
        toast.success('Store type deleted successfully');
        removeStorage("/stores/types");;
    },
    ifFailure: (error) => toast.error(error?.data?.message || 'Failed to delete store type')
});

