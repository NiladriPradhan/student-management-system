import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import {
  Language as LanguageIcon,
  Notifications as NotificationsIcon,
  Palette as PaletteIcon,
  Save as SaveIcon,
  Security as SecurityIcon,
  Settings as SettingsIcon,
} from "@mui/icons-material";
import { getProfile } from "../../services/auth.service";

type Section = "general" | "security" | "notifications" | "localization";

const defaultSettings = {
  siteName: "Student Management System",
  adminEmail: "admin@school.com",
  timezone: "UTC+5:30",
  dateFormat: "DD/MM/YYYY",
  emailNotifications: true,
  smsNotifications: false,
  pushNotifications: true,
  darkMode: localStorage.getItem("theme-mode") === "dark",
  twoFactorAuth: true,
  loginAlerts: true,
  sessionTimeout: 30,
  language: "English",
};

export default function Settings() {
  const [activeSection, setActiveSection] = useState<Section>("general");
  const [settings, setSettings] = useState(defaultSettings);
  const [savedSettings, setSavedSettings] = useState(defaultSettings);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const loadSettings = async () => {
      try {
        const response = await getProfile();
        const profileEmail = response.data.email || "";
        const stored = localStorage.getItem("admin-settings");
        const loaded = stored
          ? { ...defaultSettings, ...JSON.parse(stored), adminEmail: profileEmail || defaultSettings.adminEmail }
          : { ...defaultSettings, adminEmail: profileEmail || defaultSettings.adminEmail };

        if (mounted) {
          setSettings(loaded);
          setSavedSettings(loaded);
        }
      } catch (err: any) {
        if (mounted) setError(err?.message || "Failed to load admin settings");
      }
    };

    void loadSettings();
    return () => {
      mounted = false;
    };
  }, []);

  const handleChange = (field: string) => (event: any) => {
    setSettings((current) => ({
      ...current,
      [field]: event.target.value,
    }));
  };

  const handleToggle = (field: keyof typeof settings) => (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const checked = event.target.checked;

    setSettings((current) => {
      const updated = { ...current, [field]: checked };

      if (field === "darkMode") {
        const mode = checked ? "dark" : "light";
        localStorage.setItem("theme-mode", mode);
        document.documentElement.dataset.theme = mode;
        window.dispatchEvent(new Event("student-theme-changed"));
      }

      return updated;
    });
  };

  const handleSave = () => {
    try {
      localStorage.setItem("admin-settings", JSON.stringify(settings));
      localStorage.setItem("theme-mode", settings.darkMode ? "dark" : "light");
      document.documentElement.dataset.theme = settings.darkMode ? "dark" : "light";
      window.dispatchEvent(new Event("student-theme-changed"));
      setSavedSettings(settings);
      setSuccess("Settings saved successfully.");
      setError(null);
    } catch {
      setError("Failed to save settings.");
      setSuccess(null);
    }
  };

  const handleCancel = () => {
    setSettings(savedSettings);
    const mode = savedSettings.darkMode ? "dark" : "light";
    localStorage.setItem("theme-mode", mode);
    document.documentElement.dataset.theme = mode;
    window.dispatchEvent(new Event("student-theme-changed"));
    setSuccess(null);
    setError(null);
  };

  const menuItems: Array<{ id: Section; label: string; icon: React.ReactNode }> = [
    { id: "general", label: "General Settings", icon: <PaletteIcon /> },
    { id: "security", label: "Security", icon: <SecurityIcon /> },
    { id: "notifications", label: "Notifications", icon: <NotificationsIcon /> },
    { id: "localization", label: "Localization", icon: <LanguageIcon /> },
  ];

  return (
    <Box>
      <Typography variant="h4" fontWeight={600} gutterBottom>
        System Settings
      </Typography>

      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                <SettingsIcon />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Settings Menu
                </Typography>
              </Box>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {menuItems.map((item) => (
                  <Button
                    key={item.id}
                    variant={activeSection === item.id ? "contained" : "outlined"}
                    startIcon={item.icon}
                    fullWidth
                    onClick={() => {
                      setActiveSection(item.id);
                      setSuccess(null);
                      setError(null);
                    }}
                  >
                    {item.label}
                  </Button>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 8 }}>
          <Paper sx={{ p: 3, borderRadius: 3, boxShadow: 2 }}>
            {activeSection === "general" && (
              <>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  General Settings
                </Typography>
                <Alert severity="info" sx={{ mb: 3 }}>
                  Configure general system and appearance settings.
                </Alert>
                <Grid container spacing={3}>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label="Site Name"
                      value={settings.siteName}
                      onChange={handleChange("siteName")}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      fullWidth
                      label="Admin Email"
                      type="email"
                      value={settings.adminEmail}
                      onChange={handleChange("adminEmail")}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      fullWidth
                      label="Timezone"
                      value={settings.timezone}
                      onChange={handleChange("timezone")}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <Divider sx={{ my: 1 }} />
                    <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
                      Appearance
                    </Typography>
                    <FormControlLabel
                      control={<Switch checked={settings.darkMode} onChange={handleToggle("darkMode")} />}
                      label="Dark Mode"
                    />
                  </Grid>
                </Grid>
              </>
            )}

            {activeSection === "security" && (
              <>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Security Settings
                </Typography>
                <Alert severity="info" sx={{ mb: 3 }}>
                  Manage administrator account protection settings.
                </Alert>
                <FormControlLabel
                  control={<Switch checked={settings.twoFactorAuth} onChange={handleToggle("twoFactorAuth")} />}
                  label="Two-Factor Authentication"
                />
                <Box>
                  <FormControlLabel
                    control={<Switch checked={settings.loginAlerts} onChange={handleToggle("loginAlerts")} />}
                    label="Login Alerts"
                  />
                </Box>
                <Box sx={{ mt: 2, maxWidth: 300 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Session Timeout (minutes)"
                    value={settings.sessionTimeout}
                    onChange={handleChange("sessionTimeout")}
                    inputProps={{ min: 5, max: 480 }}
                  />
                </Box>
              </>
            )}

            {activeSection === "notifications" && (
              <>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Notification Settings
                </Typography>
                <Alert severity="info" sx={{ mb: 3 }}>
                  Choose how administrator notifications are delivered.
                </Alert>
                <Box>
                  <FormControlLabel
                    control={<Switch checked={settings.emailNotifications} onChange={handleToggle("emailNotifications")} />}
                    label="Email Notifications"
                  />
                </Box>
                <Box>
                  <FormControlLabel
                    control={<Switch checked={settings.smsNotifications} onChange={handleToggle("smsNotifications")} />}
                    label="SMS Notifications"
                  />
                </Box>
                <Box>
                  <FormControlLabel
                    control={<Switch checked={settings.pushNotifications} onChange={handleToggle("pushNotifications")} />}
                    label="Browser Push Notifications"
                  />
                </Box>
              </>
            )}

            {activeSection === "localization" && (
              <>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Localization
                </Typography>
                <Alert severity="info" sx={{ mb: 3 }}>
                  Configure language and date display preferences.
                </Alert>
                <Grid container spacing={3}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <FormControl fullWidth>
                      <InputLabel>Language</InputLabel>
                      <Select
                        label="Language"
                        value={settings.language}
                        onChange={handleChange("language")}
                      >
                        <MenuItem value="English">English</MenuItem>
                        <MenuItem value="Hindi">Hindi</MenuItem>
                        <MenuItem value="Bengali">Bengali</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <FormControl fullWidth>
                      <InputLabel>Date Format</InputLabel>
                      <Select
                        label="Date Format"
                        value={settings.dateFormat}
                        onChange={handleChange("dateFormat")}
                      >
                        <MenuItem value="DD/MM/YYYY">DD/MM/YYYY</MenuItem>
                        <MenuItem value="MM/DD/YYYY">MM/DD/YYYY</MenuItem>
                        <MenuItem value="YYYY-MM-DD">YYYY-MM-DD</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      fullWidth
                      label="Timezone"
                      value={settings.timezone}
                      onChange={handleChange("timezone")}
                    />
                  </Grid>
                </Grid>
              </>
            )}

            <Divider sx={{ my: 3 }} />
            <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
              <Button variant="outlined" onClick={handleCancel}>Cancel</Button>
              <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave}>
                Save Changes
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
