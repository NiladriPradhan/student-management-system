// StudentSettings.tsx
import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Paper,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import {
  Notifications as NotificationsIcon,
  Palette as PaletteIcon,
  Security as SecurityIcon,
} from "@mui/icons-material";
import { changePassword, getProfile } from "../../services/auth.service";

type StudentSettings = {
  emailNotifications: boolean;
  smsNotifications: boolean;
  darkMode: boolean;
  twoFactorAuth: boolean;
};

const defaults: StudentSettings = {
  emailNotifications: true,
  smsNotifications: false,
  darkMode: false,
  twoFactorAuth: false,
};

export default function StudentSettings() {
  const [settings, setSettings] = useState<StudentSettings>(defaults);
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [passwordDialog, setPasswordDialog] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const response = await getProfile();
        if (!mounted) return;

        setProfileName(response.data.name || response.data.username || "Student");
        setProfileEmail(response.data.email || "");

        const storageKey = `student-settings-${response.data.id}`;
        const saved = localStorage.getItem(storageKey);
        const loaded = saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
        setSettings(loaded);
        localStorage.setItem("theme-mode", loaded.darkMode ? "dark" : "light");
        document.documentElement.dataset.theme = loaded.darkMode ? "dark" : "light";
        window.dispatchEvent(new Event("student-theme-changed"));
      } catch (err: any) {
        if (mounted) setError(err?.message || "Failed to load settings");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const toggleSetting = (field: keyof StudentSettings) => (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const updated = { ...settings, [field]: event.target.checked };
    setSettings(updated);
    if (field === "darkMode") {
      const mode = updated.darkMode ? "dark" : "light";
      localStorage.setItem("theme-mode", mode);
      document.documentElement.dataset.theme = mode;
      window.dispatchEvent(new Event("student-theme-changed"));
    }
  };

  const saveSettings = () => {
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const storedProfile = localStorage.getItem("user");
      let userId = profileEmail || "unknown";
      if (storedProfile) {
        try {
          userId = String(JSON.parse(storedProfile).id || userId);
        } catch {
          // Keep the profile email fallback.
        }
      }

      localStorage.setItem(`student-settings-${userId}`, JSON.stringify(settings));
      localStorage.setItem("theme-mode", settings.darkMode ? "dark" : "light");
      window.dispatchEvent(new Event("student-theme-changed"));
      setSuccess("Settings saved successfully.");
    } catch {
      setError("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    setError(null);
    setSuccess(null);

    if (!passwords.currentPassword || !passwords.newPassword) {
      setError("Enter both your current password and new password.");
      return;
    }

    if (passwords.newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    setPasswordSaving(true);
    try {
      await changePassword(passwords.currentPassword, passwords.newPassword);
      setPasswordDialog(false);
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setSuccess("Password changed successfully.");
    } catch (err: any) {
      setError(err?.message || "Failed to change password");
    } finally {
      setPasswordSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" fontWeight={600} gutterBottom>
        Settings
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      <Paper sx={{ p: 3, borderRadius: 3, boxShadow: 2 }}>
        <Alert severity="info" sx={{ mb: 3 }}>
          Preferences for {profileName} ({profileEmail}).
        </Alert>

        <Typography variant="h6" fontWeight={600} gutterBottom>
          <NotificationsIcon sx={{ mr: 1, verticalAlign: "middle" }} />
          Notification Preferences
        </Typography>
        <Box sx={{ ml: 4, mb: 3 }}>
          <FormControlLabel
            control={<Switch checked={settings.emailNotifications} onChange={toggleSetting("emailNotifications")} />}
            label="Email Notifications"
          />
          <FormControlLabel
            control={<Switch checked={settings.smsNotifications} onChange={toggleSetting("smsNotifications")} />}
            label="SMS Notifications"
          />
        </Box>

        <Divider sx={{ my: 3 }} />

        <Typography variant="h6" fontWeight={600} gutterBottom>
          <SecurityIcon sx={{ mr: 1, verticalAlign: "middle" }} />
          Security Settings
        </Typography>
        <Box sx={{ ml: 4, mb: 3 }}>
          <FormControlLabel
            control={<Switch checked={settings.twoFactorAuth} onChange={toggleSetting("twoFactorAuth")} />}
            label="Two-Factor Authentication"
          />
          <Box>
            <Button variant="outlined" sx={{ mt: 2 }} onClick={() => setPasswordDialog(true)}>
              Change Password
            </Button>
          </Box>
        </Box>

        <Divider sx={{ my: 3 }} />

        <Typography variant="h6" fontWeight={600} gutterBottom>
          <PaletteIcon sx={{ mr: 1, verticalAlign: "middle" }} />
          Appearance
        </Typography>
        <Box sx={{ ml: 4, mb: 3 }}>
          <FormControlLabel
            control={<Switch checked={settings.darkMode} onChange={toggleSetting("darkMode")} />}
            label="Dark Mode"
          />
        </Box>

        <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
          <Button variant="contained" onClick={saveSettings} disabled={saving}>
            {saving ? "Saving..." : "Save Settings"}
          </Button>
        </Box>
      </Paper>

      <Dialog open={passwordDialog} onClose={() => !passwordSaving && setPasswordDialog(false)} fullWidth maxWidth="sm">
        <DialogTitle>Change Password</DialogTitle>
        <DialogContent sx={{ pt: "12px !important" }}>
          <TextField
            fullWidth
            type="password"
            label="Current Password"
            margin="normal"
            value={passwords.currentPassword}
            onChange={(event) => setPasswords((current) => ({ ...current, currentPassword: event.target.value }))}
          />
          <TextField
            fullWidth
            type="password"
            label="New Password"
            margin="normal"
            value={passwords.newPassword}
            onChange={(event) => setPasswords((current) => ({ ...current, newPassword: event.target.value }))}
          />
          <TextField
            fullWidth
            type="password"
            label="Confirm New Password"
            margin="normal"
            value={passwords.confirmPassword}
            onChange={(event) => setPasswords((current) => ({ ...current, confirmPassword: event.target.value }))}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPasswordDialog(false)} disabled={passwordSaving}>Cancel</Button>
          <Button variant="contained" onClick={handlePasswordChange} disabled={passwordSaving}>
            {passwordSaving ? "Changing..." : "Change Password"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
