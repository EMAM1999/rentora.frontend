export const getAllStorages = () => {
    const data = {};
    let key = '';
    for (let i = 0; i < localStorage.length; i++) {
        key = localStorage.key(i);
        if (key == null) break;
        data[key] = localStorage.getItem(key);
    }
    return data;
}

export const getObjectStorage = (key) => {
    try {
        return JSON.parse(localStorage.getItem(key));
    } catch (error) {
        console.error(`Error parsing JSON for key "${key}":`, error);
        return null;
    }
}

export const isExistStorage = (key) => {
    const data = getStorage(key)
    return data != null && data != "";
}

export const setObjectStorage = (key, value) => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error(`Error setting object for key "${key}":`, error);
    }
}

export const getStorage = (key) => {
    return localStorage.getItem(key);
}

export const setStorage = (key, value) => {
    localStorage.setItem(key, String(value));
}

export const clearStorage = () => {
    localStorage.clear();
}

export const removeStorage = (key) => {
    localStorage.removeItem(key);
}

export const lengthStorage = () => {
    return localStorage.length;
}