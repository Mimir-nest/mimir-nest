export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/playground?*"],
      },
    ],
    sitemap: "https://mimirnest.com/sitemap.xml",
  };
}
