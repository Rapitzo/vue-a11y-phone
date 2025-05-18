import { DefineComponent } from 'vue';

export interface Country {
    name: string;
    iso2: string;
    dialCode: string;
    priority: number;
    areaCodes: string[] | null;
}

export interface CountryMeta {
    minLength: number;
    maxLength: number;
    groups: number[];
}

export interface Vue3PhoneInputProps {
    modelValue?: string;
    defaultCountry?: string;
    preferredCountries?: string[];
    onlyCountries?: string[];
    ignoredCountries?: string[];
    disabled?: boolean;
    inputId?: string;
    name?: string;
    required?: boolean;
    placeholder?: string;
    autocomplete?: string;
    invalid?: boolean;
    ariaDescribedby?: string;
    inputLabel?: string;
    countryLabel?: string;
    searchPlaceholder?: string;
    searchResultsLabel?: (count: number) => string;
    formatDisplay?: (digits: string, iso2: string) => string;
    useNationalFormat?: boolean;
    stripLeadingZero?: boolean;
    showNativeNames?: boolean;
    maxLength?: number;
    styleClasses?: string | string[] | Record<string, boolean>;
}

export interface Vue3PhoneInputEmits {
    'update:modelValue': [value: string];
    'update:valid': [valid: boolean];
    'country-changed': [country: Country];
    'open': [];
    'close': [];
    'focus': [event: FocusEvent];
    'blur': [event: FocusEvent];
}

declare const Vue3PhoneInput: DefineComponent<Vue3PhoneInputProps, {}, {}, {}, {}, {}, {}, Vue3PhoneInputEmits> & {
    install: (app: any) => void;
    focus: () => void;
    blur: () => void;
    validate: () => boolean;
};

export { Vue3PhoneInput };
export default Vue3PhoneInput;

export declare const allCountries: Country[];
export declare const formatSwedishPhone: (digits: string) => string;
export declare const formatNational: (iso2: string, digits: string) => string;
export declare const getCountryMeta: (iso2: string) => CountryMeta;
export declare const getNativeName: (iso2: string) => string;
export declare const isValidNationalNumber: (iso2: string, digits: string) => boolean;

declare module '@vue/runtime-core' {
    interface GlobalComponents {
        Vue3PhoneInput: typeof Vue3PhoneInput;
    }
}
