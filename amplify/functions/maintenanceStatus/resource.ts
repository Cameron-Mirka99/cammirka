import { defineFunction } from "@aws-amplify/backend";

export const maintenanceStatus = defineFunction({
  name: "maintenanceStatus",
  entry: "./handler.ts",
  // Lists the whole bucket and scans several tables; stays under API
  // Gateway's hard 29s integration timeout.
  timeoutSeconds: 25,
  memoryMB: 512,
});
