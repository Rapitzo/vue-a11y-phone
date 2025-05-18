import { describe, it, expect, beforeEach } from 'vitest';
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import Vue3PhoneInput from '../components/Vue3PhoneInput.vue';

const mountInput = (props: Record<string, unknown> = {}) =>
    mount(Vue3PhoneInput, {
        props: {
            modelValue: '',
            defaultCountry: 'se',
            ...props
        }
    });

describe('Vue3PhoneInput — rendering', () => {
    it('mounts without crashing', () => {
        const w = mountInput();
        expect(w.find('.v3pi').exists()).toBe(true);
        expect(w.find('input[type="tel"]').exists()).toBe(true);
        expect(w.find('button.v3pi__toggle').exists()).toBe(true);
    });

    it('renders the default country in the toggle button', () => {
        const w = mountInput({ defaultCountry: 'se' });
        expect(w.find('.v3pi__dial').text()).toBe('+46');
    });

    it('respects defaultCountry case-insensitively', () => {
        const w = mountInput({ defaultCountry: 'US' });
        expect(w.find('.v3pi__dial').text()).toBe('+1');
    });

    it('parses incoming international modelValue and selects matching country', async () => {
        const w = mountInput({ modelValue: '+447700123456' });
        await flushPromises();
        expect(w.find('.v3pi__dial').text()).toBe('+44');
    });

    it('prefers primary country for shared dial codes (+1 → US, not American Samoa)', async () => {
        const w = mountInput({ modelValue: '+15551234567' });
        await flushPromises();
        const toggle = w.find('button.v3pi__toggle');
        expect(toggle.attributes('aria-label')).toContain('United States');
    });
});

describe('Vue3PhoneInput — events', () => {
    let w: VueWrapper;

    beforeEach(() => {
        w = mountInput({ defaultCountry: 'se' });
    });

    it('emits update:modelValue with the full international format on input', async () => {
        const input = w.find('input[type="tel"]');
        await input.setValue('701234567');
        const events = w.emitted('update:modelValue');
        expect(events).toBeTruthy();
        expect(events!.at(-1)).toEqual(['+46701234567']);
    });

    it('strips a leading zero by default', async () => {
        const input = w.find('input[type="tel"]');
        await input.setValue('0701234567');
        const events = w.emitted('update:modelValue');
        expect(events!.at(-1)).toEqual(['+46701234567']);
    });

    it('keeps the leading zero when stripLeadingZero=false (capped at country max length)', async () => {
        w = mountInput({ defaultCountry: 'se', stripLeadingZero: false });
        const input = w.find('input[type="tel"]');
        await input.setValue('0701234567');
        const events = w.emitted('update:modelValue');
        expect(events!.at(-1)).toEqual(['+46070123456']);
    });

    it('emits update:valid as the digits cross the country threshold', async () => {
        const input = w.find('input[type="tel"]');
        await input.setValue('70');
        await input.setValue('7012345');
        const events = w.emitted('update:valid');
        expect(events).toBeTruthy();
        expect(events!.at(-1)).toEqual([true]);
    });

    it('emits country-changed when a country is selected via the dropdown', async () => {
        await w.find('button.v3pi__toggle').trigger('click');
        await flushPromises();
        const items = w.findAll('.v3pi__item');
        await items[0]!.trigger('click');
        const events = w.emitted('country-changed');
        expect(events).toBeTruthy();
        expect(events![0]![0]).toMatchObject({ iso2: expect.any(String), name: expect.any(String) });
    });

    it('opens and closes the dropdown', async () => {
        const toggle = w.find('button.v3pi__toggle');
        await toggle.trigger('click');
        expect(w.emitted('open')).toBeTruthy();
        await toggle.trigger('click');
        expect(w.emitted('close')).toBeTruthy();
    });
});

describe('Vue3PhoneInput — exposed API', () => {
    it('exposes validate() returning current validity', async () => {
        const w = mountInput({ defaultCountry: 'se', modelValue: '+46701234567' });
        await flushPromises();
        const vm = w.vm as unknown as { validate: () => boolean };
        expect(vm.validate()).toBe(true);
    });

    it('validate() returns false for too-short numbers', async () => {
        const w = mountInput({ defaultCountry: 'se', modelValue: '+46123' });
        await flushPromises();
        const vm = w.vm as unknown as { validate: () => boolean };
        expect(vm.validate()).toBe(false);
    });

    it('validate() returns true for empty input when not required', async () => {
        const w = mountInput({ defaultCountry: 'se', modelValue: '' });
        await flushPromises();
        const vm = w.vm as unknown as { validate: () => boolean };
        expect(vm.validate()).toBe(true);
    });

    it('validate() returns false for empty input when required', async () => {
        const w = mountInput({ defaultCountry: 'se', modelValue: '', required: true });
        await flushPromises();
        const vm = w.vm as unknown as { validate: () => boolean };
        expect(vm.validate()).toBe(false);
    });
});

describe('Vue3PhoneInput — dropdown filtering', () => {
    it('honours preferredCountries by surfacing them at the top', async () => {
        const w = mountInput({ preferredCountries: ['se', 'no', 'dk'] });
        await w.find('button.v3pi__toggle').trigger('click');
        await flushPromises();
        const items = w.findAll('.v3pi__item');
        expect(items[0]!.text()).toContain('Sweden');
        expect(items[1]!.text()).toContain('Norway');
        expect(items[2]!.text()).toContain('Denmark');
    });

    it('honours onlyCountries', async () => {
        const w = mountInput({ onlyCountries: ['us', 'gb'] });
        await w.find('button.v3pi__toggle').trigger('click');
        await flushPromises();
        const items = w.findAll('.v3pi__item');
        expect(items.length).toBe(2);
    });

    it('honours ignoredCountries', async () => {
        const w = mountInput({ ignoredCountries: ['us'] });
        await w.find('button.v3pi__toggle').trigger('click');
        await flushPromises();
        const usItem = w.findAll('.v3pi__item').find((i) => i.text().includes('United States'));
        expect(usItem).toBeUndefined();
    });

    it('filters the list by typing in search', async () => {
        const w = mountInput();
        await w.find('button.v3pi__toggle').trigger('click');
        await flushPromises();
        const search = w.find('input.v3pi__search');
        await search.setValue('sweden');
        await flushPromises();
        const items = w.findAll('.v3pi__item');
        expect(items.length).toBeGreaterThanOrEqual(1);
        expect(items[0]!.text()).toContain('Sweden');
    });
});

describe('Vue3PhoneInput — accessibility', () => {
    it('listbox options have no tabindex (DOM focus stays on combobox)', async () => {
        const w = mountInput();
        await w.find('button.v3pi__toggle').trigger('click');
        await flushPromises();
        for (const item of w.findAll('.v3pi__item')) {
            expect(item.attributes('tabindex')).toBeUndefined();
        }
    });

    it('exposes aria-activedescendant pointing at a rendered option', async () => {
        const w = mountInput();
        await w.find('button.v3pi__toggle').trigger('click');
        await flushPromises();
        const search = w.find('input.v3pi__search');
        await search.trigger('keydown', { key: 'ArrowDown' });
        await flushPromises();
        const ad = search.attributes('aria-activedescendant');
        expect(ad).toBeTruthy();
        expect(ad!.length).toBeGreaterThan(0);
        const matched = w.findAll('.v3pi__item').find((i) => i.attributes('id') === ad);
        expect(matched).toBeTruthy();
    });

    it('Escape closes the dropdown', async () => {
        const w = mountInput();
        await w.find('button.v3pi__toggle').trigger('click');
        await flushPromises();
        await w.find('input.v3pi__search').trigger('keydown', { key: 'Escape' });
        await flushPromises();
        expect(w.emitted('close')).toBeTruthy();
    });
});
