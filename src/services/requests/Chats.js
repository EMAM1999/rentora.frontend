import { createPostRequest , createCachableGetRequest, createGetRequest} from "../../api";

export const getChatRequest = createGetRequest({
    endPoint: "/chat/store/:id",
})
export const postMessageRequest = createPostRequest({
    endPoint: "/chat/store/:id",
})