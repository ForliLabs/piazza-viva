import { describe, expect, it } from "vitest";

import { filterPaletteCommands, getPaletteCommands } from "@/lib/command-palette";

describe("command palette commands", () => {
  it("returns public commands for signed-out visitors", () => {
    const commands = getPaletteCommands({ isAuthenticated: false, userRole: null });
    expect(commands.some((command) => command.id === "login")).toBe(true);
    expect(commands.some((command) => command.id === "register")).toBe(true);
    expect(commands.some((command) => command.id === "profile")).toBe(false);
  });

  it("includes organizer and admin destinations when allowed", () => {
    const organizerCommands = getPaletteCommands({ isAuthenticated: true, userRole: "organizer" });
    const adminCommands = getPaletteCommands({ isAuthenticated: true, userRole: "admin" });

    expect(organizerCommands.some((command) => command.id === "dashboard")).toBe(true);
    expect(adminCommands.some((command) => command.id === "admin")).toBe(true);
  });

  it("filters and prioritizes matching commands", () => {
    const commands = getPaletteCommands({ isAuthenticated: true, userRole: "organizer" });
    const filtered = filterPaletteCommands(commands, "dash");

    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered[0]?.id).toBe("dashboard");
    expect(filtered.every((command) => `${command.label} ${command.description} ${command.keywords.join(" ")}`.toLowerCase().includes("dash"))).toBe(true);
  });
});
