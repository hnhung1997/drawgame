import { connect } from "./rooms";
import express from "express";
import helmet from "helmet";
import { createServer } from "node:http";
import { Server } from "socket.io";
const app = express(),
  http = createServer(app),
  dev = process.argv.includes("--dev");
const origin = process.env.ORIGIN;
const io = new Server(http, {
  maxHttpBufferSize: 250000,
  cors: { origin: origin || false },
  allowRequest: (req, cb) =>
    cb(null, !origin || !req.headers.origin || req.headers.origin === origin),
});
connect(io);
app.use(helmet({ contentSecurityPolicy: dev ? false : undefined }));
app.get("/health", (_, res) => res.json({ ok: true }));
if (dev)
  app.use(
    (
      await import("vite").then((v) =>
        v.createServer({
          root: "client",
          server: { middlewareMode: true, hmr: { server: http } },
        }),
      )
    ).middlewares,
  );
else {
  app.use(express.static("dist/web"));
  app.get(/.*/, (_, res) =>
    res.sendFile(process.cwd() + "/dist/web/index.html"),
  );
}
http.listen(Number(process.env.PORT || 3000), "0.0.0.0");
