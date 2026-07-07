import toast from "react-hot-toast";
import { createDeleteRequest, createGetRequest, createPostRequest, createUpdateRequest } from "../../api";
import apiClient from "../../api/apiClient";
import { createCachableGetRequest } from "../../api/requests";
import { getObjectStorage, isExistStorage, removeStorage, setObjectStorage } from "../../utils/Storage";

export const getMyStoresRequest = createGetRequest({
    endPoint: "/users/me/stores"
});
export const getApprovedStoresRequest = createGetRequest({
    endPoint: "/stores"
});
export const getStoresTypesRequest = createCachableGetRequest({
    endPoint: "/stores/types",
    ifFailure: (error) => toast.error('Failed to load Stores Types data')
});

export const getStoreAvailableServicesRequest = createGetRequest({
    endPoint: "/stores/:id/available-services"
});
export const getStoreRequest = createGetRequest({
    endPoint: "/stores/:id",
    ifFailure: (error) => toast.error(error?.data?.message || 'Store not found')
});

export const postNewStoreRequest = createPostRequest({
    endPoint: "/stores",
    ifSuccess: (_) =>
        toast.success('Store created successfully! Waiting for admin approval.'),
    ifFailure: (error) =>
        toast.error(error?.data?.message || 'Failed to submit review')
});
export const postReviewRequest = createPostRequest({
    endPoint: "/reviews/store/:id",
    ifSuccess: (_) => toast.success('Review submitted successfully!'),
    ifFailure: (error) => toast.error(error?.data?.message || 'Failed to submit review')
});

// Admin Management
export const getStoreAnalyticsRequest = createGetRequest({ endPoint: "/admin/analytics/:id" });
export const deleteStoreRequest = createDeleteRequest({
    endPoint: "/admin/stores/:id",
    ifSuccess: (_) => toast.success('Store deleted successfully'),
    ifFailure: (error) => toast.error(error?.data?.message || 'Failed to delete store')
});
