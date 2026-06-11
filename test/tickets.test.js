import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { filterTickets, formatTicketLine, summarizeTickets, tickets } from "../src/tickets.js";

describe("ticket helpers", () => {
  it("keeps an all-filter copy and narrows by status", () => {
    assert.equal(filterTickets(tickets, "all").length, tickets.length);
    assert.deepEqual(
      filterTickets(tickets, "waiting").map((ticket) => ticket.id),
      ["FD-1042", "FD-1045"]
    );
  });

  it("summarizes attention and unassigned work", () => {
    assert.deepEqual(summarizeTickets(tickets), {
      total: 5,
      attention: 3,
      unassigned: 2,
      byStatus: {
        waiting: 2,
        scheduled: 1,
        "in-progress": 1,
        done: 1
      }
    });
  });

  it("formats ticket rows without dropping empty technician values", () => {
    assert.equal(
      formatTicketLine(tickets[0]),
      "FD-1042 - North Pier Cold Room - Waiting - Unassigned"
    );
  });
});
