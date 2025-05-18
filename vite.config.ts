import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'node:path';

export default defineConfig({
    plugins: [vue()],
    build: {
        cssCodeSplit: true,
        sourcemap: true,
        target: 'es2019',
        lib: {
            entry: resolve(__dirname, 'src/index.ts'),
            name: 'VueA11yPhone',
            formats: ['es', 'umd'],
            fileName: 'vue-a11y-phone'
        },
        rollupOptions: {
            external: ['vue'],
            output: {
                exports: 'named',
                globals: {
                    vue: 'Vue'
                },
                assetFileNames: (assetInfo) => {
                    if (assetInfo.name?.endsWith('.css')) {
                        return 'vue-a11y-phone.css';
                    }
                    return assetInfo.name ?? '';
                }
            }
        }
    },
    test: {
        globals: true,
        environment: 'jsdom'
    }
});
