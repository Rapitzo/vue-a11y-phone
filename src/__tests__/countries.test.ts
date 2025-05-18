import { describe, it, expect } from 'vitest';
import { allCountries } from '../countries';

describe('allCountries', () => {
    it('exports a non-empty list', () => {
        expect(allCountries.length).toBeGreaterThan(200);
    });

    it('uses lowercase iso2 codes', () => {
        for (const c of allCountries) {
            expect(c.iso2).toBe(c.iso2.toLowerCase());
            expect(c.iso2).toMatch(/^[a-z]{2}$/);
        }
    });

    it('contains expected major countries', () => {
        const codes = new Set(allCountries.map((c) => c.iso2));
        expect(codes.has('us')).toBe(true);
        expect(codes.has('gb')).toBe(true);
        expect(codes.has('se')).toBe(true);
        expect(codes.has('de')).toBe(true);
        expect(codes.has('jp')).toBe(true);
        expect(codes.has('br')).toBe(true);
    });

    it('every country has the required shape', () => {
        for (const c of allCountries) {
            expect(typeof c.name).toBe('string');
            expect(c.name.length).toBeGreaterThan(0);
            expect(typeof c.dialCode).toBe('string');
            expect(c.dialCode).toMatch(/^\d+$/);
            expect(typeof c.priority).toBe('number');
        }
    });

    it('iso2 codes are unique across non-shared dial codes', () => {
        const seen = new Set<string>();
        for (const c of allCountries) {
            expect(seen.has(c.iso2)).toBe(false);
            seen.add(c.iso2);
        }
    });
});
