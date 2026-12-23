import { base } from './tests/playwright.base.mjs';

// Needs `npm run build` first. Every test but the @api journey answers the API itself.
export default base({ port: 3442, command: 'npm start -- -p 3442' });
