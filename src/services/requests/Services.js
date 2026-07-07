import { createCachableGetRequest, createPostRequest } from "../../api/requests";

export const getAllServicesRequest = createCachableGetRequest({
    endPoint: "/services"
})

export const postServiceRequest = createPostRequest({
    endPoint: "/stores/:id/services",
    ifSuccess: (_) => toast.success('Service purchased successfully!'),
    ifFailure: (error) => toast.error(error?.data?.message || 'Failed to purchase service')
});