
import { useState, useEffect, useCallback } from "react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Paper,
  Snackbar,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Avatar,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
} from "@mui/material";
import CloseIcon         from "@mui/icons-material/Close";
import SendIcon          from "@mui/icons-material/Send";
import EditIcon          from "@mui/icons-material/Edit";
import DeleteIcon        from "@mui/icons-material/Delete";
import RefreshIcon       from "@mui/icons-material/Refresh";
import PersonAddIcon     from "@mui/icons-material/PersonAdd";
import GroupIcon         from "@mui/icons-material/Group";
import CheckCircleIcon   from "@mui/icons-material/CheckCircle";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import EmailIcon         from "@mui/icons-material/Email";
import Layout            from "../components/layout"; // your existing layout wrapper

/* ─────────────────────────────────────────────────────────────
   CONFIG
   ───────────────────────────────────────────────────────────── */
// const API_BASE = "http://localhost:4000/user-management";

// Should be — reads from .env
const API_BASE = `${import.meta.env.VITE_API_BASE_URL}/user-management`;

function authHeaders() {
  const token = localStorage.getItem("accessToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const MODULES = [
  { id: 1, name: "NPS",  desc: "Net Promoter Score" },
  { id: 2, name: "CSAT", desc: "Customer Satisfaction" },
  { id: 3, name: "CES",  desc: "Customer Effort Score" },
];
const DEFAULT_NPS = "1,2,3,4,5,6,7";

/* ── API layer ────────────────────────────────────────────── */
async function api(path, opts = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...authHeaders() },
    ...opts,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    localStorage.removeItem("accessToken");
    window.location.href = "/";
    throw new Error("Session expired.");
  }
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

const A = {
  list:   ()      => api("/members"),
  invite: (b)     => api("/invite",       { method: "POST",   body: JSON.stringify(b) }),
  edit:   (id, b) => api(`/${id}`,        { method: "PUT",    body: JSON.stringify(b) }),
  remove: (id)    => api(`/${id}`,        { method: "DELETE" }),
  resend: (id)    => api(`/${id}/resend`, { method: "POST" }),
};

/* ── Helpers ──────────────────────────────────────────────── */
const fullName = (m) =>
  [m.first_name, m.last_name].filter(Boolean).join(" ").trim() || "—";

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString(undefined, {
    day: "numeric", month: "short", year: "numeric",
  }) : "—";

const moduleColor = (name) =>
  ({ NPS: "primary", CSAT: "secondary", CES: "success" }[name] || "default");

const avatarColor = (letter) => {
  const colors = ["#b9caf1", "#cebbf1", "#abe9d5", "#f0d5b6", "#f8c4c4"];
  return colors[(letter?.charCodeAt(0) || 0) % colors.length];
};

/* ─────────────────────────────────────────────────────────────
   STAT CARD
   ───────────────────────────────────────────────────────────── */
function StatCard({ icon, label, value, color }) {
  return (
    <Paper
      elevation={0}
      sx={{
        display:      "flex",
        alignItems:   "center",
        gap:          2,
        p:            2.5,
        border:       "1px solid #e5e7eb",
        borderRadius: 2,
        flex:         1,
      }}
    >
      <Box
        sx={{
          width:          44,
          height:         44,
          borderRadius:   1.5,
          display:        "flex",
          alignItems:     "center",
          justifyContent: "center",
          backgroundColor: `${color}18`,
          color,
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography variant="h5" fontWeight={700} lineHeight={1}>{value}</Typography>
        <Typography variant="caption" color="text.secondary">{label}</Typography>
      </Box>
    </Paper>
  );
}

/* ─────────────────────────────────────────────────────────────
   MEMBER FORM (shared by Invite + Edit modals)
   ───────────────────────────────────────────────────────────── */
function MemberForm({ initial, onCancel, onSubmit, busy, isEdit }) {
  const [email, setEmail] = useState(initial?.email || "");
  const [first, setFirst] = useState(initial?.first_name || "");
  const [last,  setLast]  = useState(initial?.last_name  || "");
  const [mods,  setMods]  = useState(initial?.app_ids   || [1]);
  const [err,   setErr]   = useState("");

  const toggleMod = (id) =>
    setMods((m) => m.includes(id) ? m.filter((x) => x !== id) : [...m, id].sort());

  const submit = () => {
    if (!isEdit && (!email || !email.includes("@")))
      return setErr("Enter a valid email address.");
    if (mods.length === 0)
      return setErr("Select at least one module.");
    setErr("");
    onSubmit({ email, first_name: first, last_name: last, modules: mods, nps_access_list: DEFAULT_NPS });
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>

      {/* Name row */}
      <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
        <TextField
          label="First name" size="small" fullWidth
          value={first} onChange={(e) => setFirst(e.target.value)}
          placeholder="Ajay"
        />
        <TextField
          label="Last name" size="small" fullWidth
          value={last} onChange={(e) => setLast(e.target.value)}
          placeholder="Kumar"
        />
      </Box>

      {/* Email */}
      <TextField
        label="Email address" size="small" fullWidth type="email"
        value={email}
        disabled={isEdit}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="member@company.com"
        helperText={isEdit ? "Email can't be changed — remove and re-invite" : ""}
      />

      {/* Module access */}
      <Box>
        <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
          Module access
        </Typography>
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1.5 }}>
          {MODULES.map((m) => {
            const on = mods.includes(m.id);
            return (
              <Paper
                key={m.id}
                onClick={() => toggleMod(m.id)}
                elevation={0}
                sx={{
                  p:            1.5,
                  cursor:       "pointer",
                  border:       on ? "2px solid #2563EB" : "1px solid #e5e7eb",
                  borderRadius: 1.5,
                  backgroundColor: on ? "#eff6ff" : "#fff",
                  transition:   "all 0.15s",
                  "&:hover":    { borderColor: "#2563EB" },
                }}
              >
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography variant="body2" fontWeight={600}>{m.name}</Typography>
                  {on && <CheckCircleIcon sx={{ fontSize: 16, color: "#2563EB" }} />}
                </Box>
                <Typography variant="caption" color="text.secondary">{m.desc}</Typography>
              </Paper>
            );
          })}
        </Box>
      </Box>

      {/* Error */}
      {err && (
        <Alert severity="error" sx={{ py: 0.5 }}>{err}</Alert>
      )}

      {/* Actions */}
      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5, pt: 0.5 }}>
        <Button onClick={onCancel} disabled={busy} color="inherit" size="small">
          Cancel
        </Button>
        <Button
          onClick={submit} disabled={busy} variant="contained" size="small"
          startIcon={busy ? <CircularProgress size={14} color="inherit" /> : null}
          sx={{ backgroundColor: "#2563EB", "&:hover": { backgroundColor: "#1d4ed8" } }}
        >
          {isEdit ? "Save changes" : "Send invite"}
        </Button>
      </Box>
    </Box>
  );
}

/* ─────────────────────────────────────────────────────────────
   MAIN COMPONENT
   ───────────────────────────────────────────────────────────── */
export default function UserManagement() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState("");

  const [inviteOpen, setInviteOpen] = useState(false);
  const [editing,    setEditing]    = useState(null);
  const [removing,   setRemoving]   = useState(null);
  const [busy,       setBusy]       = useState(false);

  const [snack, setSnack] = useState({ open: false, msg: "", severity: "success" });

  const notify = (msg, severity = "success") =>
    setSnack({ open: true, msg, severity });

  /* ── Load members ───────────────────────────────────────── */
  const load = useCallback(async () => {
    setLoading(true);
    setLoadErr("");
    try {
      const d = await A.list();
      setData(d);
    } catch (e) {
      setLoadErr(e.message);
      notify(e.message, "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  /* ── Guard wrapper ──────────────────────────────────────── */
  const guard = async (fn, okMsg) => {
    setBusy(true);
    try {
      const r = await fn();
      notify(okMsg || r.message || "Done");
      await load();
      return true;
    } catch (e) {
      notify(e.message, "error");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const onInvite = async (b) => {
    if (await guard(() => A.invite(b), "Invite sent successfully")) setInviteOpen(false);
  };
  const onEdit = async (b) => {
    if (await guard(() => A.edit(editing.member_id, b), "Member updated successfully")) setEditing(null);
  };
  const onRemove = async () => {
    if (await guard(() => A.remove(removing.member_id), "Member removed successfully")) setRemoving(null);
  };
  const onResend = (m) =>
    guard(() => A.resend(m.member_id), `Invite re-sent to ${m.email}`);

  const members = data?.members || [];

  return (
    <Layout>
      
      <Box
  sx={{
    p: { xs: 2, md: 4 },
    maxWidth: 1100,
    marginLeft: "auto",
    marginRight: "50px",
  }}
>

        {/* ── Page Header ── */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", mb: 3, flexWrap: "wrap", gap: 2 }}>
          <Box>
            <Typography variant="h5" fontWeight={700}>User Management</Typography>
            <Typography variant="body2" color="text.secondary">
              Invite teammates and control which modules they can access.
            </Typography>
          </Box>
          <Box sx={{ display: "flex", gap: 1.5 }}>
            <Button
              variant="outlined" size="small" startIcon={<RefreshIcon />}
              onClick={load} disabled={loading}
              sx={{ borderColor: "#e5e7eb", color: "#374151" }}
            >
              Refresh
            </Button>
            <Button
              variant="contained" size="small" startIcon={<PersonAddIcon />}
              onClick={() => setInviteOpen(true)}
              sx={{ backgroundColor: "#2563EB", "&:hover": { backgroundColor: "#1d4ed8" } }}
            >
              Invite member
            </Button>
          </Box>
        </Box>

        {/* ── Error banner ── */}
        {loadErr && (
          <Alert severity="error" sx={{ mb: 2 }}>{loadErr}</Alert>
        )}

        {/* ── Stat Cards ── */}
        <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
          <StatCard icon={<GroupIcon />}         label="Total members" value={data?.total   ?? 0} color="#2563EB" />
          <StatCard icon={<CheckCircleIcon />}   label="Active"         value={data?.active  ?? 0} color="#059669" />
          <StatCard icon={<HourglassEmptyIcon />} label="Pending"       value={data?.pending ?? 0} color="#d97706" />
        </Box>

        {/* ── Members Table ── */}
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{ border: "1px solid #e5e7eb", borderRadius: 2 }}
        >
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: "#f9fafb" }}>
                {["Member", "Modules", "Status", "Invited", "Actions"].map((h) => (
                  <TableCell
                    key={h}
                    align={h === "Actions" ? "right" : "left"}
                    sx={{ fontWeight: 600, fontSize: 12, color: "#6b7280", textTransform: "uppercase", letterSpacing: 0.5 }}
                  >
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={28} sx={{ color: "#2563EB" }} />
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      Loading members…
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : members.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                    <PersonAddIcon sx={{ fontSize: 40, color: "#d1d5db", mb: 1 }} />
                    <Typography variant="body2" color="text.secondary">
                      No members yet — invite your first teammate.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                members.map((m) => (
                  <TableRow
                    key={m.member_id}
                    hover
                    sx={{ "&:last-child td": { border: 0 } }}
                  >
                    {/* Member */}
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Avatar
                          sx={{
                            width: 36, height: 36, fontSize: 14, fontWeight: 700,
                            backgroundColor: avatarColor(m.first_name?.[0] || m.email[0]),
                          }}
                        >
                          {(m.first_name?.[0] || m.email[0]).toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight={500}>
                            {fullName(m)}
                          </Typography>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                            <EmailIcon sx={{ fontSize: 11, color: "#9ca3af" }} />
                            <Typography variant="caption" color="text.secondary">
                              {m.email}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </TableCell>

                    {/* Modules */}
                    <TableCell>
                      <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
                        {m.modules?.length
                          ? m.modules.map((n) => (
                              <Chip
                                key={n} label={n} size="small"
                                color={moduleColor(n)}
                                variant="outlined"
                                sx={{ fontSize: 11, height: 22, fontWeight: 600 }}
                              />
                            ))
                          : <Typography variant="caption" color="text.disabled">—</Typography>
                        }
                      </Box>
                    </TableCell>

                    {/* Status */}
                    <TableCell>
                      <Chip
                        label={m.status === "active" ? "Active" : "Pending"}
                        size="small"
                        icon={m.status === "active"
                          ? <CheckCircleIcon style={{ fontSize: 13 }} />
                          : <HourglassEmptyIcon style={{ fontSize: 13 }} />
                        }
                        sx={{
                          fontSize:        11,
                          height:          24,
                          fontWeight:      600,
                          backgroundColor: m.status === "active" ? "#f0fdf4" : "#fffbeb",
                          color:           m.status === "active" ? "#15803d" : "#b45309",
                          border:          `1px solid ${m.status === "active" ? "#bbf7d0" : "#fde68a"}`,
                          "& .MuiChip-icon": {
                            color: m.status === "active" ? "#15803d" : "#b45309",
                          },
                        }}
                      />
                    </TableCell>

                    {/* Invited date */}
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {fmtDate(m.invited_at)}
                      </Typography>
                    </TableCell>

                    {/* Actions */}
                    <TableCell align="right">
                      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5 }}>
                        <Tooltip title="Resend invite">
                          <span>
                            <IconButton
                              size="small" disabled={busy}
                              onClick={() => onResend(m)}
                              sx={{ color: "#6b7280", "&:hover": { color: "#2563EB", backgroundColor: "#eff6ff" } }}
                            >
                              <SendIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip title="Edit">
                          <span>
                            <IconButton
                              size="small" disabled={busy}
                              onClick={() => setEditing(m)}
                              sx={{ color: "#6b7280", "&:hover": { color: "#2563EB", backgroundColor: "#eff6ff" } }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip title="Remove">
                          <span>
                            <IconButton
                              size="small" disabled={busy}
                              onClick={() => setRemoving(m)}
                              sx={{ color: "#6b7280", "&:hover": { color: "#dc2626", backgroundColor: "#fef2f2" } }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {/* ── Invite Modal ── */}
      <Dialog
        open={inviteOpen}
        onClose={() => !busy && setInviteOpen(false)}
        maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: 2 } }}
      >
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", pb: 1 }}>
          <Box>
            <Typography fontWeight={600}>Invite a member</Typography>
            <Typography variant="caption" color="text.secondary">
              They'll receive an email link to set up their access.
            </Typography>
          </Box>
          <IconButton size="small" onClick={() => !busy && setInviteOpen(false)}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2.5 }}>
          <MemberForm
            onCancel={() => setInviteOpen(false)}
            onSubmit={onInvite}
            busy={busy}
          />
        </DialogContent>
      </Dialog>

      {/* ── Edit Modal ── */}
      <Dialog
        open={!!editing}
        onClose={() => !busy && setEditing(null)}
        maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: 2 } }}
      >
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", pb: 1 }}>
          <Box>
            <Typography fontWeight={600}>Edit member</Typography>
            <Typography variant="caption" color="text.secondary">{editing?.email}</Typography>
          </Box>
          <IconButton size="small" onClick={() => !busy && setEditing(null)}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2.5 }}>
          <MemberForm
            isEdit
            initial={editing}
            onCancel={() => setEditing(null)}
            onSubmit={onEdit}
            busy={busy}
          />
        </DialogContent>
      </Dialog>

      {/* ── Remove Confirm Modal ── */}
      <Dialog
        open={!!removing}
        onClose={() => !busy && setRemoving(null)}
        maxWidth="xs" fullWidth
        PaperProps={{ sx: { borderRadius: 2 } }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Typography fontWeight={600} color="error">Remove member?</Typography>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2 }}>
          <Typography variant="body2" color="text.secondary">
            <strong style={{ color: "#111827" }}>{removing?.email}</strong> will
            lose access immediately and all their invite links will stop working.
            You can re-invite them later.
          </Typography>
          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5, mt: 3 }}>
            <Button
              onClick={() => setRemoving(null)} disabled={busy}
              color="inherit" size="small"
            >
              Cancel
            </Button>
            <Button
              onClick={onRemove} disabled={busy} variant="contained"
              color="error" size="small"
              startIcon={busy ? <CircularProgress size={14} color="inherit" /> : null}
            >
              Remove
            </Button>
          </Box>
        </DialogContent>
      </Dialog>

      {/* ── Snackbar Toast ── */}
      <Snackbar
        open={snack.open}
        autoHideDuration={3500}
        onClose={() => setSnack((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={snack.severity}
          onClose={() => setSnack((s) => ({ ...s, open: false }))}
          sx={{ width: "100%" }}
        >
          {snack.msg}
        </Alert>
      </Snackbar>
    </Layout>
  );
}
