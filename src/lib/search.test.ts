import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { ShopSummary } from "./queries";
import { matchesKeyword, normalizeJa } from "./search";

const shop = {
  name: "ルミエール 吉原店",
  nameKana: "るみえーる よしわらてん",
  areaName: "吉原",
  prefName: "東京都",
  nearestStation: "三ノ輪駅",
  genre: "高級店",
  catchcopy: null,
  tags: [{ slug: "pickup", name: "送迎あり" }],
} as unknown as ShopSummary;

describe("normalizeJa", () => {
  it("folds katakana, full-width and case", () => {
    assert.equal(normalizeJa("ルミエール"), "るみえーる");
    assert.equal(normalizeJa("ＡＢＣ　ｄ"), "abcd");
  });
});

describe("matchesKeyword", () => {
  it("matches name in hiragana or katakana", () => {
    assert.ok(matchesKeyword(shop, "るみえ"));
    assert.ok(matchesKeyword(shop, "ルミエ"));
  });
  it("matches area, station, tag", () => {
    assert.ok(matchesKeyword(shop, "吉原"));
    assert.ok(matchesKeyword(shop, "三ノ輪"));
    assert.ok(matchesKeyword(shop, "送迎"));
  });
  it("requires all terms (AND)", () => {
    assert.ok(matchesKeyword(shop, "東京　高級"));
    assert.ok(!matchesKeyword(shop, "東京 大衆店"));
  });
  it("empty query matches everything", () => {
    assert.ok(matchesKeyword(shop, "  "));
  });
});
