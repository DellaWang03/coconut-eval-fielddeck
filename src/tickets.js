export const NOW = new Date("2026-06-11T12:00:00Z");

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

export const STATUSES = ["waiting", "scheduled", "in-progress", "done"];

export const statusLabels = {
  waiting: "Waiting",
  scheduled: "Scheduled",
  "in-progress": "In Progress",
  done: "Done"
};

export const PRIORITIES = ["urgent", "high", "normal"];

const priorityWeight = { urgent: 0, high: 1, normal: 2 };

export function sortByPriority(list) {
  return [...list].sort((a, b) => priorityWeight[a.priority] - priorityWeight[b.priority]);
}

export function groupByStatus(list) {
  const groups = {};
  for (const status of STATUSES) {
    groups[status] = [];
  }
  for (const ticket of list) {
    if (groups[ticket.status]) {
      groups[ticket.status].push(ticket);
    }
  }
  for (const status of STATUSES) {
    groups[status] = sortByPriority(groups[status]);
  }
  return groups;
}

function startOfDay(date) {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

export function isDueToday(ticket, now = NOW) {
  if (!ticket.dueAt) return false;
  const dueDay = startOfDay(new Date(ticket.dueAt));
  const today = startOfDay(now);
  return dueDay.getTime() === today.getTime();
}

export function isOverdue(ticket, now = NOW) {
  if (!ticket.dueAt) return false;
  return new Date(ticket.dueAt).getTime() < now.getTime();
}

export function summarizeTickets(allTickets, now = NOW) {
  let total = 0;
  let attention = 0;
  let unassigned = 0;
  let dueToday = 0;
  let overdue = 0;
  const byStatus = {};

  for (const ticket of allTickets) {
    total += 1;
    byStatus[ticket.status] = (byStatus[ticket.status] || 0) + 1;
    if (ticket.priority === "urgent" || ticket.priority === "high") {
      attention += 1;
    }
    if (!ticket.technician && ticket.status !== "done") {
      unassigned += 1;
    }
    if (ticket.status !== "done") {
      if (isOverdue(ticket, now)) {
        overdue += 1;
      } else if (isDueToday(ticket, now)) {
        dueToday += 1;
      }
    }
  }

  return { total, attention, unassigned, dueToday, overdue, byStatus };
}

export function filterTickets(allTickets, { priority = "all", unassignedOnly = false } = {}) {
  let result = allTickets;
  if (priority !== "all") {
    result = result.filter((t) => t.priority === priority);
  }
  if (unassignedOnly) {
    result = result.filter((t) => !t.technician);
  }
  return result;
}
