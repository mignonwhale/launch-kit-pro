import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '6mb', // 이미지 업로드를 위해 6MB로 설정 (5MB 파일 + 여유분)
    },
  },
};

export default nextConfig;
