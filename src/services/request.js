import apiClient from "./api";

export const createListRequest =
    ({
        api = apiClient,
        endPoint,
        action = (_) => _,
        ifSuccess = (_) => _,
        ifFailure = (_) => _,
    } = {}) =>
        ({
            id = "",
            params = {},
            onSuccess = (_) => _,
            onFailure = (_) => _,
            setData = (_) => _,
            setIsLoading = (_) => _,
            setError = (_) => _,
            dataAction = (_) => _,
        } = {}) => {

            setIsLoading(true);
            api
                .get(endPoint + id.toString(), { params })
                .then((response) => {
                    let data = action(response.data);
                    ifSuccess(data);

                    setIsLoading(false);
                    data = dataAction(data);
                    setData(data);
                    onSuccess(data);

                })
                .catch((err) => {
                    ifFailure(err.response);

                    setIsLoading(false);
                    setError(err.response);
                    onFailure(err.response);
                });
        };

export const createGetRequest =
    ({
        api = apiClient,
        endPoint,
        action = (_) => _,
        ifSuccess = (_) => _,
        ifFailure = (_) => _,
    } = {}) =>
        ({
            id = "",
            params = {},
            onSuccess = (_) => _,
            onFailure = (_) => _,
            setData = (_) => _,
            setIsLoading = (_) => _,
            setError = (_) => _,
            dataAction = (_) => _,
        } = {}) => {
            setIsLoading(true);
            api
                .get(endPoint + id.toString(), { params })
                .then((response) => {
                    let data = action(response.data);
                    ifSuccess(data);

                    data = dataAction(data);
                    setIsLoading(false);
                    setData(data);
                    onSuccess(data);
                })
                .catch((err) => {
                    ifFailure(err.response);

                    setIsLoading(false);
                    setError(err.response);
                    onFailure(err.response);
                });
        };

export const createPostRequest =
    ({
        api = apiClient,
        endPoint,
        action = (_) => _,
        ifSuccess = (_) => _,
        ifFailure = (_) => _,
    } = {}) =>
        ({
            id = "",
            body = {},
            params = {},
            onSuccess = (_) => _,
            onFailure = (_) => _,
            setData = (_) => _,
            setIsLoading = (_) => _,
            setError = (_) => _,
            dataAction = (_) => _,
        } = {}) => {
            setIsLoading(true)
            api
                .post(endPoint + id.toString(), body, { params })
                .then((response) => {
                        console.log("1")
                        console.log(response)
                        console.log("2")

                    let data = action(response.data);
                    ifSuccess(data);

                    data = dataAction(data);
                    setData(data);
                    setIsLoading(false);
                    onSuccess(data);
                })
                .catch((err) => {
                    ifFailure(err.response);

                    setIsLoading(false);
                    setError(err.response);
                    onFailure(err.response);
                });
        };

export const createUpdateRequest =
    ({
        api = apiClient,
        endPoint,
        action = (_) => _,
        ifSuccess = (_) => _,
        ifFailure = (_) => _,
    } = {}) =>
        ({
            id = "",
            body = {},
            params = {},
            onSuccess = (_) => _,
            onFailure = (_) => _,
            setData = (_) => _,
            setIsLoading = (_) => _,
            setError = (_) => _,
            dataAction = (_) => _,
        } = {}) => {
            setIsLoading(true);
            api
                .put(endPoint + id.toString(), body, { params })
                .then((response) => {
                    let data = action(response.data);
                    ifSuccess(data);

                    data = dataAction(data);
                    setData(data);
                    setIsLoading(false);
                    onSuccess(data);
                })
                .catch((err) => {
                    ifFailure(err.response);

                    setIsLoading(false);
                    setError(err.response);
                    onFailure(err.response);
                });
        };

export const createDeleteRequest =
    ({
        api = apiClient,
        endPoint,
        action = (_) => _,
        ifSuccess = (_) => _,
        ifFailure = (_) => _,
    } = {}) =>
        ({
            id = "",
            params = {},
            onSuccess = (_) => _,
            onFailure = (_) => _,
            setData = (_) => _,
            setIsLoading = (_) => _,
            setError = (_) => _,
            dataAction = (_) => _,
        } = {}) => {
            setIsLoading(true);
            api
                .delete(endPoint + id.toString(), { params })
                .then((response) => {
                    let data = action(response.data);
                    ifSuccess(data);

                    data = dataAction(data);
                    setData(data);
                    setIsLoading(false);
                    onSuccess(data);
                })
                .catch((err) => {
                    ifFailure(err.response);

                    setIsLoading(false);
                    setError(err.response);
                    onFailure(err.response);
                });
        };
