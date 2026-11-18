import assert from "node:assert/strict";
import { after, before, test } from "node:test";

const originalFetch = globalThis.fetch;
const originalApiBase = process.env.TJ_API_BASE_URL;

before(() => {
  process.env.TJ_API_BASE_URL = "https://compatibility.test";
});

after(() => {
  globalThis.fetch = originalFetch;
  if (originalApiBase === undefined) delete process.env.TJ_API_BASE_URL;
  else process.env.TJ_API_BASE_URL = originalApiBase;
});

test("fetchDeviceDetail tratta il 404 diretto come definitivo senza retry no-store", async () => {
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => {
    calls.push({ url: String(input), init });
    return Response.json({ error: "Dispositivo non trovato" }, { status: 404 });
  };

  const { fetchDeviceDetail } = await import("@/lib/compatibility/serverApi");
  const result = await fetchDeviceDetail("iphone-se-1-gen");

  assert.equal(result, null);
  assert.equal(calls.length, 1);
  assert.equal(
    calls[0]?.url,
    "https://compatibility.test/api/compatibility/device/iphone-se-1-gen",
  );
  assert.deepEqual(calls[0]?.init?.next, { revalidate: 3600 });
  assert.equal(calls[0]?.init?.cache, undefined);
});
