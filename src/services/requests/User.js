import { createCachableGetRequest, createUpdateRequest } from "../../api/requests";
import { removeStorage } from "../../utils/Storage";

export const getUserProfileRequest = createCachableGetRequest({
    endPoint: "/auth/me",
}); 
export const putUserProfileRequest = createUpdateRequest({
    endPoint: "/auth/me",
    ifSuccess: (data) => {removeStorage('/auth/me') }
}); 
export const putUserPasswordRequest = createUpdateRequest({
    endPoint: "/auth/me/password",
}); 