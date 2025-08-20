import React from "react";
import { Box, Grid, TextField, IconButton, Tooltip } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";

export default function URLForm({ rows, onChange, onRemove }) {
  return (
    <Box>
      {rows.map((row, idx) => (
        <Grid container spacing={2} key={row.id} alignItems="center" sx={{ mb: 1 }}>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Original Long URL"
              placeholder="https://example.com/very/long/link"
              fullWidth
              value={row.longUrl}
              onChange={(e) => onChange(idx, { longUrl: e.target.value })}
            />
          </Grid>
          <Grid item xs={6} sm={2}>
            <TextField
              label="Validity (min)"
              type="number"
              inputProps={{ min: 1 }}
              fullWidth
              value={row.validity}
              onChange={(e) => onChange(idx, { validity: e.target.value })}
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <TextField
              label="Custom Shortcode (optional)"
              placeholder="e.g., myLink1"
              fullWidth
              value={row.shortcode}
              onChange={(e) => onChange(idx, { shortcode: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={1} textAlign="right">
            <Tooltip title="Remove row">
              <span>
                <IconButton
                  aria-label="remove"
                  onClick={() => onRemove(idx)}
                  disabled={rows.length === 1}
                >
                  <DeleteIcon />
                </IconButton>
              </span>
            </Tooltip>
          </Grid>
        </Grid>
      ))}
    </Box>
  );
}
