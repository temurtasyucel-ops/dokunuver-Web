export default {
  output: "standalone",
  async redirects() {
    return [{ source: "/urunler/:path*", destination: "/nfc", permanent: true }];
  },
};
