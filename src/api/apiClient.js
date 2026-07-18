import axios from 'axios';
import { getObjectStorage } from '../utils/Storage';

const TIMEOUT = 1000 * 5;

/**
 * Configurable HTTP dispatcher to send and fetch data back and forth from the configured backend API.
 *
 * @class ApiClient
 * @author Mohamed Abdul-Fattah
 */
class ApiClient {
  constructor() {
    this.userData = undefined;
    this.client = axios.create({
      baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/rentora',
      headers: {
        ...this._defaultHeaders(),
        // ...this._authHeaders(),
      },
      params: {},
      timeout: TIMEOUT
    });

    // Request interceptor to add token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          delete this.client.defaults.headers.common['Authorization'];
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  /**
   * Performs a GET request
   *
   * @returns {Promise}
   */
  get() {
    const response = this.client.get(...arguments);
    // Reconfigure to defaults in case query params are configured for this request
    this.reconfigure();
    return response;
  }


  /**
   * Performs a QUERY request - get request but using post to send a body 
   * 
   * @returns {Promise}
   */
  query() {
    const response = this.client.post(...arguments);

    this.reconfigure();
    return response;
  }


  /**
   * Performs a POST request
   *
   * @returns {Promise}
   */
  post() {
    const response = this.client.post(...arguments);
    // Reconfigure to defaults in case query params are configured for this request
    this.reconfigure();
    return response;
  }

  /**
   * Performs a PUT request
   *
   * @returns {Object}
   */
  put() {
    const response = this.client.put(...arguments);
    // Reconfigure to defaults in case query params are configured for this request
    this.reconfigure();
    return response;
  }

  /**
   * Performs a DELETE request
   *
   * @returns {Object}
   */
  delete() {
    const response = this.client.delete(...arguments);
    // Reconfigure to defaults in case query params are configured for this request
    this.reconfigure();
    return response;
  }

  /**
   * Sets authentication values in query params instead of headers
   *
   * @returns {ApiClient}
   */
  withAuthParams() {
    const userData = this.getUserData();

    if (this._validUserData(userData)) {
      this.client.defaults.params['appSiteId'] = userData.admUserItem.userSiteId;
      this.client.defaults.params['appUserId'] = userData.admUserItem.userId;
    }
    this.client.defaults.headers = this._defaultHeaders();
    return this;
  }

  /**
   * Remove all authentication headers
   *
   * @returns {ApiClient}
   */
  withNoAuth() {
    this.client.defaults.headers = this._defaultHeaders();
    return this;
  }

  /**
   * Add custom headers
   *
   * @param {Object} headers
   * @returns {ApiClient}
   */
  withHeaders(headers) {
    this.client.defaults.headers = {
      ...this._defaultHeaders(),
      ...this._authHeaders(),
      ...headers,
    };
    return this;
  }

  /**
   * Configures the API client to send auth headers in camelCase instead of kebab-case
   *
   * @returns {ApiClient}
   */
  withCamelCaseAuthHeaders() {
    const userData = this.getUserData();
    let authHeaders = {};

    if (this._validUserData(userData)) {
      authHeaders = {
        appUserId: userData.admUserItem.userId,
        appSiteId: userData.admUserItem.userSiteId,
      };
    }

    this.client.defaults.headers = {
      ...this._defaultHeaders(),
      ...authHeaders,
    };
    return this;
  }


  /**
   * Reconfigure the axios client with the default and auth headers
   */
  reconfigure() {
    this.userData = undefined;
    this.client.defaults.headers = {
      ...this._defaultHeaders(),
    };
    this.client.defaults.params = {};
    this.client.defaults.timeout = TIMEOUT;
  }

  /**
   * Checks whether the user is authenticated or not
   *
   * @returns {Boolean}
   */
  isAuthenticated() {
    return this._validUserData(this.getUserData());
  }

  /**
   * Gets user data from local storage set on login
   *
   * @returns {Object}
   */
  getUserData() {
    // Cache userData to avoid reading headache
    if (this.userData) return this.userData;
    try {
      this.userData = getObjectStorage.getItem('userData');
    } catch (_) {
      this.userData = {};
    }
    return this.userData || {};
  }

  // Private

  /**
   * Add CORS and JSON headers to all requests
   *
   * @returns {Object}
   */
  _defaultHeaders() {
    return {
      'Access-headerControl-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,PUT,POST,DELETE,PATCH,OPTIONS,QUERY',
      'Content-Type': 'application/json',
      // 'Authorization': localStorage.getItem('Authorization'),
    };
  }

  /**
   * Add auth tokens/values to headers if any
   *
   * @returns {Object}
   */
  _authHeaders() {
    if (isAuthenticated()) {
      return {
        'userId': userData?.id,
      };
    }
    return {};
  }

  /**
   * Checks whether the user data are valid or not
   *
   * @param {Object|null} userData
   * @returns {Boolean}
   */
  _validUserData(userData) {
    return userData && Object.keys(userData).length > 0;
  }

}

export default new ApiClient();