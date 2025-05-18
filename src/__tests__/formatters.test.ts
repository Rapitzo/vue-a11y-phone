import { describe, it, expect } from 'vitest';
import {
    formatNational,
    formatSwedishPhone,
    getCountryMeta,
    isValidNationalNumber
} from '../formatters';

describe('getCountryMeta', () => {
    it('returns metadata for known countries', () => {
        expect(getCountryMeta('se')).toEqual({ minLength: 7, maxLength: 9, groups: [2, 3, 2, 2] });
        expect(getCountryMeta('us')).toEqual({ minLength: 10, maxLength: 10, groups: [3, 3, 4] });
        expect(getCountryMeta('gb')).toEqual({ minLength: 7, maxLength: 10, groups: [4, 3, 3] });
    });

    it('is case-insensitive on iso2', () => {
        expect(getCountryMeta('SE')).toEqual(getCountryMeta('se'));
        expect(getCountryMeta('Se')).toEqual(getCountryMeta('se'));
    });

    it('returns sane defaults for unknown countries', () => {
        const meta = getCountryMeta('zz');
        expect(meta.minLength).toBe(4);
        expect(meta.maxLength).toBe(15);
        expect(meta.groups).toEqual([3, 3, 3, 3]);
    });
});

describe('formatSwedishPhone', () => {
    it('formats Swedish mobile numbers (07x)', () => {
        expect(formatSwedishPhone('701234567')).toBe('70 123 45 67');
    });

    it('formats Stockholm landline (08, 7-digit subscriber)', () => {
        expect(formatSwedishPhone('8123456')).toBe('8 - 123 45 6');
    });

    it('formats Stockholm landline with overflow on 8-digit subscriber', () => {
        expect(formatSwedishPhone('812345678')).toBe('8 - 123 45 67 8');
    });

    it('formats two-digit area code (e.g. 031 Gothenburg)', () => {
        expect(formatSwedishPhone('311234567')).toBe('31 - 123 45 67');
    });

    it('formats three-digit area code (e.g. 0500)', () => {
        expect(formatSwedishPhone('5001234')).toBe('500 - 123 4');
    });

    it('strips non-digits', () => {
        expect(formatSwedishPhone('70-123 45 67')).toBe('70 123 45 67');
    });

    it('returns empty string for empty input', () => {
        expect(formatSwedishPhone('')).toBe('');
        expect(formatSwedishPhone('abc')).toBe('');
    });

    it('handles partial input gracefully', () => {
        expect(formatSwedishPhone('70')).toBe('70');
        expect(formatSwedishPhone('7')).toBe('7');
    });
});

describe('formatNational', () => {
    it('uses Swedish formatter for SE', () => {
        expect(formatNational('se', '701234567')).toBe('70 123 45 67');
    });

    it('groups US numbers as 3-3-4', () => {
        expect(formatNational('us', '5551234567')).toBe('555 123 4567');
    });

    it('groups GB numbers as 4-3-3', () => {
        expect(formatNational('gb', '7700123456')).toBe('7700 123 456');
    });

    it('groups DE numbers as 3-4-4', () => {
        expect(formatNational('de', '15112345678')).toBe('151 1234 5678');
    });

    it('is case-insensitive on iso2', () => {
        expect(formatNational('SE', '701234567')).toBe('70 123 45 67');
    });

    it('falls back to 3-3-3-3 for unknown countries', () => {
        expect(formatNational('zz', '123456789')).toBe('123 456 789');
    });

    it('returns empty string for empty digits', () => {
        expect(formatNational('us', '')).toBe('');
    });

    it('strips non-digits before grouping', () => {
        expect(formatNational('us', '555-123-4567')).toBe('555 123 4567');
    });

    it('handles partial numbers without crashing', () => {
        expect(formatNational('us', '5')).toBe('5');
        expect(formatNational('us', '555')).toBe('555');
        expect(formatNational('us', '555123')).toBe('555 123');
    });
});

describe('isValidNationalNumber', () => {
    it('validates SE: 7-9 digits', () => {
        expect(isValidNationalNumber('se', '7012345')).toBe(true);
        expect(isValidNationalNumber('se', '701234567')).toBe(true);
        expect(isValidNationalNumber('se', '12345')).toBe(false);
        expect(isValidNationalNumber('se', '7012345678')).toBe(false);
    });

    it('validates US: exactly 10 digits', () => {
        expect(isValidNationalNumber('us', '5551234567')).toBe(true);
        expect(isValidNationalNumber('us', '555123456')).toBe(false);
        expect(isValidNationalNumber('us', '55512345678')).toBe(false);
    });

    it('rejects empty input', () => {
        expect(isValidNationalNumber('se', '')).toBe(false);
    });

    it('strips non-digits before checking', () => {
        expect(isValidNationalNumber('us', '555-123-4567')).toBe(true);
    });

    it('uses default range for unknown countries', () => {
        expect(isValidNationalNumber('zz', '1234')).toBe(true);
        expect(isValidNationalNumber('zz', '123')).toBe(false);
    });
});
