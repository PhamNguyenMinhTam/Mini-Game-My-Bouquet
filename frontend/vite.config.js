import {defineConfig, loadEnv} from 'vite';
import {parseApiOrigin} from './src/config/apiOrigin.js';

export default defineConfig(({command, mode}) => {
 const env = loadEnv(mode, process.cwd(), 'VITE_');
 if (command === 'build' && !parseApiOrigin(env.VITE_API_URL)) {
   throw new Error('Set VITE_API_URL to the backend origin before building, e.g. https://your-api.onrender.com (no /api path).');
 }
 return {server: {proxy: {'/api': 'http://127.0.0.1:3001'}}};
});
