import { useState, useEffect, useCallback, useRef } from 'react';
import { getStorage, setStorage } from '../utils/Storage';

// Cache for all loaded language files
const cachedLanguageData = {};
let currentLanguage = 'en'; // Default language
let isLoading = false;
const loadingPromises = {};

export const Languages = {
    ar: "ar",
    en: "en",
    fr: "fr",
    es: "es",
    de: "de"

};


export const useLanguage = (pageName = null, initialLanguage = null) => {
    const [languageData, setLanguageData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lang, setLang] = useState(initialLanguage ?? getStorage("lang"));
    const isMounted = useRef(true);

    // Update current language
    useEffect(() => {
        currentLanguage = lang;
        setStorage("lang", currentLanguage);
        if (currentLanguage === 'ar') {
            document.documentElement.dir = 'rtl';
        } else {
            document.documentElement.dir = 'ltr';
        }
    }, [lang]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            isMounted.current = false;
        };
    }, []);

    // Load language file(s)
    useEffect(() => {
        const loadLanguageFiles = async () => {
            if (!isMounted.current) return;
            setLoading(true);
            setError(null);

            try {
                let filesToLoad = [];

                if (pageName) {
                    // Load specific page file
                    filesToLoad = ["common", pageName];
                } else {
                    // Load all JSON files from the languages directory
                    // This requires a manifest or we need to fetch dynamically
                    // We'll use a manifest approach or fetch all known files
                    try {
                        // Try to get manifest first
                        const manifestResponse = await fetch('/src/assets/languages/manifest.json');
                        if (manifestResponse.ok) {
                            const manifest = await manifestResponse.json();
                            filesToLoad = manifest.files || [];
                        } else {
                            // If no manifest, try to load common pages
                            filesToLoad = ['common'];
                        }
                    } catch {
                        // Fallback to common pages
                        filesToLoad = ['common'];
                    }
                }

                // Load all required files
                const loadedData = {};
                const loadPromises = filesToLoad.map(async (file) => {
                    try {
                        const data = await loadLanguageFile(file);
                        if (data) {
                            // Merge the data
                            Object.keys(data).forEach(key => {
                                if (!loadedData[key]) {
                                    loadedData[key] = {};
                                }
                                // Merge translations for each language
                                Object.keys(data[key]).forEach(langCode => {
                                    loadedData[key][langCode] = data[key][langCode];
                                });
                            });
                        }
                    } catch (err) {
                        console.warn(`Failed to load language file: ${file}`, err);
                    }
                });

                await Promise.all(loadPromises);

                if (isMounted.current) {
                    setLanguageData(loadedData);
                    setLoading(false);
                }
            } catch (err) {
                if (isMounted.current) {
                    setError(err.message);
                    setLoading(false);
                }
            }
        };

        loadLanguageFiles();
    }, [pageName]);

    // Function to load a single language file
    const loadLanguageFile = useCallback(async (fileName) => {
        // Check cache first
        if (cachedLanguageData[fileName]) {
            return cachedLanguageData[fileName];
        }

        // Check if already loading
        if (loadingPromises[fileName]) {
            return loadingPromises[fileName];
        }

        // Create loading promise
        loadingPromises[fileName] = (async () => {
            try {
                const response = await fetch(`/src/assets/languages/${fileName}.json?v=${Date.now()}`);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                cachedLanguageData[fileName] = data;
                return data;
            } catch (err) {
                console.error(`Error loading ${fileName}.json:`, err);
                throw err;
            } finally {
                delete loadingPromises[fileName];
            }
        })();

        return loadingPromises[fileName];
    }, []);

    // Translation function
    const t = useCallback((key, params = {}) => {
        if (!languageData) {
            console.warn('Language data not loaded yet');
            return key;
        }

        // Get the translation for the key in the current language
        const keyData = languageData[key];
        if (!keyData) {
            console.warn(`Translation key '${key}' not found`);
            return key;
        }

        // Get the translation for the current language
        let translation = keyData[currentLanguage];

        if (translation === undefined || translation === null || translation === '') {
            // Fallback to English if translation is missing or empty
            const fallbackTranslation = keyData['en'];
            if (fallbackTranslation) {
                console.warn(`Translation for '${key}' in '${currentLanguage}' not found, falling back to English`);
                translation = fallbackTranslation;
            } else {
                console.warn(`No translation found for key '${key}' in any language`);
                return key;
            }
        }

        // Replace parameters in the translation string
        if (params && Object.keys(params).length > 0) {
            Object.keys(params).forEach(paramKey => {
                translation = translation.replace(new RegExp(`{{${paramKey}}}`, 'g'), params[paramKey]);
            });
        }

        return translation;
    }, [languageData]);

    // Function to change language
    const changeLanguage = useCallback((newLanguage) => {
        setLoading(true);
        // Check if the language exists in the data
        const firstKey = Object.keys(languageData || {})[0];
        if (firstKey && languageData[firstKey] && languageData[firstKey][newLanguage] !== undefined) {
            setLang(newLanguage);
        } else {
            console.warn(`Language '${newLanguage}' not available`);
        }
        setLoading(false);
    }, [languageData]);

    // Get available languages
    const getAvailableLanguages = useCallback(() => {
        if (!languageData) return [];
        const firstKey = Object.keys(languageData)[0];
        if (!firstKey) return [];
        return Object.keys(languageData[firstKey]);
    }, [languageData]);

    // Load additional page files dynamically
    const loadPage = useCallback(async (pageName) => {
        try {
            const data = await loadLanguageFile(pageName);
            if (data && isMounted.current) {
                setLanguageData(prevData => {
                    const newData = { ...prevData };
                    // Merge new data
                    Object.keys(data).forEach(key => {
                        if (!newData[key]) {
                            newData[key] = {};
                        }
                        Object.keys(data[key]).forEach(langCode => {
                            newData[key][langCode] = data[key][langCode];
                        });
                    });
                    return newData;
                });
            }
        } catch (err) {
            console.error(`Failed to load page: ${pageName}`, err);
        }
    }, [loadLanguageFile]);

    return {
        t,
        changeLanguage,
        currentLanguage: lang,
        loading,
        error,
        languageData,
        getAvailableLanguages,
        loadPage // Function to load additional pages dynamically
    };
}