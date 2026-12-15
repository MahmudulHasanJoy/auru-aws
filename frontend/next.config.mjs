// The browser calls /api on the same origin; Next.js forwards it to the Express API.
// API_URL is read at build time (see the Dockerfile and docker-compose.yml).
const API = process.env.API_URL || 'http://localhost:4000';
export default {
  output: 'standalone',
  poweredByHeader: false,
  async rewrites() { return [{ source: '/api/:path*', destination: `${API}/api/:path*` }]; },
};
