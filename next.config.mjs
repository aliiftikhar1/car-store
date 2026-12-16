/** @type {import('next').NextConfig} */
const nextConfig = {
  // output: 'export',
  images: {
    remotePatterns: [
      { hostname: "46.202.130.158", pathname: "/**" },
      { hostname: "localhost", pathname: "/**" },
      { hostname: "www.getcarbuydirect.com", pathname: "/**" },
    ],
  },
};
  
  export default nextConfig
