import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "conteudo.imguol.com.br",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "i.folha.uol.com.br",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "admin.cnnbrasil.com.br",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn.cmjornal.pt",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.impresa.pt",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
