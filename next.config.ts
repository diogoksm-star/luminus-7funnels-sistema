import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/r/dr-guilherme-braga",
        destination: "https://stracto.vercel.app/drgui/index.html",
      },
      {
        source: "/r/dr-guilherme-braga/:path*",
        destination: "https://stracto.vercel.app/drgui/:path*",
      },
      {
        source: "/r/ozarre",
        destination: "https://stracto.vercel.app/ozarre/index.html",
      },
      {
        source: "/r/ozarre/:path*",
        destination: "https://stracto.vercel.app/ozarre/:path*",
      },
      {
        source: "/drgui/:path*",
        destination: "https://stracto.vercel.app/drgui/:path*",
      },
      {
        source: "/drgui",
        destination: "https://stracto.vercel.app/drgui/index.html",
      },
      {
        source: "/drgui/index.html",
        destination: "https://stracto.vercel.app/drgui/index.html",
      },
      {
        source: "/ozarre/:path*",
        destination: "https://stracto.vercel.app/ozarre/:path*",
      },
      {
        source: "/ozarre",
        destination: "https://stracto.vercel.app/ozarre/index.html",
      },
      {
        source: "/ozarre/index.html",
        destination: "https://stracto.vercel.app/ozarre/index.html",
      },
      {
        source: "/r/central",
        destination: "https://stracto.vercel.app/",
      },
      {
        source: "/r/hub",
        destination: "https://stracto.vercel.app/",
      },
    ];
  },
};

export default nextConfig;
