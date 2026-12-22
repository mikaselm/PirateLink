import type { CapacitorConfig } from "@capacitor/cli";

// Android wrapper for PirateLink. The app inside is the same web build; it talks to the
// PirateLink server at the address set in VITE_API_BASE when it was built.
const config: CapacitorConfig = {
  appId: "com.mikassa.piratelink",
  appName: "PirateLink",
  webDir: "dist",
  android: { backgroundColor: "#3b2a17" },
};

export default config;
