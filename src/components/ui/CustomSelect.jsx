import { FaTimes } from "react-icons/fa";

export const CustomSelect = ({
    name,
    value,
    onChange,
    className,
    data,
    placeholder,
    isClearable = true,
    isRequired = false,

    optionLabel = (_) => _,
    optionValue = (_) => _
}) => {

    return <>
        <div
            style={{
                "display": "flex",
                "alignItems": "center"
            }}>

            <select
                name={name}
                value={value ?? ""}
                onChange={onChange}
                className={className}
                required={isRequired}
            >
                {isClearable &&
                    <option key="custom_selector_all" value="">{placeholder}</option>
                }

                {data.map((item, i) => {
                    return <>
                        <option key={optionValue(item) ?? i} value={optionValue(item)}>
                            {" » "} {optionLabel(item)}
                        </option>
                    </>
                })}
            </select>
        </div>
    </>
}