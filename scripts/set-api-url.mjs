/**
 * Writes the base URL of the DoofPlus Platform into the production environment before `ng build`.
 *
 * Angular reads its environment at compile time, so a hosting provider (AWS Amplify) cannot pass the API URL
 * at runtime. When API_URL is defined (scheme and host of the RESTful API, without path or final slash), this
 * script replaces `platformProviderApiBaseUrl` in src/environments/environment.ts with `${API_URL}/api/v1`.
 * Without API_URL the file stays as it is.
 *
 * Usage: API_URL=https://api.example.com node scripts/set-api-url.mjs
 */
import {readFileSync, writeFileSync} from 'node:fs';

const environmentFile = new URL('../src/environments/environment.ts', import.meta.url);
const apiUrl = process.env.API_URL?.trim();

if (!apiUrl) {
  console.log('API_URL is not defined: src/environments/environment.ts keeps its API base URL.');
  process.exit(0);
}

let url;
try {
  url = new URL(apiUrl);
} catch {
  console.error(`API_URL is not a valid URL: ${apiUrl}`);
  process.exit(1);
}
if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash || apiUrl.endsWith('/')) {
  console.error(`API_URL must be an https origin without path or final slash, for example https://api.example.com: ${apiUrl}`);
  process.exit(1);
}

const source = readFileSync(environmentFile, 'utf8');
const pattern = /platformProviderApiBaseUrl: '[^']*'/;
if (!pattern.test(source)) {
  console.error('platformProviderApiBaseUrl was not found in src/environments/environment.ts.');
  process.exit(1);
}

const apiBaseUrl = `${url.origin}/api/v1`;
writeFileSync(environmentFile, source.replace(pattern, `platformProviderApiBaseUrl: '${apiBaseUrl}'`));
console.log(`platformProviderApiBaseUrl = ${apiBaseUrl}`);
