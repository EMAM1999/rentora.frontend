import { executeAfterDelay } from "../utils/helpers";
import { getObjectStorage, isExistStorage, removeStorage, setObjectStorage } from "../utils/Storage";
import apiClient from "./apiClient";

export const createCachableGetRequest =
  ({
    duration = 300 * 1000,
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
      // If cached
      if (isExistStorage(key)) {
        const data = getObjectStorage(key);
        setData(data);
        onSuccess(data);
        setIsLoading(false);
        return;
      }
      // If not cached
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
          if (duration && duration > 0)
            executeAfterDelay(removeStorage, duration, key);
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
      body = {},
      onSuccess = (_) => _,
      onFailure = (_) => _,
      setData = (_) => _,
      setIsLoading = (_) => _,
      setError = (_) => _,
      dataAction = (_) => _,
    } = {}) => {
      setIsLoading(true);
      api
        .get(endPoint.replace(":id", id.toString()), { params: { ...params, body } })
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

export const createCachableQueryRequest =
  ({
    duration = 5 * 60 * 1000,
    api = apiClient,
    endPoint,
    action = (_) => _,
    ifSuccess = (_) => _,
    ifFailure = (_) => _,
  } = {}) =>
    ({
      id = "",
      body = {},
      onSuccess = (_) => _,
      onFailure = (_) => _,
      setData = (_) => _,
      setIsLoading = (_) => _,
      setError = (_) => _,
      dataAction = (_) => _,
    } = {}) => {
      setIsLoading(true);
      const key = endPoint.replace(":id", id.toString());
      // If cached
      if (isExistStorage(key)) {
        const data = getObjectStorage(key);
        setData(data);
        onSuccess(data);
        setIsLoading(false);
        return;
      }
      // If not cached
      createQueryRequest({
        api,
        endPoint,
        action,
        ifSuccess,
        ifFailure,
      })({
        id,
        body,
        onSuccess,
        onFailure,
        setData: (data) => {
          setObjectStorage(key, data);
          if (duration && duration > 0)
            executeAfterDelay(removeStorage, duration, key);
          setData(data);
        },
        setIsLoading,
        setError,
        dataAction,
      });
    };

export const createQueryRequest =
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
      body = {},
      onSuccess = (_) => _,
      onFailure = (_) => _,
      setData = (_) => _,
      setIsLoading = (_) => _,
      setError = (_) => _,
      dataAction = (_) => _,
    } = {}) => {
      setIsLoading(true);
      api
        .query(endPoint.replace(":id", id.toString()), body, { params })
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
