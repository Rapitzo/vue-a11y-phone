import type { App } from 'vue';

import Vue3PhoneInput from './components/Vue3PhoneInput.vue';

export { Vue3PhoneInput };
export { allCountries } from './countries';
export {
    formatSwedishPhone,
    formatNational,
    getCountryMeta,
    getNativeName,
    isValidNationalNumber
} from './formatters';
export type { CountryMeta } from './formatters';
export type { Country, Vue3PhoneInputProps, Vue3PhoneInputEmits } from './types';

export default {
    install(app: App) {
        app.component('vue3-phone-input', Vue3PhoneInput);
    }
};
