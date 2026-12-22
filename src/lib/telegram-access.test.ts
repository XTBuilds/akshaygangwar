// @ts-nocheck — Bun provides this test module at runtime.
// @ts-nocheck — Bun provides this test module at runtime.
import { describe, expect, it } from "bun:test";
import {
  classifyTelegramCommand,
  hasTelegramAdminPermission,
  isConfiguredTelegramOwner,
  isTelegramGroupAdmin,
  isTelegramCommandAllowed,
} from "@/lib/telegram-access";

describe("Telegram command access", () => {
  const ownerId = 8017642813;

  it("grants owner commands only to the exact configured Telegram user ID", () => {
    expect(isConfiguredTelegramOwner(ownerId, ownerId)).toBe(true);
    expect(isConfiguredTelegramOwner(6753468481, ownerId)).toBe(false);
    expect(isTelegramCommandAllowed({ command: "settings", actorId: 12345, ownerId, groupAdmin: true })).toBe(false);
    expect(isTelegramCommandAllowed({ command: "settings", actorId: ownerId, ownerId, groupAdmin: false })).toBe(true);
  });

  it("requires a group administrator for moderation commands", () => {
    expect(isTelegramCommandAllowed({ command: "ban", actorId: 12345, ownerId, groupAdmin: false })).toBe(false);
    expect(isTelegramCommandAllowed({ command: "ban", actorId: 12345, ownerId, groupAdmin: true })).toBe(true);
    expect(isTelegramCommandAllowed({ command: "ban", actorId: 12345, ownerId, groupAdmin: true, commandPermission: "owner" })).toBe(false);
    expect(isTelegramCommandAllowed({ command: "ban", actorId: ownerId, ownerId, groupAdmin: false, commandPermission: "owner" })).toBe(true);
    expect(isTelegramCommandAllowed({ command: "ban", actorId: 12345, ownerId, groupAdmin: true, commandPermission: "owner" })).toBe(false);
    expect(isTelegramCommandAllowed({ command: "ban", actorId: ownerId, ownerId, groupAdmin: false, commandPermission: "owner" })).toBe(true);
  });

  it("requires the Telegram permission needed for each moderator action", () => {
    const adminWithoutModerationRights = { status: "administrator" };
    const restrictAdmin = { status: "administrator", can_restrict_members: true };
    const promoteAdmin = { status: "administrator", can_promote_members: true };
    const deleteAdmin = { status: "administrator", can_delete_messages: true };

    expect(isTelegramGroupAdmin(adminWithoutModerationRights)).toBe(true);
    expect(hasTelegramAdminPermission("ban", adminWithoutModerationRights)).toBe(false);
    expect(hasTelegramAdminPermission("ban", restrictAdmin)).toBe(true);
    expect(hasTelegramAdminPermission("promote", restrictAdmin)).toBe(false);
    expect(hasTelegramAdminPermission("promote", promoteAdmin)).toBe(true);
    expect(hasTelegramAdminPermission("purge", deleteAdmin)).toBe(true);
    expect(hasTelegramAdminPermission("purge", adminWithoutModerationRights)).toBe(false);
    expect(hasTelegramAdminPermission("ban", { status: "creator" })).toBe(true);
    expect(isTelegramCommandAllowed({ command: "ban", actorId: 12345, ownerId, groupAdmin: true, groupAdminCanPerform: false })).toBe(false);
  });

  it("keeps help public and classifies owner-only configuration commands", () => {
    expect(classifyTelegramCommand("/help")).toBe("public");
    expect(classifyTelegramCommand("/antiflood@GITXTROBOT")).toBe("owner");
    expect(classifyTelegramCommand("/logs")).toBe("moderator");
  });
});