import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: "serve",
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "local-resume-editor",
      configureServer(server) {
        server.middlewares.use("/__resume", async (req, res) => {
          const host = req.headers.host ?? "";
          const address = req.socket.remoteAddress;
          if (
            !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(address ?? "") ||
            !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
            req.headers.origin !== "http://" + host ||
            req.method !== "POST" ||
            req.headers["x-resume-update"] !== "1"
          ) return res.writeHead(403).end();

          const size = Number(req.headers["content-length"]);
          if (!Number.isSafeInteger(size) || size < 1 || size > 10 * 1024 ** 2)
            return res.writeHead(413).end();

          const target = join(server.config.publicDir, "Shashank_Resume.pdf");
          const temp = join(server.config.root, ".resume-" + randomUUID() + ".tmp");
          try {
            const chunks: Buffer[] = [];
            for await (const chunk of req) chunks.push(chunk);
            const pdf = Buffer.concat(chunks);
            if (
              req.headers["content-type"] !== "application/pdf" ||
              !pdf.subarray(0, 5).equals(Buffer.from("%PDF-")) ||
              !pdf.subarray(-1024).includes("%%EOF")
            ) return res.writeHead(415).end();

            await writeFile(temp, pdf, { flag: "wx" });
            await rename(temp, target);
            res.writeHead(204).end();
          } catch {
            await rm(temp, { force: true }).catch(() => {});
            res.writeHead(500).end();
          }
        });
      },
    },
  ],
});
