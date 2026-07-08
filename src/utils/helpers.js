export const isToday = day => {
    const today = new Date()
    const todayIndex = today.getDay() % 7;
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return day.toLowerCase() === days[todayIndex];
}

export const isInRangeTime = (from, to) => {
    const today = new Date()

    const start = from.split(':')[0] * 60 + from.split(':')[1];
    const end = to.split(':')[0] * 60 + to.split(':')[1];
    const now = today.getHours() * 60 + today.getMinutes();

    return (
        /* eslint-disable operator-linebreak */
        start < end &&
        now >= start &&
        now <= end
        /* eslint-enable */
    )
}