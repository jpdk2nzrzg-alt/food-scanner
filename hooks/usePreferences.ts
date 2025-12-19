import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Preferences {
    glutenFree: boolean;
    vegan: boolean;
    nutAllergy: boolean;
    dairyFree: boolean;
}

const STORAGE_KEY = '@user_preferences';

const DEFAULT_PREFERENCES: Preferences = {
    glutenFree: false,
    vegan: false,
    nutAllergy: false,
    dairyFree: false,
};

export function usePreferences() {
    const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadPreferences();
    }, []);

    const loadPreferences = async () => {
        try {
            const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
            if (jsonValue != null) {
                setPreferences(JSON.parse(jsonValue));
            }
        } catch (e) {
            console.error('Error loading preferences:', e);
        } finally {
            setLoading(false);
        }
    };

    const updatePreference = async (key: keyof Preferences, value: boolean) => {
        const newPrefs = { ...preferences, [key]: value };
        setPreferences(newPrefs);
        try {
            const jsonValue = JSON.stringify(newPrefs);
            await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
        } catch (e) {
            console.error('Error saving preference:', e);
        }
    };

    return { preferences, updatePreference, loading };
}
