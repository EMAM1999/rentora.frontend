import { isInRangeTime, isToday } from "../../utils/helpers";

export const WeekTimeCards = ({
    data = {},
    onChange = null,
    ...params
}) => {

    return <>
        <div className="working-hours-grid" {...params}>
            {Object.entries(data)
                .filter(([day, hours]) => hours?.open && hours?.close)
                .sort(([dayA], [dayB]) => {
                    const days = ['saturday', 'sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
                    return days.indexOf(dayA) - days.indexOf(dayB);
                })
                .map(([day, hours]) => {
                    let today = isToday(day)
                    let opened = isInRangeTime(hours?.open, hours?.close)

                    return (
                        <div key={day} className={`working-hours-day${(today && opened) ? "-selected" : ""}`}>
                            <div className="working-hours-header">
                                <label className="working-hours-day-label">
                                    {day.charAt(0).toUpperCase() + day.slice(1)}
                                </label>
                            </div>
                            <div className="working-hours-inputs">
                                <input
                                    type="time"
                                    value={hours?.open}
                                    readOnly={onChange == null}
                                    disabled={false}
                                    className="working-hours-time"
                                />
                                <span className="working-hours-separator"> to</span>
                                <input
                                    type="time"
                                    value={hours?.close}
                                    readOnly={onChange == null}
                                    disabled={false}
                                    className="working-hours-time"
                                />
                            </div>
                        </div>
                    )
                }
                )
            }
        </div>
    </>

} 