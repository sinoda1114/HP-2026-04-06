export const site = {
  brandName: "Waalsforce",
  legalName: "株式会社Waalsforce",
  title: "Waalsforce ｜ 生成AI・クラウドコンサルティング",
  description:
    "Waalsforceは、生成AIの活用方法の検討からシステムの開発・運用まで支援します。",
  url: "https://www.waalsforce.com",
  contactEmail: "shinoda.y@waalsforce.com",
  address: {
    postal: "〒150-0043",
    lines: ["東京都渋谷区道玄坂1丁目10番8号", "渋谷道玄坂東急ビル2F-C"],
  },
  phone: "080-5299-7686",
  representative: "篠田 敬廣",
  founded: "2024年5月7日",
  capital: "1,000,000円",
  businessType: "サービス業（コンサルティング）",
} as const;

export const absoluteUrl = (path: string): string =>
  path === "/" ? site.url : `${site.url}${path}`;
