import { ProcessMreepRequestAsync } from "../redux/form3at/equipment/thunk"
import { form3atDetailFlowRequestAsync } from "../redux/form3at/form3atDetailFlow/thunk"
import processMokaysaRequestAsync from "../redux/form3at/mokaysa/thunk/processMokaysa"
import { processTransactionRequestAsync } from "../redux/form3at/transactionRequest/thunk"
import { getUserByUserRoleAndSiteIdRequestAsync } from "../redux/admin/user/thunk"
import apiClient from "./services/apiClient";
import { DefaultRoute, Routes } from "../router/routes";
import {
  F_2AT_MASTER,
  F_3AT_DETAIL,
  F_3AT_MASTER,
  F_4AT_CNUN,
  F_4AT_REUN,
  F_EN_PERM,
  F_EX_PERM
} from "../redux/formCodes";
import { userTitleCodes } from "./constants"
import moment from 'moment-timezone';
moment.locale('ar_SA');

// ** Checks if an object is empty (returns boolean)
export const isObjEmpty = obj => Object.keys(obj).length === 0

// ** Returns K format from a number
export const kFormatter = num => (num > 999 ? `${(num / 1000).toFixed(1)}k` : num)

// ** Converts HTML to string
export const htmlToString = html => html.replace(/<\/?[^>]+(>|$)/g, '')

// ** Checks if the passed date is today
const isToday = date => {
  const today = new Date()
  return (
    /* eslint-disable operator-linebreak */
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
    /* eslint-enable */
  )
}

/**
 ** Format and return date in Humanize format
 ** Intl docs: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/format
 ** Intl Constructor: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat
 * @param {String} value date to format
 * @param {Object} formatting Intl object to format with
 */
export const formatDate = (value, formatting = { month: 'short', day: 'numeric', year: 'numeric' }) => {
  if (!value) return value
  return new Intl.DateTimeFormat('en-US', formatting).format(new Date(value))
}

// ** Returns short month of passed date
export const formatDateToMonthShort = (value, toTimeForCurrentDay = true) => {
  const date = new Date(value)
  let formatting = { month: 'short', day: 'numeric' }

  if (toTimeForCurrentDay && isToday(date)) {
    formatting = { hour: 'numeric', minute: 'numeric' }
  }

  return new Intl.DateTimeFormat('en-US', formatting).format(new Date(value))
}

/**
 ** Return if user is logged in
 ** This is completely up to you and how you want to store the token in your frontend application
 *  ? e.g. If you are using cookies to store the application please update this function
 */
export const isUserLoggedIn = () => localStorage.getItem('userData')
export const getUserData = () => JSON.parse(localStorage.getItem('userData'))

/**
 ** This function is used for demo purpose route navigation
 ** In real app you won't need this function because your app will navigate to same route for each users regardless of ability
 ** Please note role field is just for showing purpose it's not used by anything in frontend
 ** We are checking role just for ease
 * ? NOTE: If you have different pages to navigate based on user ability then this function can be useful. However, you need to update it.
 * @param {String} userRole Role of user
 */
export const getHomeRouteForLoggedInUser = userRole => {
  if (userRole === 'admin') return '/'
  if (userRole === 'client') return '/access-control'
  return '/login'
}

// ** React Select Theme Colors
export const selectThemeColors = theme => ({
  ...theme,
  colors: {
    ...theme.colors,
    primary25: '#7367f01a', // for option hover bg-color
    primary: '#7367f0', // for selected option bg-color
    neutral10: '#7367f0', // for tags bg-color
    neutral20: '#ededed', // for input border-color
    neutral30: '#ededed' // for input hover border-color
  }
})

/**
 * Generate a random string
 *
 * @param {Number} length random string length
 * @returns {String}
 */
export function randomString(length = 12) {
  let random = "";
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const charactersLength = characters.length;
  for (let i = 0; i < length; i++) {
    random += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return random;
}


// let timestamp = Date.parse('11/23/2021 17:30:00');
export function timeDiff(timestamp) {
  const current = new Date().getTime()

  let diff = current - timestamp;

  const days = Math.floor(diff / (24 * 60 * 60 * 1000));
  diff %= (24 * 60 * 60 * 1000);
  const hours = Math.floor(diff / (60 * 60 * 1000))
  diff %= (60 * 60 * 1000);
  const minutes = Math.floor(diff / (60 * 1000))
  diff %= (60 * 1000)
  const seconds = Math.floor(diff / 1000)

  return {
    "d": days,
    "h": hours,
    "m": minutes,
    "s": seconds
  }
}

/**
 * Generates form3at master workflow action buttons
 *
 * @param {Array} actions
 * @param {Number} formId
 * @param {Object} history
 * @param {Function} dispatch
 * @returns {Array}
 *
 * @see http://192.168.40.63:9090/adm-api/swagger-ui/#/wms-granted-form-action-view-rest-api/list_52
 * @see http://192.168.40.63:9090/f3at-api/swagger-ui/#/wms-form-3at-master-rest-api/create_5
 */
export const createMRWorkflowActions = (actions, formId, history, dispatch) => {
  return actions.map(action => {
    if (action.formActionName && action.formActionCode !== "DELETE") {
      return {
        title: action.formActionName,
        handler: _ => {
          const params = {
            formId,
            remarks: '',
            toFormStatusCode: action.toStatusCode,
          }
          dispatch(ProcessMreepRequestAsync(params, history, { onSuccess: _ => { location.reload() } }))
        }
      }
    }
  }).filter(action => !!action)
}

/**
 * Generates form3at detail workflow action buttons
 *
 * @param {Array} actions
 * @param {Number} formId
 * @param {Function} dispatch
 * @param {Function} onSuccess
 * @param {Function} onFailure
 * @returns {Array}
 */
export const createDTWorkflowActions = (
  actions,
  formId,
  dispatch,
  {
    onSuccess = (_) => { },
    onFailure = (_) => { },
  },
) => {
  return actions.map(action => {
    if (action.formActionName && action.formActionCode != "DELETE") {
      return {
        title: action.formActionName,
        handler: _ => {
          dispatch(form3atDetailFlowRequestAsync(
            formId,
            action.toStatusCode,
            action.form3atPermitDetTypeCode,
            null,
            { onSuccess, onFailure }
          ))
        }
      }
    }
  }).filter(action => !!action)
}

/**
 * Generates transactions workflow action buttons
 *
 * @param {Array} actions
 * @param {Number} formId
 * @param {Function} dispatch
 * @param {Function} onSuccess
 * @param {Function} onFailure
 * @returns {Array}
 */
export const createTransactionReqWorkflowActions = (
  actions,
  formId,
  dispatch,
  {
    onSuccess = (_) => { },
    onFailure = (_) => { },
  },
) => {
  return actions.map(action => {
    if (action.formActionName && action.formActionCode != "DELETE") {
      return {
        title: action.formActionName,
        formActionCode: action.formActionCode,
        formTypeActionId: action.formTypeActionId,
        formTypeCode: action.formTypeCode,
        toStatusCode: action.toStatusCode,
        handler: _ => {
          dispatch(processTransactionRequestAsync(
            [{
              transactionRequestId: formId,
              toFormStatusCode: action.toStatusCode,
            }],
            { onSuccess, onFailure }
          ))
        }
      }
    }
  }).filter(action => !!action)
}

/**
 * Generates mokaysa workflow action buttons
 *
 * @param {Array} actions
 * @param {Number} formId
 * @param {Function} dispatch
 * @param {Function} onSuccess
 * @param {Function} onFailure
 * @returns {Array}
 */
export const createMokaysaWorkflowActions = (
  actions,
  formId,
  formTypeCode,
  dispatch,
  {
    onSuccess = (_) => { },
    onFailure = (_) => { },
  },
) => {
  return actions.map(action => {
    if (action.formActionName && action.formActionCode !== "DELETE") {
      return {
        title: action.formActionName,
        handler: _ => {
          dispatch(processMokaysaRequestAsync(
            {
              formId,
              formTypeCode,
              targetStatusCode: action.toStatusCode,
            },
            { onSuccess, onFailure }
          ))
        }
      }
    }
  }).filter(action => !!action)
}

/**
 * Checks whether the rendering screen is allowed for current user or not
 *
 * @param {Object} screens
 * @param {String} appScreenUrl
 * @returns {Boolean}
 */
export const isScreenNotAllowed = (screens, appScreenUrl) => {
  return screens.isFulfilled && // make sure to authorize pages if the getMenuByRole request has been fulfilled
    !screens.data[appScreenUrl]
}

/**
 * Checks whether the rendering screen is allowed for current user or not
 *
 * @param {Object} screens
 * @param {String} appScreenUrl
 * @returns {Boolean}
 */
export const isScreenAllowed = (screens, path) => {
  if (!screens.isFulfilled) return true // API request is not resolved yet
  return screens.isFulfilled && screens.data[path] === true
}

/**
 * Get application default route
 *
 * @returns {string}
 */
export const getDefaultRoute = () => apiClient.getUserData()?.admUserItem?.appScreenUrl || DefaultRoute

/**
 *
 * @param {Array} elements list of object of elements you want to sort
 * @param {[string]} criteriaList list of criteria you want to sort the elements according to
 */
export const sortByManyCriteria = (elements, criteriaList) => {
  const criteriaTmp = []
  for (const criteria of criteriaList) {
    let mainCriteria;
    criteriaTmp.push(criteria)
    elements.sort((elementOne, elementTwo) => {
      let otherCriteria = true;
      for (let i = 0; i < criteriaTmp.length; i++) {
        if (i === criteriaTmp.length - 1) mainCriteria = elementOne[criteriaTmp[i]] > elementTwo[criteriaTmp[i]] ? -1 : 1
        else otherCriteria &= elementOne[criteriaTmp[i]] === elementTwo[criteriaTmp[i]]
      }
      return otherCriteria && mainCriteria
    })
  }
}

/**
 * Get related form edit URL
 *
 * @param {String} formCode
 * @param {Number} formId
 * @returns {String}
 */
export const formEditUrl = (formCode, formId) => {
  const formTypesUrls = {
    [F_3AT_MASTER]: '/form3at/jobApprovals/:id/edit',
    [F_2AT_MASTER]: '/form2at/externalAddForms/:id/edit',
    [F_4AT_CNUN]: '/form4at/viewForm4at/:id/edit',
    [F_4AT_REUN]: '/form4at/viewForm4at/:id/edit',
    [F_3AT_DETAIL]: '/form3at/workPermitForm/:id/edit',
    [F_EN_PERM]: '/form3at/entrancePermitForm/:id/edit',
    [F_EX_PERM]: '/form3at/exitPermission/:id/edit',
  }

  const url = formTypesUrls[formCode]
  return url ? url.replace(':id', formId) : '/not_found'
}

/**
 * Get related form add URL
 *
 * @param {string} formCode
 * @returns {string}
 */
export const formAddUrl = (formCode) => {
  const formTypesUrls = {
    [F_3AT_MASTER]: '/form3at/jobApprovals/new',
    [F_2AT_MASTER]: '/form2at/externalAddForms/add',
    [F_4AT_CNUN]: '/form4at/viewForm4at/Add',
    [F_4AT_REUN]: '/form4at/viewForm4at/Add',
    [F_3AT_DETAIL]: '/form3at/workPermitForm/new',
    [F_EN_PERM]: '/form3at/entrancePermitForm/new',
    [F_EX_PERM]: '/form3at/exitPermission/new',
  }

  return formTypesUrls[formCode] || '/not_found'
}

/**
 * Convert the date to arabic
 *
 * @param {string} date
 * @param {Boolean} day
 * @param {Boolean} month
 * @param {Boolean} year
 * @param {Boolean} rtl
 * @returns {string} The date in arabic language with format D-M-YYYY
 */
export const arabicDate = (date, { day = true, month = true, year = true, rtl = true } = {}) => {
  if (!date) return ""
  let dateFormat = ""
  if (rtl) {
    dateFormat += day ? "YYYY" : "   /YYYY"
    dateFormat += month ? "/M" : "/  "
    dateFormat += day ? "/D" : ""
  } else {
    dateFormat += year ? "YYYY/" : "    /"
    dateFormat += month ? "M/" : "  /"
    dateFormat += day ? "D" : "  "
  }

  return moment(new Date(date)).format(dateFormat)
}

export const posOfTitleCode = (titleCode) => {
  if (!userTitleCodes.hasOwnProperty(titleCode)) return -1;
  return userTitleCodes[titleCode];
}

/**
 * Finds the difference/disjoint between array a and array b
 *
 * @param {[Object]} a
 * @param {[Object]} b
 * @param {String} key
 * @returns {Array}
 * @author Mohamed Abdul-Fattah
 */
export const disjoint = (a, b, key) => {
  const c = [...a]
  return c.filter(itemA => !b.find(itemB => itemB[key] === itemA[key]))
}

/**
 * Converts the given string to PascalCase
 *
 * @param {String} s
 * @returns {String}
 */
export const toPascalCase = (s) => s.replace(
  /(\w)(\w*)/g,
  (g0, g1, g2) => { return g1.toUpperCase() + g2.toLowerCase() }
)
  .replace(/\-/g, '')

/**
 * Get user by the given user role code and site ID
 *
 * @param {Function} dispatch
 * @param {String} userRoleCode
 * @param {Integer} userSiteId
 * @param {Function} onSuccess
 * @param {Function} onFailure
 */
export const getUserByUserRoleAndSiteId = (
  dispatch,
  userRoleCode,
  userSiteId,
  { onSuccess = () => {}, onFailure = () => {} } = {}
) => {
  if (!userRoleCode || !userSiteId) return
  
  dispatch(getUserByUserRoleAndSiteIdRequestAsync(
    {
      userSiteId,
      userRoleCode
    },
    {
      onSuccess: (data) => { onSuccess(data[0]) },
      onFailure: (e) => { onFailure(e) }
    }
  ))
}
