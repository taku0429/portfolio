export type ProfileTag = "Frontend" | "Backend" | "Infra" | "Other";

export type ProfileSkill = {
  label: string;
  tag: ProfileTag;
};

export type ProfileData = {
  aboutText: string;
  skills: ProfileSkill[];
  stackFrequently: string;
  stackPolicy: string[];
  updatedAt?: string | null;
};

export const defaultProfileData: ProfileData = {
  aboutText:
    "Webサイト制作と、運用まで見据えた仕組みづくりが得意です。小さく作って早く公開し、\n数値と反応を見ながら改善していくスタイルで進めます。",
  skills: [
    { label: "Next.js (App Router)", tag: "Frontend" },
    { label: "React", tag: "Frontend" },
    { label: "TypeScript", tag: "Frontend" },
    { label: "Tailwind CSS", tag: "Frontend" },
    { label: "Firestore", tag: "Backend" },
    { label: "Firebase Auth", tag: "Backend" },
    { label: "Cloud Functions / API設計", tag: "Backend" },
    { label: "Vercel / Hosting", tag: "Infra" },
    { label: "SEO（基本）", tag: "Other" },
  ],
  stackFrequently: "Next.js / React / TypeScript / Tailwind / Firebase",
  stackPolicy: [
    "読みやすいUIと、運用しやすい情報設計",
    "パフォーマンス/SEOの基本を最初から織り込む",
    "必要十分なセキュリティ（入力/表示の対策など）",
  ],
  updatedAt: null,
};

export function isProfileTag(v: unknown): v is ProfileTag {
  return v === "Frontend" || v === "Backend" || v === "Infra" || v === "Other";
}

export function normalizeProfileData(input: unknown): ProfileData {
  const obj = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;

  const aboutTextRaw = typeof obj.aboutText === "string" ? obj.aboutText : defaultProfileData.aboutText;
  const stackFrequentlyRaw =
    typeof obj.stackFrequently === "string" ? obj.stackFrequently : defaultProfileData.stackFrequently;
  const stackPolicyRaw = Array.isArray(obj.stackPolicy) ? obj.stackPolicy : defaultProfileData.stackPolicy;
  const skillsRaw = Array.isArray(obj.skills) ? obj.skills : defaultProfileData.skills;

  const skills: ProfileSkill[] = skillsRaw
    .map((s) => {
      const rec = (s && typeof s === "object" ? s : {}) as Record<string, unknown>;
      const label = typeof rec.label === "string" ? rec.label.trim() : "";
      const tag = isProfileTag(rec.tag) ? rec.tag : "Other";
      if (!label) return null;
      return { label, tag };
    })
    .filter(Boolean) as ProfileSkill[];

  const stackPolicy: string[] = stackPolicyRaw
    .map((x) => (typeof x === "string" ? x.trim() : ""))
    .filter(Boolean);

  return {
    aboutText: aboutTextRaw.trim() || defaultProfileData.aboutText,
    skills: skills.length ? skills : defaultProfileData.skills,
    stackFrequently: stackFrequentlyRaw.trim() || defaultProfileData.stackFrequently,
    stackPolicy: stackPolicy.length ? stackPolicy : defaultProfileData.stackPolicy,
    updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : null,
  };
}

