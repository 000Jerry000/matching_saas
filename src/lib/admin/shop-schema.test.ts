import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { closesNextDay, ShopInput, shopFormToObject } from "./shop-schema";

function validForm() {
  const fd = new FormData();
  const fields: Record<string, string> = {
    name: "テスト店", nameKana: "てすとてん", slug: "Test-Shop", prefectureId: "13", areaId: "3", genre: "中級店",
    catchcopy: "", description: "", address: "東京都台東区千束4-1-1", nearestStation: "三ノ輪駅", accessNote: "",
    phone: "03-0000-1234", websiteUrl: "https://example.com", priceMin: "20000", priceText: "", licenseNo: "",
    lat: "35.72", lng: "139.79", plan: "free", status: "draft",
  };
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  fd.append("tagIds", "1");
  fd.append("tagIds", "4");
  for (let wd = 0; wd < 7; wd++) {
    fd.set(`hours.${wd}.open`, "18:00");
    fd.set(`hours.${wd}.close`, "05:00");
  }
  fd.set("hours.3.closed", "on");
  return fd;
}

describe("ShopInput", () => {
  it("parses a valid form, normalising slug and empty strings", () => {
    const r = ShopInput.parse(shopFormToObject(validForm()));
    assert.equal(r.slug, "test-shop");
    assert.equal(r.catchcopy, null);
    assert.equal(r.priceMin, 20000);
    assert.deepEqual(r.tagIds, [1, 4]);
    assert.equal(r.hours[3].closed, true);
    assert.equal(r.hours[0].closed, false);
  });

  it("rejects bad slug, phone and URL", () => {
    const fd = validForm();
    fd.set("slug", "日本語");
    fd.set("phone", "abc");
    fd.set("websiteUrl", "javascript:alert(1)");
    const r = ShopInput.safeParse(shopFormToObject(fd));
    assert.equal(r.success, false);
    const paths = r.error!.issues.map((i) => i.path[0]);
    assert.ok(paths.includes("slug") && paths.includes("phone") && paths.includes("websiteUrl"));
  });

  it("empty optional numbers become null", () => {
    const fd = validForm();
    fd.set("priceMin", "");
    fd.set("lat", "");
    const r = ShopInput.parse(shopFormToObject(fd));
    assert.equal(r.priceMin, null);
    assert.equal(r.lat, null);
  });
});

describe("closesNextDay", () => {
  it("detects overnight shifts", () => {
    assert.equal(closesNextDay("18:00", "05:00"), true);
    assert.equal(closesNextDay("10:00", "00:00"), true);
    assert.equal(closesNextDay("00:00", "00:00"), true);
    assert.equal(closesNextDay("09:00", "23:00"), false);
  });
});
