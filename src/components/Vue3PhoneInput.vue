<template>
    <div
        ref="wrapperEl"
        class="v3pi"
        :class="[styleClasses, { 'v3pi--invalid': invalid, 'v3pi--disabled': disabled }]">
        <button
            ref="toggleEl"
            type="button"
            class="v3pi__toggle"
            :disabled="disabled"
            :aria-label="`${countryLabel}: ${activeCountry?.name}, +${activeCountry?.dialCode}`"
            aria-haspopup="listbox"
            :aria-expanded="open"
            :aria-controls="dropdownId"
            @pointerdown="onTogglePointerDown"
            @click="onToggleClick"
            @keydown="onToggleKeydown">
            <img
                class="v3pi__flag"
                :src="`https://flagcdn.com/w40/${activeCountry?.iso2.toLowerCase()}.png`"
                :alt="activeCountry?.name"
                width="20"
                height="15" />
            <svg
                class="v3pi__caret"
                :class="{ 'v3pi__caret--open': open }"
                width="10"
                height="6"
                viewBox="0 0 10 6"
                aria-hidden="true">
                <path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" />
            </svg>
            <span class="v3pi__dial" aria-hidden="true">+{{ activeCountry?.dialCode }}</span>
        </button>
        <span class="v3pi__divider" aria-hidden="true"></span>
        <div
            v-show="open"
            :id="dropdownId"
            ref="listEl"
            class="v3pi__dropdown"
            :class="`v3pi__dropdown--${dropdownDirection}`">
            <input
                ref="searchEl"
                v-model="search"
                type="text"
                role="combobox"
                class="v3pi__search"
                :aria-label="searchPlaceholder"
                :aria-controls="listboxId"
                :aria-activedescendant="activeDescendantId"
                :aria-expanded="open"
                aria-autocomplete="list"
                :placeholder="searchPlaceholder"
                autocomplete="off"
                @input="onSearchInput"
                @keydown="onSearchKeydown"
                @blur="onSearchBlur" />
            <div
                :id="listboxId"
                class="v3pi__list"
                role="listbox"
                :aria-label="countryLabel">
                <template v-for="(country, i) in filteredCountries" :key="country.iso2 + (country._preferred ? '-p' : '')">
                    <div
                        :id="`${uid}-country-${country.iso2}${country._preferred ? '-p' : ''}`"
                        :ref="(el) => setItemRef(el as HTMLElement | null, i)"
                        role="option"
                        class="v3pi__item"
                        :class="{ 'v3pi__item--highlighted': i === focusIdx, 'v3pi__item--selected': country.iso2 === selectedCountry }"
                        :aria-selected="country.iso2 === selectedCountry"
                        @mousedown.prevent
                        @click="selectCountry(country)"
                        @mouseenter="focusIdx = i">
                        <img
                            class="v3pi__item-flag"
                            :src="`https://flagcdn.com/w40/${country.iso2.toLowerCase()}.png`"
                            alt=""
                            width="20"
                            height="15" />
                        <span class="v3pi__item-name">
                            {{ country.name }}<template v-if="showNativeNames && country._nativeName"> ({{ country._nativeName }})</template>
                        </span>
                        <span class="v3pi__item-dial">+{{ country.dialCode }}</span>
                    </div>
                    <div
                        v-if="country._lastPreferred"
                        class="v3pi__separator"
                        role="separator"></div>
                </template>
            </div>
            <div aria-live="polite" class="v3pi__sr-only">
                {{ searchResultsText }}
            </div>
        </div>
        <input
            :id="inputId"
            ref="inputEl"
            :value="displayValue"
            type="tel"
            :name="name"
            :required="required"
            :disabled="disabled"
            :placeholder="placeholder"
            :autocomplete="autocomplete"
            :aria-label="inputLabel"
            :aria-invalid="invalid || undefined"
            :aria-describedby="computedDescribedby"
            class="v3pi__input"
            @input="onInput"
            @focus="onFocus"
            @blur="onBlur" />
        <span :id="countryHintId" class="v3pi__sr-only">
            {{ activeCountry?.name }} +{{ activeCountry?.dialCode }}
        </span>
    </div>
</template>

<style>
.v3pi {
    --v3pi-border-color: #ced4da;
    --v3pi-border-radius: 0.375rem;
    --v3pi-bg: #ffffff;
    --v3pi-font-family: inherit;
    --v3pi-font-size: 1rem;
    --v3pi-padding-y: 0.375rem;
    --v3pi-padding-x: 0.75rem;
    --v3pi-focus-color: #0d6efd;
    --v3pi-focus-width: 0.25rem;
    --v3pi-error-color: #dc3545;
    --v3pi-hover-shadow: 0 0 0 1px rgba(0, 0, 0, 0.1);
    --v3pi-dropdown-shadow: 0 0.125rem 0.5rem rgba(0, 0, 0, 0.15);
    --v3pi-item-hover-bg: #f8f9fa;
    --v3pi-item-selected-bg: #e9ecef;
    --v3pi-divider-color: #dee2e6;
    --v3pi-disabled-bg: #e9ecef;
    --v3pi-disabled-opacity: 0.65;

    display: flex;
    align-items: center;
    position: relative;
    border: 1px solid var(--v3pi-border-color);
    border-radius: var(--v3pi-border-radius);
    background: var(--v3pi-bg);
    font-family: var(--v3pi-font-family);
    font-size: var(--v3pi-font-size);
    transition:
        border-color 0.15s ease-in-out,
        box-shadow 0.15s ease-in-out;
}
.v3pi:hover:not(.v3pi--disabled) {
    box-shadow: var(--v3pi-hover-shadow);
}
.v3pi:focus-within:not(.v3pi--disabled) {
    outline: var(--v3pi-focus-width) solid var(--v3pi-focus-color);
    outline-offset: 0.125rem;
    box-shadow: none;
}
.v3pi--invalid {
    border-color: var(--v3pi-error-color);
    border-width: 2px;
}
.v3pi--invalid:focus-within {
    outline-color: var(--v3pi-focus-color);
}
.v3pi--disabled {
    background: var(--v3pi-disabled-bg);
    opacity: var(--v3pi-disabled-opacity);
    cursor: not-allowed;
}

/* Toggle */
.v3pi__toggle {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    border: none;
    background: transparent;
    padding: var(--v3pi-padding-y) 0.375rem var(--v3pi-padding-y) var(--v3pi-padding-x);
    cursor: pointer;
    flex-shrink: 0;
    font-family: inherit;
    font-size: inherit;
}
.v3pi__toggle:disabled {
    cursor: not-allowed;
}
.v3pi__toggle:focus-visible {
    outline: var(--v3pi-focus-width) solid var(--v3pi-focus-color);
    outline-offset: -2px;
    border-radius: calc(var(--v3pi-border-radius) - 1px) 0 0 calc(var(--v3pi-border-radius) - 1px);
}
.v3pi__flag {
    display: block;
}
.v3pi__caret {
    color: #6c757d;
    transition: transform 0.2s;
}
.v3pi__caret--open {
    transform: rotate(180deg);
}
.v3pi__dial {
    white-space: nowrap;
}
.v3pi__divider {
    width: 1px;
    align-self: stretch;
    margin: 0.375rem 0;
    background: var(--v3pi-divider-color);
    flex-shrink: 0;
}

/* Dropdown */
.v3pi__dropdown {
    position: absolute;
    left: -1px;
    right: -1px;
    z-index: 100;
    background: var(--v3pi-bg);
    border: 1px solid var(--v3pi-border-color);
    box-shadow: var(--v3pi-dropdown-shadow);
    display: flex;
    flex-direction: column;
}
.v3pi__dropdown--below {
    top: calc(100% + 2px);
    border-radius: 0 0 var(--v3pi-border-radius) var(--v3pi-border-radius);
}
.v3pi__dropdown--above {
    bottom: calc(100% + 2px);
    border-radius: var(--v3pi-border-radius) var(--v3pi-border-radius) 0 0;
}
.v3pi__search {
    border: none;
    border-bottom: 1px solid var(--v3pi-divider-color);
    padding: 0.5rem var(--v3pi-padding-x);
    font-size: 0.875em;
    font-family: inherit;
    outline: none;
    width: 100%;
    flex-shrink: 0;
}
.v3pi__search:focus {
    border-bottom-color: var(--v3pi-focus-color);
    box-shadow: inset 0 -2px 0 var(--v3pi-focus-color);
}
.v3pi__list {
    max-height: 14rem;
    overflow-y: auto;
}
.v3pi__item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.375rem 0.75rem;
    cursor: pointer;
    font-size: 0.875em;
    line-height: 1.6;
}
.v3pi__item:hover,
.v3pi__item--highlighted {
    background: var(--v3pi-item-hover-bg);
}
.v3pi__item:focus {
    background: var(--v3pi-item-hover-bg);
    outline: none;
}
.v3pi__item--selected {
    background: var(--v3pi-item-selected-bg);
}
.v3pi__item:focus-visible {
    outline: var(--v3pi-focus-width) solid var(--v3pi-focus-color);
    outline-offset: -3px;
}
.v3pi__item-flag {
    flex-shrink: 0;
}
.v3pi__item-name {
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.v3pi__item-dial {
    flex-shrink: 0;
    font-weight: 600;
    opacity: 0.7;
}
.v3pi__separator {
    height: 0;
    border-bottom: 1px solid var(--v3pi-divider-color);
    margin: 0.25rem 0;
}

/* Input */
.v3pi__input,
.v3pi .form-control.v3pi__input {
    flex: 1;
    border: none;
    border-radius: 0;
    background: transparent;
    padding: var(--v3pi-padding-y) var(--v3pi-padding-x) var(--v3pi-padding-y) 0.375rem;
    font-size: inherit;
    font-family: inherit;
    min-width: 0;
    box-shadow: none;
    color: inherit;
    line-height: inherit;
}
.v3pi__input:focus,
.v3pi .form-control.v3pi__input:focus {
    outline: none;
    border: none;
    box-shadow: none;
}
.v3pi__input:disabled {
    cursor: not-allowed;
    background: transparent;
}

/* Search */
.v3pi .form-control.v3pi__search {
    border: none;
    border-bottom: 1px solid var(--v3pi-divider-color);
    border-radius: 0;
    box-shadow: none;
}
.v3pi .form-control.v3pi__search:focus {
    border-bottom-color: var(--v3pi-focus-color);
    box-shadow: inset 0 -2px 0 var(--v3pi-focus-color);
}

/* Screen reader only */
.v3pi__sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
    padding: 0;
    margin: -1px;
}
</style>

<script setup lang="ts">
import { ref, computed, watch, useTemplateRef, onMounted, onBeforeUnmount, nextTick } from 'vue';

import { allCountries } from '../countries';
import { formatNational, getCountryMeta, getNativeName, isValidNationalNumber } from '../formatters';
import type { Country } from '../types';

interface DisplayCountry extends Country {
    _preferred?: boolean;
    _lastPreferred?: boolean;
    _nativeName?: string;
}

defineOptions({ name: 'Vue3PhoneInput', inheritAttrs: false });

const props = withDefaults(
    defineProps<{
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
    }>(),
    {
        modelValue: '',
        defaultCountry: 'us',
        preferredCountries: () => [],
        onlyCountries: () => [],
        ignoredCountries: () => [],
        disabled: false,
        inputId: undefined,
        name: 'phone',
        required: false,
        placeholder: undefined,
        autocomplete: 'tel',
        invalid: false,
        ariaDescribedby: undefined,
        inputLabel: 'Phone number',
        countryLabel: 'Select country code',
        searchPlaceholder: 'Search country...',
        searchResultsLabel: undefined,
        formatDisplay: undefined,
        useNationalFormat: true,
        stripLeadingZero: true,
        showNativeNames: false,
        maxLength: undefined,
        styleClasses: undefined
    }
);

const emit = defineEmits<{
    (e: 'update:modelValue', value: string): void;
    (e: 'update:valid', valid: boolean): void;
    (e: 'country-changed', country: Country): void;
    (e: 'open'): void;
    (e: 'close'): void;
    (e: 'focus', event: FocusEvent): void;
    (e: 'blur', event: FocusEvent): void;
}>();

const wrapperEl = useTemplateRef<HTMLElement>('wrapperEl');
const toggleEl = useTemplateRef<HTMLElement>('toggleEl');
const listEl = useTemplateRef<HTMLElement>('listEl');
const inputEl = useTemplateRef<HTMLInputElement>('inputEl');
const searchEl = useTemplateRef<HTMLInputElement>('searchEl');
const itemEls: HTMLElement[] = [];

const selectedCountry = ref(props.defaultCountry.toLowerCase());
const rawDigits = ref('');
const open = ref(false);
const focusIdx = ref(0);
const search = ref('');
const skipNextExternalSync = ref(false);
const dropdownDirection = ref<'below' | 'above'>('below');

let uidCounter = 0;
const uid = `v3pi-${++uidCounter}-${Math.random().toString(36).slice(2, 7)}`;
const dropdownId = `${uid}-dropdown`;
const listboxId = `${uid}-listbox`;

const displayValue = computed((): string => {
    if (!rawDigits.value) {
        return '';
    }
    const iso2 = activeCountry.value?.iso2 ?? props.defaultCountry.toLowerCase();
    if (props.formatDisplay) {
        return props.formatDisplay(rawDigits.value, iso2);
    }
    if (props.useNationalFormat) {
        return formatNational(iso2, rawDigits.value);
    }
    return rawDigits.value;
});

const availableCountries = computed((): Country[] => {
    let list = allCountries;

    if (props.onlyCountries.length) {
        const only = props.onlyCountries.map((c) => c.toLowerCase());
        list = list.filter((c) => only.includes(c.iso2));
    }

    if (props.ignoredCountries.length) {
        const ignored = props.ignoredCountries.map((c) => c.toLowerCase());
        list = list.filter((c) => !ignored.includes(c.iso2));
    }

    return list;
});

const decorate = (c: Country): DisplayCountry => {
    if (!props.showNativeNames) {
        return c;
    }
    const native = getNativeName(c.iso2);
    return native && native !== c.name ? { ...c, _nativeName: native } : c;
};

const sortedCountries = computed((): DisplayCountry[] => {
    const prefCodes = props.preferredCountries.map((c) => c.toLowerCase());
    const preferred: DisplayCountry[] = prefCodes
        .map((code) => availableCountries.value.find((c) => c.iso2 === code))
        .filter((c): c is Country => !!c)
        .map((c, i, arr) => ({
            ...decorate(c),
            _preferred: true,
            _lastPreferred: i === arr.length - 1
        }));

    const rest = [...availableCountries.value]
        .filter((c) => !prefCodes.includes(c.iso2))
        .sort((a, b) => a.name.localeCompare(b.name, 'en'))
        .map(decorate);

    return [...preferred, ...rest];
});

const activeCountry = computed((): Country | undefined => {
    return availableCountries.value.find((c) => c.iso2 === selectedCountry.value)
        ?? availableCountries.value[0];
});

const filteredCountries = computed((): DisplayCountry[] => {
    const q = search.value.trim().toLowerCase();
    if (!q) {
        return sortedCountries.value;
    }

    return sortedCountries.value.filter(
        (c) =>
            c.name.toLowerCase().includes(q) ||
            (c._nativeName?.toLowerCase().includes(q) ?? false) ||
            c.dialCode.includes(q) ||
            c.iso2.toLowerCase().includes(q)
    );
});

const effectiveMaxLength = computed((): number => {
    if (typeof props.maxLength === 'number') {
        return props.maxLength;
    }
    const iso2 = activeCountry.value?.iso2;
    return iso2 ? getCountryMeta(iso2).maxLength : 15;
});

const isValid = computed((): boolean => {
    const iso2 = activeCountry.value?.iso2;
    if (!rawDigits.value) {
        return !props.required;
    }
    if (!iso2) {
        return rawDigits.value.length >= 4;
    }
    return isValidNationalNumber(iso2, rawDigits.value);
});

const fullNumber = computed((): string => {
    if (!rawDigits.value) {
        return '';
    }
    return `+${activeCountry.value?.dialCode ?? ''}${rawDigits.value}`;
});

const countryHintId = computed((): string => {
    return props.inputId ? `${props.inputId}-country-hint` : `${uid}-country-hint`;
});

const computedDescribedby = computed((): string => {
    const ids = [countryHintId.value];
    if (props.ariaDescribedby) {
        ids.push(props.ariaDescribedby);
    }
    return ids.join(' ');
});

const activeDescendantId = computed((): string | undefined => {
    const country = filteredCountries.value[focusIdx.value];
    if (!country) {
        return undefined;
    }
    return `${uid}-country-${country.iso2}${country._preferred ? '-p' : ''}`;
});

const defaultSearchResultsLabel = (count: number): string => {
    return `Found ${count} ${count === 1 ? 'country' : 'countries'}`;
};

const searchResultsText = computed((): string => {
    const fn = props.searchResultsLabel ?? defaultSearchResultsLabel;
    return fn(filteredCountries.value.length);
});

const setDropdownDirection = (): void => {
    if (!wrapperEl.value) {
        return;
    }
    const spaceBelow = window.innerHeight - wrapperEl.value.getBoundingClientRect().bottom;
    dropdownDirection.value = spaceBelow > 200 ? 'below' : 'above';
};

const closeDropdown = (): void => {
    open.value = false;
    emit('close');
};

let activatedByPointer = false;

const onTogglePointerDown = (e: PointerEvent): void => {
    activatedByPointer = e.pressure > 0;
};

const onToggleClick = (): void => {
    toggle(!activatedByPointer);
    activatedByPointer = false;
};

const setItemRef = (el: HTMLElement | null, i: number): void => {
    if (i === 0) {
        itemEls.length = 0;
    }
    if (el) {
        itemEls[i] = el;
    }
};

const scrollActiveIntoView = (): void => {
    const item = itemEls[focusIdx.value];
    const list = listEl.value?.querySelector('.v3pi__list') as HTMLElement | null;
    if (!item || !list) {
        return;
    }
    const itemTop = item.offsetTop;
    const itemBottom = itemTop + item.offsetHeight;
    if (itemTop < list.scrollTop) {
        list.scrollTop = itemTop;
    } else if (itemBottom > list.scrollTop + list.clientHeight) {
        list.scrollTop = itemBottom - list.clientHeight;
    }
};

const toggle = (focusSearch = true): void => {
    if (props.disabled) {
        return;
    }
    if (open.value) {
        closeDropdown();
        return;
    }
    open.value = true;
    setDropdownDirection();
    search.value = '';
    const idx = filteredCountries.value.findIndex((c) => c.iso2 === selectedCountry.value);
    focusIdx.value = idx >= 0 ? idx : 0;
    emit('open');
    nextTick(() => {
        if (focusSearch) {
            searchEl.value?.focus();
        }
        scrollActiveIntoView();
    });
};

const onSearchInput = (): void => {
    focusIdx.value = 0;
};

const onSearchKeydown = (e: KeyboardEvent): void => {
    const len = filteredCountries.value.length;

    if (e.key === 'ArrowDown' && len) {
        e.preventDefault();
        focusIdx.value = (focusIdx.value + 1) % len;
        scrollActiveIntoView();
    } else if (e.key === 'ArrowUp' && len) {
        e.preventDefault();
        focusIdx.value = (focusIdx.value - 1 + len) % len;
        scrollActiveIntoView();
    } else if (e.key === 'Home' && len) {
        e.preventDefault();
        focusIdx.value = 0;
        scrollActiveIntoView();
    } else if (e.key === 'End' && len) {
        e.preventDefault();
        focusIdx.value = len - 1;
        scrollActiveIntoView();
    } else if (e.key === 'Escape') {
        e.preventDefault();
        closeDropdown();
        toggleEl.value?.focus();
    } else if (e.key === 'Enter' && len) {
        e.preventDefault();
        const item = filteredCountries.value[focusIdx.value];
        if (item) {
            selectCountry(item);
        }
    }
};

const onSearchBlur = (e: FocusEvent): void => {
    const related = e.relatedTarget as Node | null;
    if (related && wrapperEl.value?.contains(related)) {
        return;
    }
    closeDropdown();
};

const selectCountry = (country: Country): void => {
    selectedCountry.value = country.iso2;
    closeDropdown();
    emit('update:modelValue', fullNumber.value);
    emit('country-changed', country);
    nextTick(() => inputEl.value?.focus());
};

const onToggleKeydown = (e: KeyboardEvent): void => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!open.value) {
            toggle(true);
        }
    }
};

const onClickOutside = (e: MouseEvent): void => {
    if (open.value && wrapperEl.value && !wrapperEl.value.contains(e.target as Node)) {
        closeDropdown();
    }
};

const digitsBeforeCursor = (text: string, pos: number): number => {
    let count = 0;
    for (let i = 0; i < pos && i < text.length; i++) {
        if (/\d/.test(text[i] ?? '')) {
            count++;
        }
    }
    return count;
};

const cursorPosFromDigitCount = (text: string, digitCount: number): number => {
    let count = 0;
    for (let i = 0; i < text.length; i++) {
        if (/\d/.test(text[i] ?? '')) {
            count++;
        }
        if (count === digitCount) {
            return i + 1;
        }
    }
    return text.length;
};

const onInput = (e: Event): void => {
    const el = e.target as HTMLInputElement;
    const cursorBefore = el.selectionStart ?? el.value.length;
    const digitsBefore = digitsBeforeCursor(el.value, cursorBefore);

    let newDigits = el.value.replace(/\D/g, '');
    if (props.stripLeadingZero && newDigits.startsWith('0')) {
        newDigits = newDigits.slice(1);
    }
    const cap = effectiveMaxLength.value;
    if (cap && newDigits.length > cap) {
        newDigits = newDigits.slice(0, cap);
    }
    rawDigits.value = newDigits;
    emit('update:modelValue', fullNumber.value);

    nextTick(() => {
        const formatted = displayValue.value;
        el.value = formatted;
        const newPos = cursorPosFromDigitCount(formatted, digitsBefore);
        el.setSelectionRange(newPos, newPos);
    });
};

const onFocus = (e: FocusEvent): void => {
    emit('focus', e);
};

const onBlur = (e: FocusEvent): void => {
    emit('blur', e);
};

const focus = (): void => {
    inputEl.value?.focus();
};

const blur = (): void => {
    inputEl.value?.blur();
};

const validate = (): boolean => {
    return isValid.value;
};

const parseIncoming = (value: string): void => {
    if (!value) {
        rawDigits.value = '';
        return;
    }

    const cleaned = value.replace(/[\s-]+/g, '');
    if (!cleaned.startsWith('+')) {
        rawDigits.value = cleaned.replace(/\D/g, '');
        return;
    }

    const sorted = [...availableCountries.value].sort((a, b) => {
        if (b.dialCode.length !== a.dialCode.length) {
            return b.dialCode.length - a.dialCode.length;
        }
        return a.priority - b.priority;
    });

    for (const country of sorted) {
        const prefix = `+${country.dialCode}`;
        if (cleaned.startsWith(prefix)) {
            selectedCountry.value = country.iso2;
            rawDigits.value = cleaned.slice(prefix.length).replace(/\D/g, '');
            return;
        }
    }

    rawDigits.value = cleaned.replace(/^\+/, '').replace(/\D/g, '');
};

defineExpose({ focus, blur, validate, isValid });

watch(isValid, (v) => emit('update:valid', v), { immediate: true });

watch(fullNumber, () => {
    skipNextExternalSync.value = true;
});

watch(
    () => props.modelValue,
    (val) => {
        if (skipNextExternalSync.value) {
            skipNextExternalSync.value = false;
            return;
        }
        parseIncoming(val);
    }
);

onMounted(() => {
    document.addEventListener('click', onClickOutside);
    parseIncoming(props.modelValue);
});

onBeforeUnmount(() => {
    document.removeEventListener('click', onClickOutside);
});
</script>
