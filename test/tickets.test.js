import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  tickets,
  NOW,
  sortByPriority,
  groupByStatus,
  isDueToday,
  isOverdue,
  summarizeTickets,
  filterTickets
} from "../src/tickets.js";

describe("sortByPriority", () => {
  it("sorts urgent before high before normal", () => {
    const input = [
      { priority: "normal", id: "a" },
      { priority: "urgent", id: "b" },
      { priority: "high", id: "c" }
    ];
    const sorted = sortByPriority(input);
    assert.deepEqual(
      sorted.map((t) => t.priority),
      ["urgent", "high", "normal"]
    );
  });

  it("preserves relative order for equal priorities", () => {
    const input = [
      { priority: "high", id: "x" },
      { priority: "high", id: "y" },
      { priority: "urgent", id: "z" }
    ];
    const sorted = sortByPriority(input);
    assert.deepEqual(
      sorted.map((t) => t.id),
      ["z", "x", "y"]
    );
  });

  it("does not mutate the original array", () => {
    const input = [
      { priority: "normal", id: "a" },
      { priority: "urgent", id: "b" }
    ];
    sortByPriority(input);
    assert.equal(input[0].id, "a");
  });
});

describe("groupByStatus", () => {
  it("groups tickets into status columns sorted by priority", () => {
    const groups = groupByStatus(tickets);
    assert.deepEqual(Object.keys(groups), ["waiting", "scheduled", "in-progress", "done"]);
    assert.equal(groups["waiting"].length, 2);
    assert.equal(groups["waiting"][0].id, "FD-1042");
    assert.equal(groups["waiting"][1].id, "FD-1045");
  });

  it("returns empty arrays for statuses with no tickets", () => {
    const groups = groupByStatus([]);
    assert.deepEqual(groups["waiting"], []);
    assert.deepEqual(groups["done"], []);
  });
});

describe("isDueToday", () => {
  it("returns true when dueAt is same calendar day as now (UTC)", () => {
    const ticket = { dueAt: "2026-06-11T18:00:00Z" };
    assert.equal(isDueToday(ticket, NOW), true);
  });

  it("returns false when dueAt is a different day", () => {
    const ticket = { dueAt: "2026-06-12T11:00:00Z" };
    assert.equal(isDueToday(ticket, NOW), false);
  });

  it("returns false when dueAt is missing", () => {
    assert.equal(isDueToday({}, NOW), false);
  });
});

describe("isOverdue", () => {
  it("returns true when dueAt is before now", () => {
    const ticket = { dueAt: "2026-06-10T16:00:00Z" };
    assert.equal(isOverdue(ticket, NOW), true);
  });

  it("returns false when dueAt is after now", () => {
    const ticket = { dueAt: "2026-06-11T18:00:00Z" };
    assert.equal(isOverdue(ticket, NOW), false);
  });

  it("returns false when dueAt is missing", () => {
    assert.equal(isOverdue({}, NOW), false);
  });
});

describe("summarizeTickets", () => {
  it("computes all summary fields including dueToday and overdue", () => {
    const summary = summarizeTickets(tickets, NOW);
    assert.equal(summary.total, 5);
    assert.equal(summary.attention, 3);
    assert.equal(summary.unassigned, 2);
    assert.equal(summary.dueToday, 2);
    assert.equal(summary.overdue, 0);
    assert.deepEqual(summary.byStatus, {
      waiting: 2,
      scheduled: 1,
      "in-progress": 1,
      done: 1
    });
  });

  it("counts overdue tickets (excluding done)", () => {
    const testTickets = [
      { id: "T1", priority: "normal", status: "waiting", technician: "", dueAt: "2026-06-10T08:00:00Z" },
      { id: "T2", priority: "normal", status: "done", technician: "A", dueAt: "2026-06-09T08:00:00Z" }
    ];
    const summary = summarizeTickets(testTickets, NOW);
    assert.equal(summary.overdue, 1);
    assert.equal(summary.dueToday, 0);
  });
});

describe("filterTickets (combination)", () => {
  it("returns all when no filters applied", () => {
    const result = filterTickets(tickets, { priority: "all", unassignedOnly: false });
    assert.equal(result.length, 5);
  });

  it("filters by priority only", () => {
    const result = filterTickets(tickets, { priority: "urgent", unassignedOnly: false });
    assert.equal(result.length, 1);
    assert.equal(result[0].id, "FD-1042");
  });

  it("filters by unassigned only", () => {
    const result = filterTickets(tickets, { priority: "all", unassignedOnly: true });
    assert.equal(result.length, 2);
    assert.deepEqual(
      result.map((t) => t.id),
      ["FD-1042", "FD-1045"]
    );
  });

  it("combines priority and unassigned filters", () => {
    const result = filterTickets(tickets, { priority: "high", unassignedOnly: true });
    assert.equal(result.length, 1);
    assert.equal(result[0].id, "FD-1045");
  });

  it("returns empty array when no tickets match", () => {
    const result = filterTickets(tickets, { priority: "urgent", unassignedOnly: false });
    const furtherFiltered = filterTickets(result, { priority: "normal", unassignedOnly: false });
    assert.equal(furtherFiltered.length, 0);
  });

  it("uses defaults when options omitted", () => {
    const result = filterTickets(tickets);
    assert.equal(result.length, 5);
  });
});
