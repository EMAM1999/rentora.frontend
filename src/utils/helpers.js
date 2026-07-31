export const formatRating = (rating) => parseFloat(rating || 0).toFixed(2)

export const isEqualNumbers = (n1, n2, x = 0.000001) => {
    return Math.abs(n1 - n2) < x;
}


// Generic timeout function that returns a promise
export const delay = (ms) => {
    return new Promise(resolve => setTimeout(resolve, ms));
};

// Alternative: Timeout function with callback
export const executeAfterDelay = (callback, duration, ...args) => {
    return setTimeout(() => {
        callback(...args);
    }, duration);
};

// Cleaner version with automatic cleanup
export const createTimeout = (callback, ms, ...args) => {
    const timeoutId = setTimeout(() => {
        callback(...args);
    }, ms);

    // Return a cleanup function
    return () => clearTimeout(timeoutId);
};


export const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
        const date = new Date(dateString);
        // Check if date is valid
        if (isNaN(date.getTime())) return '';
        // Format as YYYY-MM-DDThh:mm
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    } catch {
        return '';
    }
};

export const isToday = day => {
    return day.toLowerCase() === getTodayName();
}

export const getTodayName = () => {
    const today = new Date()
    const todayIndex = today.getDay() % 7;
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[todayIndex];
}

export const isInRangeTime = (from, to) => {
    const today = new Date()

    const start = parseFloat(from.split(':')[0]) * 60 + parseFloat(from.split(':')[1]);
    const end = parseFloat(to.split(':')[0]) * 60 + to.split(':')[1];
    const now = today.getHours() * 60 + today.getMinutes();

    return (
        /* eslint-disable operator-linebreak */
        start < end &&
        now >= start &&
        now <= end
        /* eslint-enable */
    )
}


export function getLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject('Geolocation not supported');
            return;
        }

        navigator.geolocation.getCurrentPosition(
            pos => resolve(pos.coords),
            err => reject('Unable to get your location.\nPlease check your permissions.')
        );
    });
}
