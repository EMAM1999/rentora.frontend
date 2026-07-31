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
      async (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        // Add client IP (if available)
        try {
          const ip = await this._getClientIP();
          if (ip) {
            config.headers['x-client-ip'] = ip;
            // Also send as query param if needed
            // config.params = {
            //   ...config.params,
            //   clientIP: ip
            // };
          }
        } catch (error) {
          console.warn('Could not get client IP:', error);
        }

        // Add device info
        config.headers['x-device-info'] = JSON.stringify({
          userAgent: navigator.userAgent,
          platform: navigator.platform,
          language: navigator.language,
          screenResolution: `${window.screen.width}x${window.screen.height}`,
          timestamp: new Date().toISOString()
        });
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
   * Get client IP using multiple methods
   * @returns {Promise<string|null>}
   * @private
   */
  async _getClientIP() {
    try {
      // Method 1: Use a free IP service
      const response = await axios.get('https://api.ipify.org?format=json', {
        timeout: 3000
      });
      return response.data.ip;
    } catch (error) {
      // Method 2: Use WebRTC to get local IP (may not work in all browsers)
      try {
        const ip = await this._getLocalIPViaWebRTC();
        if (ip) return ip;
      } catch (webrtcError) {
        console.warn('WebRTC IP detection failed:', webrtcError);
      }

      // Method 3: Use a backup service
      try {
        const response = await axios.get('https://api.ipapi.co/json/', {
          timeout: 3000
        });
        return response.data.ip;
      } catch (backupError) {
        console.warn('Backup IP service failed:', backupError);
      }

      return null;
    }
  }

  /**
   * Get local IP using WebRTC
   * @returns {Promise<string|null>}
   * @private
   */
  _getLocalIPViaWebRTC() {
    return new Promise((resolve) => {
      try {
        const pc = new (window.RTCPeerConnection ||
          window.webkitRTCPeerConnection ||
          window.mozRTCPeerConnection)();

        pc.createDataChannel('');
        pc.createOffer()
          .then(offer => pc.setLocalDescription(offer))
          .catch(() => resolve(null));

        pc.onicecandidate = (ice) => {
          if (!ice || !ice.candidate || !ice.candidate.candidate) return;

          const candidate = ice.candidate.candidate;
          const ipRegex = /([0-9]{1,3}\.){3}[0-9]{1,3}/;
          const ipMatch = candidate.match(ipRegex);

          if (ipMatch) {
            pc.close();
            resolve(ipMatch[0]);
          }
        };

        setTimeout(() => {
          pc.close();
          resolve(null);
        }, 3000);
      } catch (error) {
        resolve(null);
      }
    });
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

  /**
 * Retry failed requests due to rate limiting
 * @param {Function} requestFn - The request function to retry
 * @param {number} maxRetries - Maximum number of retries
 * @returns {Promise}
 */
  async retryOnRateLimit(requestFn, maxRetries = 3) {
    let lastError;
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await requestFn();
      } catch (error) {
        lastError = error;
        if (error.response?.status === 429) {
          const retryAfter = error.response?.data?.retryAfter || 1;
          console.log(`Rate limited. Retry ${i + 1}/${maxRetries} after ${retryAfter}s`);
          await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
          continue;
        }
        throw error;
      }
    }
    throw lastError;
  }

}

export default new ApiClient();