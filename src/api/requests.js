import { getObjectStorage, isExistStorage, setObjectStorage } from "../utils/Storage";
import apiClient from "./apiClient";

export const createCachableGetRequest =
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
      const key = endPoint.replace(":id", id.toString());

      if (isExistStorage(key)) {
        const data = getObjectStorage(key);
        setData(data);
        onSuccess(data);
        setIsLoading(false);
        return;
      }
      createGetRequest({
        api,
        endPoint,
        action,
        ifSuccess,
        ifFailure,
      })({
        id,
        params,
        onSuccess,
        onFailure,
        setData: (data) => {
          setObjectStorage(key, data);
          setData(data);
        },
        setIsLoading,
        setError,
        dataAction,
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
        .get(endPoint.replace(":id", id.toString()), { params })
        .then((response) => {
          console.log(response)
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
      setIsLoading(true);
      api
        .post(endPoint.replace(":id", id.toString()), body, { params })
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

export const createUpdateRequest =
  ({
    api = apiClient,
    endPoint = "",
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
        .put(endPoint.replace(":id", id.toString()), body, { params })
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
        .delete(endPoint.replace(":id", id.toString()), { params })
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
