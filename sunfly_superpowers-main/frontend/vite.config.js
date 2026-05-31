import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';
export default defineConfig(({ mode }) => ({
    plugins: [vue()],
    // For production deployment under a sub-path, set BASE_URL env var (e.g. /app/)
    base: process.env.BASE_URL || '/',
    resolve: {
        alias: {
            '@': path.resolve(__dirname, 'src')
        }
    },
    server: {
        port: 5173,
        proxy: {
            '/api': 'http://localhost:3000',
            '/uploads': 'http://localhost:3000'
        }
    },
    build: {
        outDir: 'dist',
        assetsDir: 'assets',
        sourcemap: false,
        // Chunk splitting: separate vendor code
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (id.includes('node_modules/vue') || id.includes('node_modules/pinia') || id.includes('node_modules/vue-router')) {
                        return 'vendor';
                    }
                    if (id.includes('node_modules/axios')) {
                        return 'axios';
                    }
                }
            }
        }
    }
}));
