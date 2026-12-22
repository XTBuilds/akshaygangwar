export type TelegramCommandClass = "public" | "moderator" | "owner";

const OWNER_COMMANDS = new Set([
  "settings",
  "antispam",
  "antiflood",
  "filter",
  "setrules",
  "broadcast",
  "owner",
]);

const MODERATOR_COMMANDS = new Set([
  "ban",
  "unban",
  "kick",
  "mute",
  "unmute",
  "warn",
  "warnings",
  "resetwarns",
  "purge",
  "promote",
  "demote",
  "logs",
  "lock",
  "unlock",
]);

export function isConfiguredTelegramOwner(actorId: number | null | undefined, ownerId: number) {
  return typeof actorId === "number" && Number.isSafeInteger(actorId) && actorId === ownerId;
}

export function classifyTelegramCommand(command: string): TelegramCommandClass {
  const normalized = command.trim().replace(/^\//, "").split("@")[0]?.toLowerCase() ?? "";
  if (OWNER_COMMANDS.has(normalized)) return "owner";
  if (MODERATOR_COMMANDS.has(normalized)) return "moderator";
  return "public";
}

export type TelegramMemberAccess = {
  status?: string;
  can_delete_messages?: boolean;
  can_restrict_members?: boolean;
  can_promote_members?: boolean;
};

export function isTelegramGroupAdmin(member: TelegramMemberAccess | null | undefined) {
  return member?.status === "creator" || member?.status === "administrator";
}

export function hasTelegramAdminPermission(command: string, member: TelegramMemberAccess | null | undefined) {
  if (!isTelegramGroupAdmin(member)) return false;
  if (member?.status === "creator") return true;

  switch (command.trim().replace(/^\//, "").split("@")[0]?.toLowerCase()) {
    case "ban": case "unban": case "kick": case "mute": case "unmute": case "warn":
    case "warnings": case "resetwarns": case "lock": case "unlock":
      return member?.can_restrict_members === true;
    case "promote": case "demote":
      return member?.can_promote_members === true;
    case "purge":
      return member?.can_delete_messages === true;
    default:
      return true;
  }
}

export function isTelegramCommandAllowed(input: {
  command: string;
  actorId: number | null | undefined;
  ownerId: number;
  groupAdmin: boolean;
  groupAdminCanPerform?: boolean;
  commandPermission?: "owner" | "admins";
}) {
  const access = classifyTelegramCommand(input.command);
  if (access === "public") return true;
  if (access === "owner") return isConfiguredTelegramOwner(input.actorId, input.ownerId);
  if (input.commandPermission === "owner") return isConfiguredTelegramOwner(input.actorId, input.ownerId);
  return (input.groupAdmin && (input.groupAdminCanPerform ?? true)) || isConfiguredTelegramOwner(input.actorId, input.ownerId);
}
