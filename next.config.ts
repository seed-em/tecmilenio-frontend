import type { NextConfig } from "next";

function getBackendRemotePatterns(): Array<{ protocol: "http" | "https"; hostname: string; port?: string }> {
  const raw = process.env.NEXT_PUBLIC_SERVER_URL;
  if (!raw) return [];

  try {
    const url = new URL(raw);
    const protocol = url.protocol.replace(":", "") as "http" | "https";
    const hostname = url.hostname;
    const port = url.port || undefined;

    const primary = { protocol, hostname, ...(port ? { port } : {}) } as const;
    const altProtocol = protocol === "https" ? "http" : "https";
    const secondary = { protocol: altProtocol, hostname, ...(port ? { port } : {}) } as const;

    return [primary, secondary];
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  // Genera .next/standalone: server.js autocontenido con solo los
  // node_modules requeridos en runtime. Lo usa el Dockerfile de producción.
  output: "standalone",
  images: {
    // Servir imágenes sin optimización solo si se fuerza por variable de entorno
    unoptimized: process.env.NEXT_IMAGE_UNOPTIMIZED === 'true',
    dangerouslyAllowLocalIP: true,

    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.pexels.com',
      },
      {
        protocol: 'https',
        hostname: 'img.youtube.com',
      },
      {
        protocol: 'https',
        hostname: 'test-tecsites.southcentralus.cloudapp.azure.com',
      },
      ...getBackendRemotePatterns(),
    ],
  },
};

export default nextConfig;