import { createDeleteRequest, createGetRequest, createPostRequest, createUpdateRequest } from "../../api";
import apiClient from "../../api/apiClient";

export const getApprovedStoresRequest = createGetRequest({
    endPoint: "/stores"
});
export const getStoresTypesRequest = createGetRequest({
    endPoint: "/admin/store-types"
});
export const getStoreAvailableServicesRequest = createGetRequest({
    endPoint: "/stores/:id/available-services"
});
export const getStoreRequest = createGetRequest({
    endPoint: "/stores/:id",
    ifFailure: (error) => toast.error(error?.data?.message || 'Store not found')
});

export const postReviewRequest = createPostRequest({
    endPoint: "/reviews/store/:id",
    ifSuccess: (_) => toast.success('Review submitted successfully!'),
    ifFailure: (error) => toast.error(error?.data?.message || 'Failed to submit review')
});
export const postServiceRequest = createPostRequest({
    endPoint: "/stores/:id/services",
    ifSuccess: (_) => toast.success('Service purchased successfully!'),
    ifFailure: (error) => toast.error(error?.data?.message || 'Failed to purchase service')
});

// Admin Management
export const getPendingStoresRequest = createGetRequest({ endPoint: "/admin/stores/pending" });
export const getAllStoresRequest = createGetRequest({ endPoint: "/admin/stores/all" });
export const getStoreAnalyticsRequest = createGetRequest({ endPoint: "/admin/analytics/:id" });
export const putStoreApproveRequest = createUpdateRequest({ endPoint: "/admin/stores/:id/approve" });
export const deleteStoreRequest = createDeleteRequest({
    endPoint: "/admin/stores/:id",
    ifSuccess: (_) => toast.success('Store deleted successfully'),
    ifFailure: (error) => toast.error(error?.data?.message || 'Failed to delete store')
});
export const postStoreTypeRequest = createPostRequest({ endPoint: "/admin/store-types" });
