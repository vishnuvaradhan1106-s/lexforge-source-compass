export const pageHead = (title: string, description: string) => () => ({
  meta: [
    { title: `${title} — LexForge AI` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} — LexForge AI` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ],
});
