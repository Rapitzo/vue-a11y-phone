export interface CountryMeta {
    /** Minimum digits in a valid national number (without dial code). */
    minLength: number;
    /** Maximum digits in a valid national number (without dial code). */
    maxLength: number;
    /** Digit-group sizes used for display formatting (e.g. `[3, 3, 4]` → `"070 123 4567"`). */
    groups: number[];
}

const DEFAULT_MIN_LENGTH = 4;
const DEFAULT_MAX_LENGTH = 15;
const DEFAULT_GROUPS = [3, 3, 3, 3];

const META: Record<string, CountryMeta> = {
    // Nordics
    se: { minLength: 7, maxLength: 9, groups: [2, 3, 2, 2] },
    no: { minLength: 8, maxLength: 8, groups: [2, 2, 2, 2] },
    dk: { minLength: 8, maxLength: 8, groups: [2, 2, 2, 2] },
    fi: { minLength: 5, maxLength: 10, groups: [3, 3, 4] },
    is: { minLength: 7, maxLength: 7, groups: [3, 4] },

    // Western Europe
    de: { minLength: 6, maxLength: 11, groups: [3, 4, 4] },
    gb: { minLength: 7, maxLength: 10, groups: [4, 3, 3] },
    fr: { minLength: 9, maxLength: 9, groups: [1, 2, 2, 2, 2] },
    nl: { minLength: 9, maxLength: 9, groups: [2, 3, 2, 2] },
    be: { minLength: 8, maxLength: 9, groups: [3, 2, 2, 2] },
    ch: { minLength: 9, maxLength: 9, groups: [2, 3, 2, 2] },
    at: { minLength: 7, maxLength: 10, groups: [3, 3, 4] },
    ie: { minLength: 7, maxLength: 9, groups: [2, 3, 4] },
    lu: { minLength: 6, maxLength: 9, groups: [3, 3, 3] },

    // Southern Europe
    es: { minLength: 9, maxLength: 9, groups: [3, 3, 3] },
    it: { minLength: 6, maxLength: 10, groups: [3, 3, 4] },
    pt: { minLength: 9, maxLength: 9, groups: [3, 3, 3] },
    gr: { minLength: 10, maxLength: 10, groups: [3, 3, 4] },

    // Eastern Europe
    pl: { minLength: 9, maxLength: 9, groups: [3, 3, 3] },
    cz: { minLength: 9, maxLength: 9, groups: [3, 3, 3] },
    ro: { minLength: 9, maxLength: 9, groups: [3, 3, 3] },
    hu: { minLength: 8, maxLength: 9, groups: [2, 3, 4] },
    hr: { minLength: 8, maxLength: 9, groups: [2, 3, 4] },
    rs: { minLength: 8, maxLength: 9, groups: [2, 3, 4] },
    ba: { minLength: 8, maxLength: 8, groups: [2, 3, 3] },
    bg: { minLength: 8, maxLength: 9, groups: [3, 3, 3] },
    sk: { minLength: 9, maxLength: 9, groups: [3, 3, 3] },
    si: { minLength: 8, maxLength: 8, groups: [2, 3, 3] },

    // Baltics
    ee: { minLength: 7, maxLength: 8, groups: [3, 2, 3] },
    lv: { minLength: 8, maxLength: 8, groups: [2, 3, 3] },
    lt: { minLength: 8, maxLength: 8, groups: [3, 2, 3] },

    // Russia & CIS
    ru: { minLength: 10, maxLength: 10, groups: [3, 3, 2, 2] },
    ua: { minLength: 9, maxLength: 9, groups: [2, 3, 2, 2] },
    by: { minLength: 10, maxLength: 10, groups: [2, 3, 2, 3] },

    // Turkey & Middle East
    tr: { minLength: 10, maxLength: 10, groups: [3, 3, 2, 2] },
    il: { minLength: 9, maxLength: 9, groups: [2, 3, 4] },
    sa: { minLength: 9, maxLength: 9, groups: [2, 3, 4] },
    ae: { minLength: 9, maxLength: 9, groups: [2, 3, 4] },

    // North America
    us: { minLength: 10, maxLength: 10, groups: [3, 3, 4] },
    ca: { minLength: 10, maxLength: 10, groups: [3, 3, 4] },

    // Asia
    in: { minLength: 10, maxLength: 10, groups: [5, 5] },
    cn: { minLength: 11, maxLength: 11, groups: [3, 4, 4] },
    jp: { minLength: 10, maxLength: 10, groups: [3, 3, 4] },
    kr: { minLength: 9, maxLength: 10, groups: [3, 3, 4] },
    th: { minLength: 8, maxLength: 9, groups: [2, 3, 4] },
    ph: { minLength: 10, maxLength: 10, groups: [3, 3, 4] },
    pk: { minLength: 10, maxLength: 10, groups: [3, 3, 4] },
    bd: { minLength: 10, maxLength: 10, groups: [4, 3, 3] },

    // Africa
    za: { minLength: 9, maxLength: 9, groups: [2, 3, 4] },
    ng: { minLength: 10, maxLength: 10, groups: [3, 3, 4] },
    eg: { minLength: 10, maxLength: 10, groups: [3, 3, 4] },
    ke: { minLength: 9, maxLength: 9, groups: [3, 3, 3] },
    et: { minLength: 9, maxLength: 9, groups: [2, 3, 4] },

    // Oceania
    au: { minLength: 9, maxLength: 9, groups: [3, 3, 3] },
    nz: { minLength: 8, maxLength: 9, groups: [3, 3, 3] },

    // South America
    br: { minLength: 10, maxLength: 11, groups: [2, 5, 4] },
    ar: { minLength: 10, maxLength: 10, groups: [3, 3, 4] },
    cl: { minLength: 9, maxLength: 9, groups: [3, 3, 3] },
    co: { minLength: 10, maxLength: 10, groups: [3, 3, 4] }
};

/** Returns formatting/validation metadata for a country, or generic defaults if unknown. */
export const getCountryMeta = (iso2: string): CountryMeta => {
    return META[iso2.toLowerCase()] ?? {
        minLength: DEFAULT_MIN_LENGTH,
        maxLength: DEFAULT_MAX_LENGTH,
        groups: DEFAULT_GROUPS
    };
};

const formatWithGroups = (digits: string, groups: number[]): string => {
    const parts: string[] = [];
    let pos = 0;

    for (const size of groups) {
        if (pos >= digits.length) {
            break;
        }
        parts.push(digits.slice(pos, pos + size));
        pos += size;
    }

    if (pos < digits.length) {
        parts.push(digits.slice(pos));
    }

    return parts.join(' ');
};

// Two-digit Swedish area codes (after +46, with the leading trunk 0 stripped).
const SE_TWO_DIGIT_AREAS = [
    '11', '13', '16', '18', '19',
    '21', '23', '26',
    '31', '33', '35', '36',
    '40', '42', '44', '46',
    '54',
    '60', '63',
    '90'
];

const getSwedishAreaCodeLength = (digits: string): number | null => {
    if (digits.startsWith('7')) {
        return null;
    }
    if (digits.startsWith('8')) {
        return 1;
    }
    const twoDigit = digits.slice(0, 2);
    if (SE_TWO_DIGIT_AREAS.includes(twoDigit)) {
        return 2;
    }
    return 3;
};

/**
 * Format a Swedish national phone number.
 * - Mobile (07x): `XX XXX XX XX`
 * - Landline: `AAA - XXX XX XX` with area-code-aware splitting.
 */
export const formatSwedishPhone = (digits: string): string => {
    const d = digits.replace(/\D/g, '');
    if (!d) {
        return '';
    }
    const areaLen = getSwedishAreaCodeLength(d);
    if (areaLen !== null) {
        const area = d.slice(0, areaLen);
        const subscriber = d.slice(areaLen);
        if (!subscriber) {
            return area;
        }
        return `${area} - ${formatWithGroups(subscriber, [3, 2, 2])}`;
    }
    return formatWithGroups(d, [2, 3, 2, 2]);
};

/** Format a national phone number for `iso2` using the country's grouping pattern. */
export const formatNational = (iso2: string, digits: string): string => {
    const d = digits.replace(/\D/g, '');
    if (!d) {
        return '';
    }
    const code = iso2.toLowerCase();
    if (code === 'se') {
        return formatSwedishPhone(d);
    }
    return formatWithGroups(d, getCountryMeta(code).groups);
};

/** Returns the localised native name for a country, or `''` if unavailable. */
export const getNativeName = (iso2: string): string => {
    const code = iso2.toLowerCase();
    try {
        const dn = new Intl.DisplayNames([code], { type: 'region' });
        return dn.of(code.toUpperCase()) ?? '';
    } catch {
        return '';
    }
};

/** Length-based validity check. Does not verify carrier or area-code prefixes. */
export const isValidNationalNumber = (iso2: string, digits: string): boolean => {
    const d = digits.replace(/\D/g, '');
    if (!d) {
        return false;
    }
    const meta = getCountryMeta(iso2);
    return d.length >= meta.minLength && d.length <= meta.maxLength;
};
