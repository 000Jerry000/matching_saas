/**
 * Static geography master data: regions, the 47 prefectures (JIS order) and demo areas.
 * Used by the seed script and by generateStaticParams (so builds never depend on DB rows
 * for the prefecture/area route tree).
 */

export type RegionDef = { slug: string; name: string; prefectures: string[] };
export type PrefectureDef = { slug: string; name: string; shortName: string; regionSlug: string; sort: number };
export type AreaDef = {
  prefSlug: string;
  slug: string;
  name: string;
  /** Approximate centre, used to place demo shops and the area map. */
  lat: number;
  lng: number;
  /** Address prefix (市区町村＋町名) for generated demo addresses. */
  addressBase: string;
  stations: string[];
  description: string;
};

export const REGIONS: RegionDef[] = [
  { slug: "hokkaido", name: "北海道", prefectures: ["hokkaido"] },
  { slug: "tohoku", name: "東北", prefectures: ["aomori", "iwate", "miyagi", "akita", "yamagata", "fukushima"] },
  { slug: "kanto", name: "関東", prefectures: ["ibaraki", "tochigi", "gunma", "saitama", "chiba", "tokyo", "kanagawa"] },
  { slug: "hokushinetsu", name: "北陸・甲信越", prefectures: ["niigata", "toyama", "ishikawa", "fukui", "yamanashi", "nagano"] },
  { slug: "tokai", name: "東海", prefectures: ["gifu", "shizuoka", "aichi", "mie"] },
  { slug: "kansai", name: "関西", prefectures: ["shiga", "kyoto", "osaka", "hyogo", "nara", "wakayama"] },
  {
    slug: "chugoku-shikoku",
    name: "中国・四国",
    prefectures: ["tottori", "shimane", "okayama", "hiroshima", "yamaguchi", "tokushima", "kagawa", "ehime", "kochi"],
  },
  {
    slug: "kyushu-okinawa",
    name: "九州・沖縄",
    prefectures: ["fukuoka", "saga", "nagasaki", "kumamoto", "oita", "miyazaki", "kagoshima", "okinawa"],
  },
];

const PREF_ROWS: [slug: string, name: string][] = [
  ["hokkaido", "北海道"], ["aomori", "青森県"], ["iwate", "岩手県"], ["miyagi", "宮城県"], ["akita", "秋田県"],
  ["yamagata", "山形県"], ["fukushima", "福島県"], ["ibaraki", "茨城県"], ["tochigi", "栃木県"], ["gunma", "群馬県"],
  ["saitama", "埼玉県"], ["chiba", "千葉県"], ["tokyo", "東京都"], ["kanagawa", "神奈川県"], ["niigata", "新潟県"],
  ["toyama", "富山県"], ["ishikawa", "石川県"], ["fukui", "福井県"], ["yamanashi", "山梨県"], ["nagano", "長野県"],
  ["gifu", "岐阜県"], ["shizuoka", "静岡県"], ["aichi", "愛知県"], ["mie", "三重県"], ["shiga", "滋賀県"],
  ["kyoto", "京都府"], ["osaka", "大阪府"], ["hyogo", "兵庫県"], ["nara", "奈良県"], ["wakayama", "和歌山県"],
  ["tottori", "鳥取県"], ["shimane", "島根県"], ["okayama", "岡山県"], ["hiroshima", "広島県"], ["yamaguchi", "山口県"],
  ["tokushima", "徳島県"], ["kagawa", "香川県"], ["ehime", "愛媛県"], ["kochi", "高知県"], ["fukuoka", "福岡県"],
  ["saga", "佐賀県"], ["nagasaki", "長崎県"], ["kumamoto", "熊本県"], ["oita", "大分県"], ["miyazaki", "宮崎県"],
  ["kagoshima", "鹿児島県"], ["okinawa", "沖縄県"],
];

export const PREFECTURES: PrefectureDef[] = PREF_ROWS.map(([slug, name], i) => ({
  slug,
  name,
  shortName: name === "北海道" ? name : name.replace(/[都府県]$/, ""),
  regionSlug: REGIONS.find((r) => r.prefectures.includes(slug))!.slug,
  sort: i + 1,
}));

export const AREAS: AreaDef[] = [
  // 北海道・東北
  { prefSlug: "hokkaido", slug: "susukino", name: "すすきの", lat: 43.055, lng: 141.353, addressBase: "札幌市中央区南6条西", stations: ["すすきの駅", "豊水すすきの駅"], description: "北海道最大の繁華街。地下鉄すすきの駅周辺に店舗が集まるエリアです。" },
  { prefSlug: "miyagi", slug: "kokubuncho", name: "国分町", lat: 38.265, lng: 140.87, addressBase: "仙台市青葉区国分町", stations: ["勾当台公園駅", "広瀬通駅"], description: "東北随一の歓楽街。仙台駅からもアクセスしやすいエリアです。" },
  // 関東
  { prefSlug: "tokyo", slug: "yoshiwara", name: "吉原", lat: 35.7235, lng: 139.792, addressBase: "台東区千束4丁目", stations: ["三ノ輪駅", "入谷駅", "浅草駅"], description: "全国屈指の店舗数を誇るエリア。各駅から送迎サービスを行う店舗も多数。" },
  { prefSlug: "tokyo", slug: "shinjuku", name: "新宿", lat: 35.6938, lng: 139.7034, addressBase: "新宿区歌舞伎町1丁目", stations: ["新宿駅", "西武新宿駅", "新宿三丁目駅"], description: "日本最大級の繁華街・歌舞伎町を中心としたエリアです。" },
  { prefSlug: "tokyo", slug: "ikebukuro", name: "池袋", lat: 35.731, lng: 139.711, addressBase: "豊島区西池袋1丁目", stations: ["池袋駅"], description: "東京北西部の玄関口。駅西口・北口周辺に店舗が点在します。" },
  { prefSlug: "tokyo", slug: "ueno", name: "上野", lat: 35.71, lng: 139.7745, addressBase: "台東区上野2丁目", stations: ["上野駅", "御徒町駅", "京成上野駅"], description: "北の玄関口・上野駅から徒歩圏内のエリアです。" },
  { prefSlug: "tokyo", slug: "gotanda", name: "五反田", lat: 35.6262, lng: 139.7236, addressBase: "品川区西五反田1丁目", stations: ["五反田駅"], description: "山手線五反田駅周辺。ビジネス街に近く平日も賑わうエリアです。" },
  { prefSlug: "tokyo", slug: "shibuya", name: "渋谷", lat: 35.6595, lng: 139.7005, addressBase: "渋谷区道玄坂2丁目", stations: ["渋谷駅", "神泉駅"], description: "道玄坂周辺を中心とした若者の街・渋谷のエリアです。" },
  { prefSlug: "kanagawa", slug: "kawasaki", name: "川崎", lat: 35.5318, lng: 139.701, addressBase: "川崎市川崎区堀之内町", stations: ["川崎駅", "京急川崎駅"], description: "堀之内を中心に関東有数の店舗数を誇るエリアです。" },
  { prefSlug: "kanagawa", slug: "yokohama", name: "横浜", lat: 35.466, lng: 139.622, addressBase: "横浜市西区南幸2丁目", stations: ["横浜駅"], description: "横浜駅西口を中心としたターミナルエリアです。" },
  { prefSlug: "kanagawa", slug: "kannai", name: "関内", lat: 35.444, lng: 139.636, addressBase: "横浜市中区福富町仲通", stations: ["関内駅", "日ノ出町駅"], description: "福富町・曙町周辺に店舗が集まるエリアです。" },
  { prefSlug: "saitama", slug: "omiya", name: "大宮", lat: 35.9064, lng: 139.6237, addressBase: "さいたま市大宮区宮町1丁目", stations: ["大宮駅"], description: "埼玉県最大のターミナル・大宮駅東口周辺のエリアです。" },
  { prefSlug: "saitama", slug: "nishikawaguchi", name: "西川口", lat: 35.815, lng: 139.7045, addressBase: "川口市並木2丁目", stations: ["西川口駅"], description: "JR京浜東北線・西川口駅周辺のエリアです。" },
  { prefSlug: "chiba", slug: "sakaecho", name: "栄町", lat: 35.6145, lng: 140.115, addressBase: "千葉市中央区栄町", stations: ["千葉駅", "栄町駅"], description: "千葉駅から徒歩圏の、県内最大の店舗集積エリアです。" },
  { prefSlug: "chiba", slug: "funabashi", name: "船橋", lat: 35.7017, lng: 139.985, addressBase: "船橋市本町4丁目", stations: ["船橋駅", "京成船橋駅"], description: "JR・京成船橋駅周辺のエリアです。" },
  // 東海
  { prefSlug: "aichi", slug: "sakae", name: "栄", lat: 35.168, lng: 136.908, addressBase: "名古屋市中区栄4丁目", stations: ["栄駅", "矢場町駅"], description: "名古屋最大の繁華街・栄・錦エリアです。" },
  { prefSlug: "aichi", slug: "meieki", name: "名駅", lat: 35.1709, lng: 136.8815, addressBase: "名古屋市中村区名駅3丁目", stations: ["名古屋駅"], description: "名古屋駅周辺。出張・観光の拠点として便利なエリアです。" },
  { prefSlug: "gifu", slug: "kanazuen", name: "金津園", lat: 35.408, lng: 136.756, addressBase: "岐阜市加納水野町", stations: ["岐阜駅", "名鉄岐阜駅"], description: "東海地方を代表するエリア。岐阜駅から徒歩圏内です。" },
  { prefSlug: "shizuoka", slug: "ryogaecho", name: "両替町", lat: 34.972, lng: 138.388, addressBase: "静岡市葵区両替町2丁目", stations: ["静岡駅", "新静岡駅"], description: "静岡市内最大の繁華街エリアです。" },
  // 関西
  { prefSlug: "osaka", slug: "umeda", name: "梅田", lat: 34.7055, lng: 135.4983, addressBase: "大阪市北区堂山町", stations: ["大阪梅田駅", "大阪駅", "東梅田駅"], description: "キタの中心・梅田。堂山町・兎我野町周辺に店舗が集まります。" },
  { prefSlug: "osaka", slug: "namba", name: "難波", lat: 34.665, lng: 135.5013, addressBase: "大阪市中央区難波2丁目", stations: ["なんば駅", "日本橋駅"], description: "ミナミの中心・難波エリアです。" },
  { prefSlug: "osaka", slug: "juso", name: "十三", lat: 34.72, lng: 135.484, addressBase: "大阪市淀川区十三本町1丁目", stations: ["十三駅"], description: "阪急十三駅周辺の下町情緒あふれるエリアです。" },
  { prefSlug: "hyogo", slug: "fukuhara", name: "福原", lat: 34.683, lng: 135.173, addressBase: "神戸市兵庫区福原町", stations: ["新開地駅", "神戸駅"], description: "関西を代表するエリア。新開地駅から徒歩圏内に店舗が集まります。" },
  { prefSlug: "hyogo", slug: "sannomiya", name: "三宮", lat: 34.695, lng: 135.195, addressBase: "神戸市中央区下山手通2丁目", stations: ["三ノ宮駅", "神戸三宮駅"], description: "神戸の中心・三宮駅周辺のエリアです。" },
  { prefSlug: "kyoto", slug: "gion", name: "祇園", lat: 35.0037, lng: 135.775, addressBase: "京都市東山区祇園町北側", stations: ["祇園四条駅", "京都河原町駅"], description: "古都・京都の繁華街、祇園・木屋町周辺のエリアです。" },
  { prefSlug: "shiga", slug: "ogoto", name: "雄琴", lat: 35.105, lng: 135.895, addressBase: "大津市苗鹿3丁目", stations: ["おごと温泉駅"], description: "琵琶湖畔の歴史あるエリア。おごと温泉駅から送迎ありの店舗が中心です。" },
  // 中国・九州・沖縄
  { prefSlug: "hiroshima", slug: "nagarekawa", name: "流川", lat: 34.392, lng: 132.465, addressBase: "広島市中区流川町", stations: ["胡町駅", "八丁堀駅"], description: "中国地方最大の繁華街・流川・薬研堀エリアです。" },
  { prefSlug: "fukuoka", slug: "nakasu", name: "中洲", lat: 33.593, lng: 130.406, addressBase: "福岡市博多区中洲2丁目", stations: ["中洲川端駅"], description: "九州最大の歓楽街・中洲。中洲川端駅から徒歩すぐのエリアです。" },
  { prefSlug: "fukuoka", slug: "tenjin", name: "天神", lat: 33.591, lng: 130.399, addressBase: "福岡市中央区天神3丁目", stations: ["天神駅", "西鉄福岡（天神）駅"], description: "福岡の中心地・天神周辺のエリアです。" },
  { prefSlug: "kumamoto", slug: "chuogai", name: "中央街", lat: 32.802, lng: 130.708, addressBase: "熊本市中央区下通1丁目", stations: ["通町筋電停", "花畑町電停"], description: "熊本市内最大の繁華街・下通周辺のエリアです。" },
  { prefSlug: "okinawa", slug: "matsuyama", name: "松山", lat: 26.219, lng: 127.679, addressBase: "那覇市松山1丁目", stations: ["県庁前駅", "美栄橋駅"], description: "那覇市の中心部、ゆいレール県庁前駅近くのエリアです。" },
];

export const prefectureBySlug = (slug: string) => PREFECTURES.find((p) => p.slug === slug);
export const areaBySlug = (prefSlug: string, slug: string) => AREAS.find((a) => a.prefSlug === prefSlug && a.slug === slug);
