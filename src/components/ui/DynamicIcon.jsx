import { useEffect, useState } from 'react';
import * as Icons from 'react-icons/fa';

export const DynamicIcon = ({ iconName, ...props }) => {
    const [IconComponent, setIconComponent] = useState(null);

    useEffect(() => {
        const formattedName = formatIconName(iconName);
        console.log(formattedName);

        setIconComponent(() => Icons[formattedName]);
    }, [iconName]);

    if (!IconComponent) {
        console.warn(`Icon "${iconName}" not found`);
        return <Icons.FaQuestion />;
    }
    return <IconComponent {...props} />;
};




// Utility function to convert various formats to React Icon format
const formatIconName = (iconName) => {
    if (!iconName) return "";
    // Remove any leading 'fa-' or 'fa'
    let cleaned = iconName.toLowerCase();

    // If it starts with 'fa-', remove it
    if (cleaned.startsWith('fa-')) {
        cleaned = cleaned.slice(3);
    }
    // If it starts with 'fa' (no dash), remove it
    else if (cleaned.startsWith('fa') && !cleaned.startsWith('fa-')) {
        cleaned = cleaned.slice(2);
    }

    // Now convert kebab-case to PascalCase for React Icon
    // "hospital" -> "Hospital" -> "FaHospital"
    // "hospital-clinic" -> "HospitalClinic" -> "FaHospitalClinic"
    const formatted = cleaned
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join('');

    // Add 'Fa' prefix for React Icons
    return `Fa${formatted}`;
};
