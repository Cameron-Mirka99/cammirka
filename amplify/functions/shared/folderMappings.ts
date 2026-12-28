/**
 * Finds users whose `custom:folderId` attribute has no membership row. Used
 * by both the folder-user backfill and the maintenance status check, so the
 * warning and the job always agree on what is missing.
 */
import { CognitoIdentityProviderClient, ListUsersCommand } from "@aws-sdk/client-cognito-identity-provider";
import { scanAll } from "./scanAll.js";

const cognito = new CognitoIdentityProviderClient({});

export type FolderMapping = { folderId: string; username: string };

export type MappingTables = { folders: string; folderUsers: string; banned: string };

const rowId = ({ folderId, username }: Record<string, unknown>) => `${folderId}\n${username}`;

/**
 * Picks the mappings the backfill should write. Skips existing rows, banned
 * users (removing a user keeps their attribute, so writing the row again
 * would restore their access) and folders that have been deleted.
 */
export function selectMissingMappings(
  wanted: FolderMapping[],
  existing: Record<string, unknown>[],
  banned: Record<string, unknown>[],
  folders: Record<string, unknown>[],
) {
  const skip = new Set([...existing, ...banned].map(rowId));
  const folderIds = new Set(folders.map((folder) => folder.folderId));
  return wanted.filter((mapping) => folderIds.has(mapping.folderId) && !skip.has(rowId(mapping)));
}

/** Lists every Cognito user that carries a folder attribute. */
async function listAttributeMappings(userPoolId: string) {
  const mappings: FolderMapping[] = [];
  let scanned = 0;
  let paginationToken: string | undefined;

  do {
    const page = await cognito.send(
      new ListUsersCommand({ UserPoolId: userPoolId, Limit: 60, PaginationToken: paginationToken }),
    );
    for (const user of page.Users ?? []) {
      scanned += 1;
      const folderId = user.Attributes?.find((attr) => attr.Name === "custom:folderId")?.Value;
      if (user.Username && folderId) mappings.push({ folderId, username: user.Username });
    }
    paginationToken = page.PaginationToken;
  } while (paginationToken);

  return { scanned, mappings };
}

/** Returns the missing mappings and the number of users looked at. */
export async function findMissingMappings(userPoolId: string, tables: MappingTables) {
  const [{ scanned, mappings }, existing, banned, folders] = await Promise.all([
    listAttributeMappings(userPoolId),
    scanAll({ TableName: tables.folderUsers, ProjectionExpression: "folderId, username" }),
    scanAll({ TableName: tables.banned, ProjectionExpression: "folderId, username" }),
    scanAll({ TableName: tables.folders, ProjectionExpression: "folderId" }),
  ]);
  return { scanned, missing: selectMissingMappings(mappings, existing, banned, folders) };
}
