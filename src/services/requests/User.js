import { createCachableGetRequest, createUpdateRequest } from "../../api/requests";

export const getUserProfileRequest = createCachableGetRequest({
    endPoint: "/auth/me",
}); 
// export const putUserProfileRequest = createUpdateRequest({
//     endPoint: "/auth/me",
// }); 