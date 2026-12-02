import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createTranslator } from "use-intl";
import { createServer } from "vite";
import { formatClipBytes, formatRecordingBytes } from "../src/lib/byteSize.ts";

const KiB = 1024;
const MiB = 1024 * KiB;
const GiB = 1024 * MiB;

test("recording sizes move up a unit instead of showing 1024.0", () => {
  assert.equal(formatRecordingBytes(MiB - 1), "1.0 MB");
  assert.equal(formatRecordingBytes(GiB - 1), "1.0 GB");
  assert.equal(formatRecordingBytes(1023.94 * KiB), "1023.9 KB");
  assert.equal(formatRecordingBytes(1536), "1.5 KB");
  assert.equal(formatRecordingBytes(512), "512 B");
  assert.equal(formatRecordingBytes(null), "0 B");
  assert.equal(formatRecordingBytes(0), "0 B");
});

test("clipboard image sizes move up a unit instead of showing 1024 KB", () => {
  assert.equal(formatClipBytes(MiB - 1), "1.0 MB");
  assert.equal(formatClipBytes(1023.4 * KiB), "1023 KB");
  assert.equal(formatClipBytes(1023), "1023 B");
  assert.equal(formatClipBytes(2.4 * MiB), "2.4 MB");
});

test("locale and Local-mode sizes move up a unit instead of showing 1,024 or 1000", async (t) => {
  const server = await createServer({
    configFile: false,
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, watch: null },
  });
  t.after(() => server.close());

  const { formatBytes } = await server.ssrLoadModule("/src/vendor/i18n/format.ts");
  assert.equal(formatBytes("en", MiB - 1), formatBytes("en", MiB));
  assert.equal(formatBytes("en", GiB - 1), formatBytes("en", GiB));
  assert.equal(formatBytes("en", 1536), "1.5 kB");
  assert.equal(formatBytes("en", 1023.4 * KiB), "1,023 kB");

  const english = JSON.parse(readFileSync(new URL("../src/vendor/i18n/messages/en/desktop.json", import.meta.url), "utf8"));
  const en = createTranslator({ locale: "en", messages: { desktop: english }, namespace: "desktop.local" });
  const local = await server.ssrLoadModule("/src/components/LocalModePanel.tsx");
  assert.equal(local.formatBytes(en, 999_600_000), "1.0 GB");
  assert.equal(local.formatBytes(en, 999_600), "1 MB");
  assert.equal(local.formatBytes(en, 12_400_000), "12 MB");
});
