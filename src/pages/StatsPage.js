import React, { useEffect, useState } from "react";
import {
  Card, CardContent, Typography, Table, TableHead, TableRow, TableCell,
  TableBody, Collapse, IconButton, Box, Chip
} from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import { Log } from "../utils/logger";

function loadAll() {
  const raw = localStorage.getItem("urls");
  return raw ? JSON.parse(raw) : [];
}

function Row({ item }) {
  const [open, setOpen] = useState(false);
  const expired = Date.now() > item.expiresAt;
  const shortUrl = `http://localhost:3000/${item.shortCode}`;

  return (
    <>
      <TableRow>
        <TableCell>
          <IconButton size="small" onClick={() => setOpen(!open)}>
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell>{shortUrl}</TableCell>
        <TableCell>{new Date(item.createdAt).toLocaleString()}</TableCell>
        <TableCell>
          <Chip
            label={new Date(item.expiresAt).toLocaleString()}
            color={expired ? "error" : "default"}
            variant="outlined"
          />
        </TableCell>
        <TableCell>{item.clicks.length}</TableCell>
      </TableRow>
      <TableRow>
        <TableCell colSpan={5} sx={{ p: 0, border: 0 }}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ m: 2 }}>
              <Typography variant="subtitle2" gutterBottom>Click Details</Typography>
              {item.clicks.length === 0 ? (
                <Typography color="text.secondary">No clicks yet.</Typography>
              ) : (
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>#</TableCell>
                      <TableCell>Timestamp</TableCell>
                      <TableCell>Source</TableCell>
                      <TableCell>Location</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {item.clicks.map((c, i) => (
                      <TableRow key={i}>
                        <TableCell>{i + 1}</TableCell>
                        <TableCell>{new Date(c.timestamp).toLocaleString()}</TableCell>
                        <TableCell>{c.source || "direct"}</TableCell>
                        <TableCell>{c.location || "unknown"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
}

export default function StatsPage() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    setItems(loadAll());
    Log("frontend", "info", "page", "Loaded statistics page");
  }, []);

  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="h5" gutterBottom>URL Statistics</Typography>
        {items.length === 0 ? (
          <Typography color="text.secondary">No data available.</Typography>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell />
                <TableCell>Short URL</TableCell>
                <TableCell>Created</TableCell>
                <TableCell>Expires</TableCell>
                <TableCell>Total Clicks</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((it) => (
                <Row key={it.shortCode} item={it} />
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

