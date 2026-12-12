// StudentProfile.tsx
import { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import {
  Email as EmailIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  School as SchoolIcon,
} from "@mui/icons-material";
import { getProfile, updateProfile } from "../../services/auth.service";
import type { AuthUser } from "../../types/auth";

export default function StudentProfile() {
  const [student, setStudent] = useState<AuthUser | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    date_of_birth: "",
    address: "",
    course: "",
    gender: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const applyProfile = (profile: AuthUser) => {
    setStudent(profile);
    setForm({
      name: profile.name || profile.username || "",
      email: profile.email || "",
      phone: profile.phone || "",
      date_of_birth: profile.date_of_birth || "",
      address: profile.address || "",
      course: profile.course || "",
      gender: profile.gender || "",
    });
  };

  useEffect(() => {
    let mounted = true;

    const loadProfile = async () => {
      try {
        const response = await getProfile();
        if (mounted) applyProfile(response.data);
      } catch (err: any) {
        if (mounted) setError(err?.message || "Failed to load profile");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void loadProfile();
    return () => {
      mounted = false;
    };
  }, []);

  const handleChange =
    (field: keyof typeof form) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setForm((current) => ({ ...current, [field]: event.target.value }));
    };

  const cancelEdit = () => {
    if (student) applyProfile(student);
    setEditing(false);
    setError(null);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await updateProfile(form);
      applyProfile(response.data);
      setEditing(false);
      setSuccess("Profile updated successfully.");
    } catch (err: any) {
      setError(err?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!student) {
    return (
      <Alert severity={error ? "error" : "warning"}>
        {error || "No profile information available."}
      </Alert>
    );
  }

  const readOnlyProps = editing ? {} : { InputProps: { readOnly: true } };

  return (
    <Box>
      <Typography variant="h4" fontWeight={600} mb={2}>
        My Profile
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper
            sx={{ p: 3, borderRadius: 3, boxShadow: 2, textAlign: "center" }}
          >
            <Avatar
              sx={{
                width: 120,
                height: 120,
                mx: "auto",
                mb: 2,
                bgcolor: "#667eea",
              }}
            >
              <PersonIcon sx={{ fontSize: 60 }} />
            </Avatar>
            <Typography variant="h5" fontWeight={600}>
              {form.name}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Student ID:{" "}
              {student.student_id
                ? `STU-${student.student_id}`
                : "Not assigned"}
            </Typography>
            <Chip
              label="Active Student"
              color="success"
              size="small"
              sx={{ mt: 1 }}
            />
            <Divider sx={{ my: 2 }} />
            <Box sx={{ textAlign: "left" }}>
              <Box
                sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}
              >
                <EmailIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                <Typography variant="body2">{form.email}</Typography>
              </Box>
              <Box
                sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}
              >
                <PhoneIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                <Typography variant="body2">
                  {form.phone || "Not provided"}
                </Typography>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <SchoolIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                <Typography variant="body2">
                  {form.course || "No course assigned"}
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 8 }}>
          <Paper sx={{ p: 3, borderRadius: 3, boxShadow: 2 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Personal Information
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Full Name"
                  value={form.name}
                  onChange={handleChange("name")}
                  {...readOnlyProps}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Email"
                  value={form.email}
                  onChange={handleChange("email")}
                  {...readOnlyProps}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  value={form.phone}
                  onChange={handleChange("phone")}
                  {...readOnlyProps}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Date of Birth"
                  type="date"
                  value={form.date_of_birth}
                  onChange={handleChange("date_of_birth")}
                  {...readOnlyProps}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Address"
                  multiline
                  rows={2}
                  value={form.address}
                  onChange={handleChange("address")}
                  {...readOnlyProps}
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Academic Information
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Course"
                  value={form.course}
                  onChange={handleChange("course")}
                  {...readOnlyProps}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Gender"
                  value={form.gender}
                  onChange={handleChange("gender")}
                  {...readOnlyProps}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Student ID"
                  value={student.student_id ? `STU-${student.student_id}` : ""}
                  InputProps={{ readOnly: true }}
                />
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
      <Box
        sx={{
          display: "flex",
          justifyContent: "end",
          alignItems: "center",
          mt: 2,
          mb: 2,
        }}
      >
        {!editing ? (
          <Button variant="contained" onClick={() => setEditing(true)}>
            Edit Profile
          </Button>
        ) : (
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button variant="outlined" onClick={cancelEdit} disabled={saving}>
              Cancel
            </Button>
            <Button variant="contained" onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </Box>
        )}
      </Box>
    </Box>
  );
}
