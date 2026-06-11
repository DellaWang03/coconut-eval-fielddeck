export const tickets = [
  {
    id: "FD-1042",
    site: "North Pier Cold Room",
    system: "HVAC",
    priority: "urgent",
    status: "waiting",
    openedAt: "2026-06-10T08:15:00Z",
    dueAt: "2026-06-11T18:00:00Z",
    technician: "",
    notes: "Temperature is climbing during afternoon loading."
  },
  {
    id: "FD-1043",
    site: "Gate 6 Lift",
    system: "Access",
    priority: "high",
    status: "scheduled",
    openedAt: "2026-06-10T10:30:00Z",
    dueAt: "2026-06-12T11:00:00Z",
    technician: "Mara",
    notes: "Badge reader accepts scans but door relay is delayed."
  },
  {
    id: "FD-1044",
    site: "Dock B Lighting",
    system: "Electrical",
    priority: "normal",
    status: "in-progress",
    openedAt: "2026-06-09T14:20:00Z",
    dueAt: "2026-06-14T09:00:00Z",
    technician: "Ilya",
    notes: "Two fixtures flicker after rain."
  },
  {
    id: "FD-1045",
    site: "Parcel Lane Scale",
    system: "Calibration",
    priority: "high",
    status: "waiting",
    openedAt: "2026-06-11T03:00:00Z",
    dueAt: "2026-06-11T20:00:00Z",
    technician: "",
    notes: "Weights drift by more than allowed tolerance."
  },
  {
    id: "FD-1046",
    site: "West Yard Pump",
    system: "Plumbing",
    priority: "normal",
    status: "done",
    openedAt: "2026-06-08T07:40:00Z",
    dueAt: "2026-06-10T16:00:00Z",
    technician: "Niko",
    notes: "Seal replaced and pressure is stable."
  }
];

export const statusLabels = {
  waiting: "Waiting",
  scheduled: "Scheduled",
  "in-progress": "In progress",
  done: "Done"
};

export function formatTicketLine(ticket) {
  const assignee = ticket.technician || "Unassigned";
  return `${ticket.id} - ${ticket.site} - ${statusLabels[ticket.status]} - ${assignee}`;
}

export function filterTickets(allTickets, status = "all") {
  if (status === "all") {
    return [...allTickets];
  }
  return allTickets.filter((ticket) => ticket.status === status);
}

export function summarizeTickets(allTickets) {
  return allTickets.reduce(
    (summary, ticket) => {
      summary.total += 1;
      summary.byStatus[ticket.status] = (summary.byStatus[ticket.status] || 0) + 1;
      if (ticket.priority === "urgent" || ticket.priority === "high") {
        summary.attention += 1;
      }
      if (!ticket.technician && ticket.status !== "done") {
        summary.unassigned += 1;
      }
      return summary;
    },
    { total: 0, attention: 0, unassigned: 0, byStatus: {} }
  );
}
