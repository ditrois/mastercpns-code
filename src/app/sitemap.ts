import type { MetadataRoute } from "next";

const SITE_URL = "https://www.mastercpns.com";

const TWK_TOPICS = [
  "pancasila",
  "uud-1945",
  "nkri-bhinneka",
  "integritas-nasionalisme",
  "bela-negara",
  "bahasa-indonesia",
];

const TIU_TOPICS = [
  "analogi",
  "silogisme",
  "penalaran-analitis",
  "deret-angka",
  "aritmetika-perbandingan",
  "soal-cerita",
];

const TKP_TOPICS = [
  "pelayanan-publik",
  "jejaring-kerja",
  "sosial-budaya",
  "tik",
  "profesionalisme",
  "anti-radikalisme",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: new Date(), changeFrequency: "weekly", priority: 1.0 },
    { url: `${SITE_URL}/program-afiliasi`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/bantuan`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/bank-soal`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/bank-soal/twk`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/bank-soal/tiu`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/bank-soal/tkp`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
  ];

  const twkTopicPages: MetadataRoute.Sitemap = TWK_TOPICS.map((topik) => ({
    url: `${SITE_URL}/bank-soal/twk/${topik}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const tiuTopicPages: MetadataRoute.Sitemap = TIU_TOPICS.map((topik) => ({
    url: `${SITE_URL}/bank-soal/tiu/${topik}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const tkpTopicPages: MetadataRoute.Sitemap = TKP_TOPICS.map((topik) => ({
    url: `${SITE_URL}/bank-soal/tkp/${topik}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticPages, ...twkTopicPages, ...tiuTopicPages, ...tkpTopicPages];
}
