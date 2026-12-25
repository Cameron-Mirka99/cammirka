import { defineFunction } from "@aws-amplify/backend";

export const updateTagCatalog = defineFunction({
  name: "updateTagCatalog",
  entry: "./handler.ts",
  // Renaming or deleting a tag rewrites every photo that has it.
  timeoutSeconds: 29,
});
