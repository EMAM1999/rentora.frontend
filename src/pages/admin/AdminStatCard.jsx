export const AdminStatCard = ({
    color = "#000",
    IconElement,
    label,
    value
}) => {


    return <>
        <div className="admin-stat-card">
            <div style={{ display: "flex", flexDirection: "row", gap: "var(--spacing-4)" }}>
                <IconElement className={`admin-stat-icon`} style={{color:color, background:color+"35"}} />
                <div className="admin-stat-value">{value}</div>
            </div>
            <div className="admin-stat-label">{label}</div>
        </div>
    </>

}