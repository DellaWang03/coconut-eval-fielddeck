import { filterTickets, formatTicketLine, summarizeTickets, tickets } from "../src/tickets.js";

const list = document.querySelector("#ticket-list");
const filters = document.querySelector("#filters");
const total = document.querySelector("#total-count");
const attention = document.querySelector("#attention-count");
const unassigned = document.querySelector("#unassigned-count");

let currentStatus = "all";

function render() {
  const summary = summarizeTickets(tickets);
  const visible = filterTickets(tickets, currentStatus);

  total.textContent = String(summary.total);
  attention.textContent = String(summary.attention);
  unassigned.textContent = String(summary.unassigned);

  list.innerHTML = "";
  for (const ticket of visible) {
    const row = document.createElement("li");
    row.className = "ticket-row";
    row.textContent = formatTicketLine(ticket);
    list.append(row);
  }
}

filters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-status]");
  if (!button) return;

  currentStatus = button.dataset.status;
  for (const option of filters.querySelectorAll("button")) {
    option.classList.toggle("is-active", option === button);
  }
  render();
});

render();
