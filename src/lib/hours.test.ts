import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isOpenAt, jstClock, summarizeHours, weeklyTable, type HoursRow } from "./hours";

/** Build a Date from a JST wall-clock time. 2026-12-07 is a Monday. */
const jst = (iso: string) => new Date(`${iso}+09:00`);

const everyDay = (openTime: string, closeTime: string, closesNextDay: boolean): HoursRow[] =>
  [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({ weekday, openTime, closeTime, closesNextDay }));

describe("jstClock", () => {
  it("converts UTC instants to JST weekday/minutes", () => {
    // 2026-12-06T20:30Z = Monday 2026-12-07 05:30 JST
    assert.deepEqual(jstClock(new Date("2026-12-06T20:30:00Z")), { weekday: 1, minutes: 330 });
  });
});

describe("isOpenAt", () => {
  it("same-day hours", () => {
    const h = everyDay("10:00", "22:00", false);
    assert.equal(isOpenAt(h, jst("2026-12-07T09:59:00")), false);
    assert.equal(isOpenAt(h, jst("2026-12-07T10:00:00")), true);
    assert.equal(isOpenAt(h, jst("2026-12-07T21:59:00")), true);
    assert.equal(isOpenAt(h, jst("2026-12-07T22:00:00")), false);
  });

  it("overnight hours spill into the next morning", () => {
    const h = everyDay("18:00", "05:00", true);
    assert.equal(isOpenAt(h, jst("2026-12-07T17:59:00")), false);
    assert.equal(isOpenAt(h, jst("2026-12-07T23:30:00")), true);
    assert.equal(isOpenAt(h, jst("2026-12-08T04:59:00")), true);
    assert.equal(isOpenAt(h, jst("2026-12-08T05:00:00")), false);
  });

  it("closing at midnight (翌0:00)", () => {
    const h = everyDay("10:00", "00:00", true);
    assert.equal(isOpenAt(h, jst("2026-12-07T23:59:00")), true);
    assert.equal(isOpenAt(h, jst("2026-12-08T00:00:00")), false);
  });

  it("weekly holiday, including the early hours after the day before", () => {
    // Open every day except Wednesday (3), 12:00 → 翌2:00
    const h = everyDay("12:00", "02:00", true).filter((r) => r.weekday !== 3);
    assert.equal(isOpenAt(h, jst("2026-12-09T01:00:00")), true, "Wed 01:00 is still Tuesday's shift");
    assert.equal(isOpenAt(h, jst("2026-12-09T13:00:00")), false, "Wednesday is closed");
    assert.equal(isOpenAt(h, jst("2026-12-10T01:00:00")), false, "Thu 01:00: Wednesday had no shift");
  });

  it("24-hour shops", () => {
    const h = everyDay("00:00", "00:00", true);
    assert.equal(isOpenAt(h, jst("2026-12-07T03:00:00")), true);
    assert.equal(isOpenAt(h, jst("2026-12-07T15:00:00")), true);
  });

  it("no hours → closed", () => {
    assert.equal(isOpenAt([], jst("2026-12-07T12:00:00")), false);
  });
});

describe("summaries", () => {
  it("summarizes uniform hours with a holiday", () => {
    const h = everyDay("10:00:00", "01:00:00", true).filter((r) => r.weekday !== 3);
    assert.equal(summarizeHours(h), "10:00〜翌1:00（定休日：水）");
  });

  it("summarizes open-every-day hours", () => {
    assert.equal(summarizeHours(everyDay("06:00", "24:00", false)), "年中無休 6:00〜24:00");
  });

  it("weekly table starts on Monday and marks holidays", () => {
    const h = everyDay("10:00", "22:00", false).filter((r) => r.weekday !== 0);
    const t = weeklyTable(h);
    assert.equal(t[0].label, "月");
    assert.equal(t[6].label, "日");
    assert.equal(t[6].text, "定休日");
  });
});
