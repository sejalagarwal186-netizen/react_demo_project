import { Link } from "react-router";
import { ChevronRightIcon } from "../NavIcons";

// "In Progress" -> "progress", used for colour classes
const statusTone = { New: "new", "In Progress": "progress", Resolved: "resolved" };

export function StatusBadge({ status }) {
  return <span className={"badge badge--" + (statusTone[status] || "new")}>{status}</span>;
}

export function PriorityBadge({ priority }) {
  return (
    <span className={"badge badge--" + (priority === "High" ? "high" : "normal")}>
      {priority} priority
    </span>
  );
}

// "asha" -> "Asha" (display only, the stored value is untouched)
function pretty(name) {
  const text = name.trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function Owner({ name }) {
  const owner = (name || "").trim();
  if (!owner) {
    return (
      <span className="owner owner--none">
        <span className="owner__avatar">?</span>
        Unassigned
      </span>
    );
  }
  return (
    <span className="owner">
      <span className="owner__avatar">{owner.charAt(0).toUpperCase()}</span>
      {pretty(owner)}
    </span>
  );
}

// One ticket as a clickable row (used by the queue and the dashboard)
export function TicketRow({ ticket }) {
  return (
    <Link
      to={"/itdesk/tickets/" + ticket.id}
      className={"ticket-row tone-" + (statusTone[ticket.status] || "new")}
    >
      <div>
        <h2 className="ticket-row__title">{ticket.title}</h2>
        <div className="ticket-row__meta">
          <StatusBadge status={ticket.status} />
          <PriorityBadge priority={ticket.priority} />
          <span className="muted">#{ticket.id}</span>
        </div>
      </div>
      <Owner name={ticket.owner} />
      <ChevronRightIcon className="ticket-row__chevron" />
    </Link>
  );
}
