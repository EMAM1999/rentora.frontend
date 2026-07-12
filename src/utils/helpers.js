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
