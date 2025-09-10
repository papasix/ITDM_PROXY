import express from "express";
import fetch from "node-fetch";

const app = express();
app.use(express.json({ limit: "1mb" }));

// Put your ORDS base here or in an env var
const ORDS_BASE = process.env.ORDS_BASE || "https://lmshrd.dwtc.net/ords/itdm";

// Healthcheck
app.get("/healthz", (req, res) => res.status(200).send("ok"));

// List demands
app.get("/api/demands", async (req, res) => {
  try {
    const limit = Number(req.query.limit ?? 100);
    const r = await fetch(`${ORDS_BASE}/demands_list?limit=${limit}`, {
      headers: { "User-Agent": "itdm-proxy/1.0" },
    });
    const body = await r.text();
    res.status(r.status);
    res.set("Content-Type", r.headers.get("content-type") || "application/json");
    res.send(body);
  } catch (e) {
    res.status(502).json({ error: "Upstream error", detail: String(e?.message || e) });
  }
});

// Single demand (adjust path if you expose item endpoint)
app.get("/api/demands/:id", async (req, res) => {
  try {
    const r = await fetch(`${ORDS_BASE}/demands/${encodeURIComponent(req.params.id)}`, {
      headers: { "User-Agent": "itdm-proxy/1.0" },
    });
    const body = await r.text();
    res.status(r.status);
    res.set("Content-Type", r.headers.get("content-type") || "application/json");
    res.send(body);
  } catch (e) {
    res.status(502).json({ error: "Upstream error", detail: String(e?.message || e) });
  }
});

// (Add POST/PUT/DELETE similarly when you’re ready)

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Proxy listening on ${PORT}`));
