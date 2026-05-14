import { beforeEach, describe, expect, it, vi } from "vitest";

const { prisma } = vi.hoisted(() => ({
  prisma: {
    event: {
      findUnique: vi.fn(),
    },
    ticket: {
      count: vi.fn(),
      create: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      aggregate: vi.fn(),
    },
  },
}));

vi.mock("@/lib/db", () => ({ prisma }));

import {
  calculateTicketPrice,
  cancelTicket,
  checkInTicket,
  createTicket,
  getEventTicketStats,
} from "@/lib/tickets";

describe("tickets", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("applies the student discount server-side", () => {
    expect(calculateTicketPrice(25, "student")).toBe(20);
    expect(calculateTicketPrice(25, "general")).toBe(25);
  });

  it("throws when the event does not exist", async () => {
    prisma.event.findUnique.mockResolvedValue(null);

    await expect(
      createTicket({ eventId: "evt-missing", name: "Mario", email: "mario@example.com" }),
    ).rejects.toThrow("Evento non trovato.");
  });

  it("blocks ticket creation when capacity is full", async () => {
    prisma.event.findUnique.mockResolvedValue({ id: "evt-1", price: 12, capacity: 2 });
    prisma.ticket.count.mockResolvedValue(2);

    await expect(
      createTicket({ eventId: "evt-1", name: "Mario", email: "mario@example.com" }),
    ).rejects.toThrow("Evento al completo. Nessun posto disponibile.");
  });

  it("creates a discounted student ticket", async () => {
    prisma.event.findUnique.mockResolvedValue({ id: "evt-1", price: 25, capacity: null });
    prisma.ticket.create.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({ id: "ticket-1", ...data }));

    const ticket = await createTicket({
      eventId: "evt-1",
      userId: "user-1",
      name: "Giulia",
      email: "giulia@example.com",
      type: "student",
    });

    expect(prisma.ticket.create).toHaveBeenCalled();
    expect(ticket.price).toBe(20);
    expect(ticket.type).toBe("student");
  });

  it("checks in an active ticket", async () => {
    prisma.ticket.findUnique.mockResolvedValue({
      id: "ticket-1",
      qrCode: "QR-123",
      status: "active",
      checkedIn: false,
    });
    prisma.ticket.update.mockResolvedValue({ id: "ticket-1", status: "used", checkedIn: true });

    const ticket = await checkInTicket("QR-123");

    expect(prisma.ticket.update).toHaveBeenCalledWith({
      where: { qrCode: "QR-123" },
      data: expect.objectContaining({ status: "used", checkedIn: true }),
    });
    expect(ticket.status).toBe("used");
  });

  it("prevents cancelling another user's ticket", async () => {
    prisma.ticket.findUnique.mockResolvedValue({
      id: "ticket-1",
      userId: "owner-1",
      checkedIn: false,
    });

    await expect(cancelTicket("ticket-1", "other-user")).rejects.toThrow("Non autorizzato.");
  });

  it("aggregates event ticket statistics", async () => {
    prisma.ticket.count
      .mockResolvedValueOnce(10)
      .mockResolvedValueOnce(7)
      .mockResolvedValueOnce(2)
      .mockResolvedValueOnce(1);
    prisma.ticket.aggregate.mockResolvedValue({ _sum: { price: 84 } });

    const stats = await getEventTicketStats("evt-1");

    expect(stats).toEqual({ total: 10, active: 7, used: 2, cancelled: 1, revenue: 84 });
  });
});
