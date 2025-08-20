import React, { useEffect, useState } from "react";
import { useParams, Link as RouterLink } from "react-router-dom";
import { Alert, Button, Card, CardContent, CircularProgress, Stack, Typography } from "@mui/material";
import { Log } from "../utils/logger";

function loadAll() {
  const raw = localStorage.getItem("urls");
  return raw ? JSON.parse(raw) : [];
}

function saveAll(data) {
  localStorage.setItem("urls", JSON.stringify(data));
}

export default function RedirectPage() {
  const { shortcode } = useParams();
  const [status, setStatus] = useState("loading"); // loading | expired | missing | ready
  const [target, setTarget] = useState("");

  useEffect(() => {
    const go = async () => {
      try {
        const all = loadAll();
        const match = all.find(x => x.shortCode.toLowerCase() === String(shortcode).toLowerCase());
        if (!match) {
          setStatus("missing");
          await Log("frontend", "warn", "page", `Shortcode not found: ${shortcode}`);
          return;
        }
        if (Date.now() > match.expiresAt) {
          setStatus("expired");
          await Log("frontend", "info", "page", `Attempted to use expired shortcode: ${shortcode}`);
          return;
        }

        // Record click
        const source = document.referrer || "direct";
        let location = "unknown";
        try {
          // Attempt coarse geolocation (may require permission; fallback if denied)
          await new Promise((resolve) => {
            const timeout = setTimeout(resolve, 1500);
            if (!navigator.geolocation) return resolve();
            navigator.geolocation.getCurrentPosition(
              () => { clearTimeout(timeout); resolve(); },
              () => { clearTimeout(timeout); resolve(); },
              { enableHighAccuracy: false, timeout: 1200, maximumAge: 60000 }
            );
          });
        } catch {
          // ignore
        }

        match.clicks.push({
          timestamp: Date.now(),
          source,
          location,
        });
        saveAll(all);

        setTarget(match.longUrl);
        setStatus("ready");

        await Log("frontend", "info", "page", `Redirecting ${shortcode} -> ${match.longUrl}`);

        // perform redirect after brief delay to show message
        setTimeout(() => {
          window.location.replace(match.longUrl);
        }, 600);
      } catch (e) {
        setStatus("missing");
        await Log("frontend", "error", "page", `Redirect error: ${e.message}`);
      }
    };
    go();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shortcode]);

  if (status === "loading") {
    return (
      <Stack alignItems="center" spacing={2}>
        <CircularProgress />
        <Typography>Preparing redirect…</Typography>
      </Stack>
    );
  }

  if (status === "expired") {
    return (
      <Card>
        <CardContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            This link has expired.
          </Alert>
          <Button component={RouterLink} to="/" variant="contained">Create a new short link</Button>
        </CardContent>
      </Card>
    );
  }

  if (status === "missing") {
    return (
      <Card>
        <CardContent>
          <Alert severity="error" sx={{ mb: 2 }}>
            Short link not found.
          </Alert>
          <Button component={RouterLink} to="/" variant="contained">Go Home</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Stack spacing={2} alignItems="center">
      <Typography variant="h6">Redirecting to:</Typography>
      <Typography color="primary">{target}</Typography>
    </Stack>
  );
}
