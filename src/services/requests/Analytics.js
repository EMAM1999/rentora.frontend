import { createGetRequest } from "../../api";

export const getStoreAnalyticsRequest = createGetRequest({
    endPoint: "/analytics/store/:id",
})