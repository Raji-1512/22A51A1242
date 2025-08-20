import React, { useEffect, useMemo, useState } from "react";
import { Alert, Button, Card, CardContent, Stack, Typography } from "@mui/material";
import URLForm from "../components/URLForm";
import URLCard from "../components/URLCard";
import { isValidMinutes, isValidShortcode, isValidUrl, generateCode } from "../utils/validators";
import { Log } from "../utils/logger";
import { useAuth } from "../context/AuthContext";

function loadAll() {
  const raw = localStorage.getItem("urls");
  return raw ? JSON.parse(raw) : [];
}

function saveAll(data) {
  localStorage.setItem("urls", JSON.stringify(data));
}

export default function ShortenerPage() {
  const { ready } = useAuth();
  const [rows, setRows] = useState([{ id: 1, longUrl: "", validity: "", shortcode: "" }]);
  const [error, setError] = useState("");
  const [items, setItems] = useState(loadAll());

  useEffect(() => {
    // cleanup expired on load
    const now = Date.now();
    const pruned = items.map(x => x).filter(x => x.expiresAt > now);
    if (pruned.length !== items.length) {
      setItems(pruned);
      saveAll(pruned);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const canAddMore = useMemo(() => rows.length < 5, [rows.length]);

  const onChangeRow = (idx, patch) => {
    const next = rows.map((r, i) => (i === idx ? { ...r, ...patch } : r));
    setRows(next);
  };

  const onRemoveRow = (idx) => {
    if (rows.length === 1) return;
    const next = rows.filter((_, i) => i !== idx);
    setRows(next);
  };

  const addRow = () => {
    if (!canAddMore) return;
    const nextId = Math.max(...rows.map(r => r.id)) + 1;
    setRows([...rows, { id: nextId, longUrl: "", validity: "", shortcode: "" }]);
  };

  const handleShorten = async () => {
    setError("");
    if (!ready) { setError("Auth not ready yet. Please wait a moment."); return; }

    // client-side validation
    for (const r of rows) {
      if (!isValidUrl(r.longUrl)) {
        setError("One or more URLs are invalid.");
        await Log("frontend", "error", "page", "Invalid URL in input");
        return;
      }
      if (!isValidMinutes(r.validity)) {
        setError("Validity must be a positive integer (minutes).");
        await Log("frontend", "warn", "page", "Invalid validity minutes");
        return;
      }
      if (!isValidShortcode(r.shortcode)) {
        setError("Shortcode must be alphanumeric (3–16).");
        await Log("frontend", "warn", "page", "Invalid shortcode pattern");
        return;
      }
    }

    const data = loadAll();
    const codes = new Set(data.map(d => d.shortCode));

    const created = [];
    for (const r of rows) {
      let code = r.shortcode || generateCode(6);
      let attempts = 0;
      while (codes.has(code) && attempts < 5) {
        // collision → regenerate
        await Log("frontend", "warn", "utils", `Shortcode collision: ${code}`);
        code = generateCode(6);
        attempts++;
      }
      if (codes.has(code)) {
        setError(`Could not generate unique shortcode for ${r.longUrl}`);
        await Log("frontend", "error", "page", "Failed to resolve shortcode collision after retries");
        return;
      }

      const createdAt = Date.now();
      const minutes = r.validity ? Number(r.validity) : 30; // default 30 mins
      const expiresAt = createdAt + minutes * 60 * 1000;

      const entry = {
        longUrl: r.longUrl,
        shortCode: code,
        createdAt,
        expiresAt,
        clicks: []
      };

      data.push(entry);
      codes.add(code);
      created.push(entry);
      await Log("frontend", "info", "page", `Short URL created for ${r.longUrl} as ${code}`);
    }

    saveAll(data);
    setItems(data);
  };

  return (
    <Stack spacing={2}>
      <Card variant="outlined">
        <CardContent>
          <Typography variant="h5" gutterBottom>URL Shortener</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Add up to 5 URLs. Validity defaults to 30 minutes if left blank. Optional custom shortcode must be unique & alphanumeric.
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <URLForm rows={rows} onChange={onChangeRow} onRemove={onRemoveRow} />

          <Stack direction="row" spacing={2} sx={{ mt: 1 }}>
            <Button variant="outlined" disabled={!canAddMore} onClick={addRow}>
              Add Row
            </Button>
            <Button variant="contained" onClick={handleShorten}>
              Shorten
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <div>
        <Typography variant="h6" sx={{ mb: 1 }}>Your Short Links</Typography>
        {items.length === 0 && (
          <Typography color="text.secondary">No links yet.</Typography>
        )}
        {items.map((it) => (
          <URLCard key={it.shortCode} item={it} />
        ))}
      </div>
    </Stack>
  );
}
