import type { NextConfig } from 'next';

// The site is a fully static export served by GitHub Pages from the root of the
// custom domain: no basePath and no assetPrefix, so every own asset is a
// root-relative path and can never point at another host.
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
