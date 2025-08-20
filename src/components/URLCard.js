import React from "react";
import { Card, CardContent, Typography, Stack, Chip, Link as MuiLink } from "@mui/material";

export default function URLCard({ item }) {
  const base = "http://localhost:3000";
  const shortHref = `${base}/${item.shortCode}`;

  const expired = Date.now() > item.expiresAt;

  return (
    <Card variant="outlined" sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="subtitle2" gutterBottom color="text.secondary">
          Original
        </Typography>
        <MuiLink href={item.longUrl} target="_blank" rel="noreferrer">
          {item.longUrl}
        </MuiLink>

        <Typography variant="subtitle2" sx={{ mt: 2 }} color="text.secondary">
          Short
        </Typography>
        <MuiLink href={shortHref} target="_blank" rel="noreferrer" underline="hover">
          {shortHref}
        </MuiLink>

        <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: "wrap" }}>
          <Chip label={`Created: ${new Date(item.createdAt).toLocaleString()}`} />
          <Chip
            label={`Expires: ${new Date(item.expiresAt).toLocaleString()}`}
            color={expired ? "error" : "default"}
          />
          <Chip label={`Clicks: ${item.clicks.length}`} />
        </Stack>
      </CardContent>
    </Card>
  );
}
