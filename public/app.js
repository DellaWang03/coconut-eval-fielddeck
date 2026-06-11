import {
  tickets,
  STATUSES,
  statusLabels,
  summarizeTickets,
  filterTickets,
  groupByStatus,
  isOverdue,
  isDueToday,
  NOW
} from "../src/tickets.js";

const board = document.querySelector("#board");
const emptyState = document.querySelector("#empty-state");
const totalEl = document.querySelector("#total-count");
const attentionEl = document.querySelector("#attention-count");
const unassignedEl = document.querySelector("#unassigned-count");
const dueTodayEl = document.querySelector("#due-today-count");
const overdueEl = document.querySelector("#overdue-count");
const prioritySelect = document.querySelector("#filter-priority");
const unassignedCheckbox = document.querySelector("#filter-unassigned");

function renderCard(ticket) {
  const due = ticket.dueAt ? new Date(ticket.dueAt) : null;
  const overdue = isOverdue(ticket, NOW);
  const dueToday = isDueToday(ticket, NOW);

  let dueLabel = "";
  if (due) {
    const dateStr = due.toISOString().slice(0, 10);
    const timeStr = due.toISOString().slice(11, 16);
    dueLabel = `${dateStr} ${timeStr}`;
    if (overdue && ticket.status !== "done") dueLabel += " (overdue)";
    else if (dueToday && ticket.status !== "done") dueLabel += " (today)";
  }

  const assignee = ticket.technician || "Unassigned";
  const dueClass = overdue && ticket.status !== "done" ? "card-meta overdue" : "card-meta";

  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <div class="card-header">
      <span class="card-id">${ticket.id}</span>
      <span class="card-priority ${ticket.priority}">${ticket.priority}</span>
    </div>
    <div class="card-site">${ticket.site}</div>
    <div class="card-meta">Assignee: ${assignee}</div>
    <div class="${dueClass}">Due: ${dueLabel || "N/A"}</div>
    ${ticket.notes ? `<div class="card-notes">${ticket.notes}</div>` : ""}
  `;
  return card;
}

function render() {
  const summary = summarizeTickets(tickets, NOW);
  totalEl.textContent = String(summary.total);
  attentionEl.textContent = String(summary.attention);
  unassignedEl.textContent = String(summary.unassigned);
  dueTodayEl.textContent = String(summary.dueToday);
  overdueEl.textContent = String(summary.overdue);

  const priority = prioritySelect.value;
  const unassignedOnly = unassignedCheckbox.checked;
  const filtered = filterTickets(tickets, { priority, unassignedOnly });
  const groups = groupByStatus(filtered);

  const hasAny = filtered.length > 0;
  board.hidden = !hasAny;
  emptyState.hidden = hasAny;

  board.innerHTML = "";
  for (const status of STATUSES) {
    const col = document.createElement("div");
    col.className = "board-column";
    col.innerHTML = `<h2>${statusLabels[status]} <span class="count">(${groups[status].length})</span></h2>`;
    for (const ticket of groups[status]) {
      col.appendChild(renderCard(ticket));
    }
    board.appendChild(col);
  }
}

prioritySelect.addEventListener("change", render);
unassignedCheckbox.addEventListener("change", render);

render();
