import { z } from "zod";

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "時刻はHH:MM形式で入力してください");
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v));

export const HoursInput = z.object({
  weekday: z.number().int().min(0).max(6),
  closed: z.boolean(),
  open: time,
  close: time,
});

export const ShopInput = z.object({
  name: z.string().trim().min(1, "店名を入力してください").max(100),
  nameKana: z.string().trim().min(1, "店名（かな）を入力してください").max(100),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "URL名は半角英数字とハイフンのみ使用できます")
    .max(80),
  prefectureId: z.coerce.number().int().positive("都道府県を選択してください"),
  areaId: z.coerce.number().int().positive("エリアを選択してください"),
  genre: z.enum(["大衆店", "中級店", "高級店"]),
  catchcopy: optionalText(80),
  description: optionalText(2000),
  address: z.string().trim().min(1, "住所を入力してください").max(200),
  nearestStation: optionalText(50),
  accessNote: optionalText(100),
  phone: z
    .string()
    .trim()
    .regex(/^$|^0\d{1,4}-\d{1,4}-\d{3,4}$/, "電話番号は 03-1234-5678 の形式で入力してください")
    .transform((v) => (v === "" ? null : v)),
  websiteUrl: z
    .string()
    .trim()
    .refine((v) => v === "" || /^https?:\/\/\S+$/.test(v), "URLは http(s):// から入力してください")
    .transform((v) => (v === "" ? null : v)),
  priceMin: z.coerce.number().int().min(0).max(1_000_000).nullable(),
  priceText: optionalText(300),
  licenseNo: optionalText(60),
  lat: z.coerce.number().min(20).max(46).nullable(),
  lng: z.coerce.number().min(122).max(154).nullable(),
  plan: z.enum(["free", "standard", "premium"]),
  status: z.enum(["draft", "published", "suspended"]),
  tagIds: z.array(z.coerce.number().int().positive()),
  hours: z.array(HoursInput).length(7),
});
export type ShopInputT = z.infer<typeof ShopInput>;

/** close <= open means the shift ends after midnight (e.g. 18:00–05:00, or 00:00–00:00 = 24h). */
export const closesNextDay = (open: string, close: string) => close <= open;

/** FormData → plain object for ShopInput.parse */
export function shopFormToObject(fd: FormData) {
  const num = (k: string) => {
    const v = String(fd.get(k) ?? "").trim();
    return v === "" ? null : v;
  };
  return {
    name: String(fd.get("name") ?? ""),
    nameKana: String(fd.get("nameKana") ?? ""),
    slug: String(fd.get("slug") ?? ""),
    prefectureId: fd.get("prefectureId"),
    areaId: fd.get("areaId"),
    genre: fd.get("genre"),
    catchcopy: String(fd.get("catchcopy") ?? ""),
    description: String(fd.get("description") ?? ""),
    address: String(fd.get("address") ?? ""),
    nearestStation: String(fd.get("nearestStation") ?? ""),
    accessNote: String(fd.get("accessNote") ?? ""),
    phone: String(fd.get("phone") ?? ""),
    websiteUrl: String(fd.get("websiteUrl") ?? ""),
    priceMin: num("priceMin"),
    priceText: String(fd.get("priceText") ?? ""),
    licenseNo: String(fd.get("licenseNo") ?? ""),
    lat: num("lat"),
    lng: num("lng"),
    plan: fd.get("plan"),
    status: fd.get("status"),
    tagIds: fd.getAll("tagIds"),
    hours: [0, 1, 2, 3, 4, 5, 6].map((wd) => ({
      weekday: wd,
      closed: fd.get(`hours.${wd}.closed`) === "on",
      open: String(fd.get(`hours.${wd}.open`) ?? "10:00"),
      close: String(fd.get(`hours.${wd}.close`) ?? "00:00"),
    })),
  };
}
