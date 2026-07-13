export const CustomSelect = ({
    name,
    value,
    onChange,
    className,
    data,
    placeholder,
    optionLabel = (_) => _,
    optionValue = (_) => _
}) => {

    return <>
        <select
            name={name}
            value={value}
            onChange={onChange}
            className={className}
            required
        >
            <option key="all" value="">{placeholder}</option>

            {data.map(item => {
                return (
                    <option key={optionValue(item)} value={optionValue(item)}>
                        {optionLabel(item)}
                    </option>
                );
            })}
        </select>
    </>
}