import type { NextConfig } from "next";

const legacyInfoRedirects = [
  { source: "/about", destination: "/gioi-thieu" },
  { source: "/terms", destination: "/dieu-khoan-su-dung" },
  { source: "/privacy", destination: "/chinh-sach-bao-mat" },
  { source: "/copyright", destination: "/ban-quyen" },
];

const nextConfig: NextConfig = {
  serverExternalPackages: ["pg", "pdfkit", "archiver", "@aws-sdk/client-s3"],
  async redirects() {
    return legacyInfoRedirects.map(({ source, destination }) => ({ source, destination, statusCode: 301 }));
  },
};

export default nextConfig;
