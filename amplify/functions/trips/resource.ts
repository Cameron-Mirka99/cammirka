import { defineFunction } from "@aws-amplify/backend";

export const trips = defineFunction({
  name: "trips",
  entry: "./handler.ts",
});
