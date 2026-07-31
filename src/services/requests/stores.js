import toast from "react-hot-toast";
import { createDeleteRequest, createGetRequest, createPostRequest, createUpdateRequest } from "../../api";
import apiClient from "../../api/apiClient";
import { createCachableGetRequest, createQueryRequest } from "../../api/requests";
import { getObjectStorage, isExistStorage, removeStorage, setObjectStorage } from "../../utils/Storage";

export const getMyStoresRequest = createGetRequest({
    endPoint: "/auth/me/stores"
});
export const getApprovedStoresRequest = createQueryRequest({
    endPoint: "/stores/get"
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
export const postStoreImageRequest = createPostRequest({
    endPoint: "/stores/:id/images",
    ifSuccess: (_) => toast.success('Image added successfully!'),
    ifFailure: (error) => toast.error(error?.data?.message || 'Failed to add image')
});
