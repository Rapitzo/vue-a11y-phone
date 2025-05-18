export interface Country {
    name: string;
    iso2: string;
    dialCode: string;
    priority: number;
    areaCodes: string[] | null;
}

export interface Vue3PhoneInputProps {
    /**
     * The phone number value (full international format with dial code).
     */
    modelValue?: string;
    /**
     * Default country ISO2 code (lowercase).
     * @default 'us'
     */
    defaultCountry?: string;
    /**
     * Countries shown at the top of the dropdown (lowercase ISO2 codes).
     * @default []
     */
    preferredCountries?: string[];
    /**
     * Only show these countries (lowercase ISO2 codes).
     * @default []
     */
    onlyCountries?: string[];
    /**
     * Hide these countries from the dropdown (lowercase ISO2 codes).
     * @default []
     */
    ignoredCountries?: string[];
    /**
     * Disable the input and dropdown.
     * @default false
     */
    disabled?: boolean;
    /**
     * Native input id attribute.
     */
    inputId?: string;
    /**
     * Native input name attribute.
     * @default 'phone'
     */
    name?: string;
    /**
     * Native input required attribute.
     * @default false
     */
    required?: boolean;
    /**
     * Native input placeholder.
     */
    placeholder?: string;
    /**
     * Native input autocomplete attribute.
     * @default 'tel'
     */
    autocomplete?: string;
    /**
     * Marks the input as invalid (for custom validation styling).
     * @default false
     */
    invalid?: boolean;
    /**
     * aria-describedby value for the input.
     */
    ariaDescribedby?: string;
    /**
     * Aria label for the phone number input.
     * @default 'Phone number'
     */
    inputLabel?: string;
    /**
     * Aria label for the country selector button.
     * @default 'Select country code'
     */
    countryLabel?: string;
    /**
     * Placeholder text for the country search input.
     * @default 'Search country...'
     */
    searchPlaceholder?: string;
    /**
     * Function to generate the search results announcement for screen readers.
     * Receives the count of matching countries.
     * @default (count) => `Found ${count} ${count === 1 ? 'country' : 'countries'}`
     */
    searchResultsLabel?: (count: number) => string;
    /**
     * Custom function to format the displayed phone number.
     * Receives raw digits (without country code) and the active ISO2 code.
     * Overrides built-in national formatting when provided.
     * The model value remains unformatted (full international format).
     */
    formatDisplay?: (digits: string, iso2: string) => string;
    /**
     * Apply built-in country-aware national formatting (e.g. "070 123 45 67" for SE)
     * when no custom `formatDisplay` is provided.
     * @default true
     */
    useNationalFormat?: boolean;
    /**
     * Strip a single leading "0" from typed input. Useful in countries where users
     * habitually prefix the trunk-zero (e.g. Sweden "070..." → "70...").
     * @default true
     */
    stripLeadingZero?: boolean;
    /**
     * Show the country's native name next to the English name in the dropdown
     * (e.g. "Sweden (Sverige)"). Resolved via `Intl.DisplayNames`.
     * @default false
     */
    showNativeNames?: boolean;
    /**
     * Maximum number of digits allowed in the national number.
     * If omitted, falls back to the per-country max (or 15).
     */
    maxLength?: number;
    /**
     * Custom CSS classes for the wrapper element.
     */
    styleClasses?: string | string[] | Record<string, boolean>;
}

export interface Vue3PhoneInputEmits {
    /**
     * Emitted when the phone number changes (full international format).
     */
    'update:modelValue': [value: string];
    /**
     * Emitted whenever validity changes (length within country min/max).
     */
    'update:valid': [valid: boolean];
    /**
     * Emitted when the selected country changes.
     */
    'country-changed': [country: Country];
    /**
     * Emitted when the dropdown opens.
     */
    open: [];
    /**
     * Emitted when the dropdown closes.
     */
    close: [];
    /**
     * Emitted when the input receives focus.
     */
    focus: [event: FocusEvent];
    /**
     * Emitted when the input loses focus.
     */
    blur: [event: FocusEvent];
}
