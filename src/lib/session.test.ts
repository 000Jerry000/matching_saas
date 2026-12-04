import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createSessionToken, SESSION_MAX_AGE, verifySessionToken } from "./session";

describe("session tokens", () => {
  it("round-trips a valid token", () => {
    assert.equal(verifySessionToken(createSessionToken(7))?.uid, 7);
  });
  it("rejects tampered payloads and signatures", () => {
    const t = createSessionToken(7);
    const [p, mac] = t.split(".");
    const forged = Buffer.from(JSON.stringify({ uid: 1, exp: 9999999999 })).toString("base64url");
    assert.equal(verifySessionToken(`${forged}.${mac}`), null);
    assert.equal(verifySessionToken(`${p}.${mac.slice(0, -2)}xx`), null);
    assert.equal(verifySessionToken("garbage"), null);
    assert.equal(verifySessionToken(undefined), null);
  });
  it("rejects expired tokens", () => {
    const t = createSessionToken(7, Date.now() - (SESSION_MAX_AGE + 60) * 1000);
    assert.equal(verifySessionToken(t), null);
  });
});
