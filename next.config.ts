import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Our own backend serves uploaded posters from localhost in dev.
    // remotePatterns below already pins this to host+port+/uploads/** only,
    // so this doesn't open image optimization up to arbitrary internal URLs.
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "4000",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "event-lab.site",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "www.event-lab.site",
        pathname: "/uploads/**",
      },
    ],
  },
};

export default nextConfig;
