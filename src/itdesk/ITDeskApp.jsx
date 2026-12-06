import { useEffect, useState } from "react";
import { Link, NavLink, Routes, Route, useLocation } from "react-router";
import {
  CheckCircleIcon, DashboardIcon, InboxIcon, PlusIcon, QueueIcon, TicketIcon, UserIcon
} from "../NavIcons";
import { EmptyState, PageHead } from "../components";
import { TicketRow } from "./Badges";
import { Queue } from "./Queue";
import { TicketDetail } from "./TicketDetail";
import { NewTicket } from "./NewTicket";
import { loadTickets } from "./ticketApi";

function StatCard({ tone, icon, value, label }) {
  return (
    <div className="card stat">
      <span className={"stat__icon stat__icon--" + tone}>{icon}</span>
      <div>
        <div className="stat__value">{value}</div>
        <div className="stat__label">{label}</div>
      </div>
    </div>
  );
}

function Dashboard({ tickets }) {
  const [highOnly, setHighOnly] = useState(false);
  const counted = highOnly ? tickets.filter(t => t.priority === "High") : tickets;
  const open = counted.filter(t => t.status !== "Resolved");
  const unassigned = open.filter(t => !t.owner);

  // Most urgent first: high priority, then unassigned
  const urgency = t => (t.priority === "High" ? 2 : 0) + (t.owner ? 0 : 1);
  const attention = [...open].sort((a, b) => urgency(b) - urgency(a)).slice(0, 4);

  return (
    <main className="page">
      <PageHead title="Service desk" subtitle="A quick look at what needs doing">
        <label className="switch-field">
          <input
            type="checkbox"
            checked={highOnly}
            onChange={e => setHighOnly(e.target.checked)}
          />
          High priority only
        </label>
      </PageHead>

      <div className="stats">
        <StatCard tone="blue" icon={<InboxIcon size={24} />} value={open.length} label="Open tickets" />
        <StatCard tone="amber" icon={<UserIcon size={24} />} value={unassigned.length} label="Unassigned open tickets" />
        <StatCard
          tone="green"
          icon={<CheckCircleIcon size={24} />}
          value={counted.length - open.length}
          label="Resolved"
        />
      </div>

      <section className="card panel">
        <div className="panel__head">
          <h2>Needs attention</h2>
          <Link to="/itdesk/tickets">View all tickets</Link>
        </div>

        {attention.length === 0 ? (
          <EmptyState
            icon={<CheckCircleIcon size={26} />}
            title="All clear"
            text="There are no open tickets right now."
          />
        ) : (
          <ul className="ticket-list">
            {attention.map(ticket => (
              <li key={ticket.id}><TicketRow ticket={ticket} /></li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default function ITDeskApp() {
  const [tickets, setTickets] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  const { pathname } = useLocation();
  // "Queue" stays highlighted on a ticket's detail page, but not on the New Ticket page
  const onNewTicket = pathname.startsWith("/itdesk/tickets/new");

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    loadTickets()
      .then(data => {
        if (cancelled) return;
        setTickets(data);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => { cancelled = true; };
  }, [attempt]);

  if (status === "loading") {
    return (
      <main className="page">
        <PageHead title="Service desk" subtitle="Loading tickets..." />
        <div className="stats" aria-hidden="true">
          {[1, 2, 3].map(item => <div key={item} className="card skeleton skeleton--stat" />)}
        </div>
        <span className="sr-only" role="status">Loading tickets</span>
      </main>
    );
  }

  if (status === "error")
    return (
      <main className="page page--narrow">
        <div className="notice notice--error" role="alert">
          Cannot load tickets.
          <button className="btn btn--sm" onClick={() => setAttempt(n => n + 1)}>Retry</button>
        </div>
      </main>
    );

  function updateTicket(saved) {
    setTickets(current => current.map(t => (t.id === saved.id ? saved : t)));
  }

  function addTicket(saved) {
    setTickets(current => [...current, saved]);
  }

  const openCount = tickets.filter(t => t.status !== "Resolved").length;

  return (
    <>
      <nav aria-label="Service desk">
        <NavLink to="/itdesk" end>
          <DashboardIcon /> Dashboard
        </NavLink>
        <NavLink
          to="/itdesk/tickets"
          className={({ isActive }) => (isActive && !onNewTicket ? "active" : "")}
        >
          <QueueIcon /> Queue
          {openCount > 0 && <span className="nav-badge">{openCount}</span>}
        </NavLink>
        <NavLink
          to="/itdesk/tickets/new"
          aria-label="New Ticket"
          className={({ isActive }) => "nav-cta" + (isActive ? " active" : "")}
        >
          <PlusIcon /> <span className="hide-xs">New Ticket</span>
        </NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<Dashboard tickets={tickets} />} />
        <Route path="tickets" element={<Queue tickets={tickets} />} />
        <Route path="tickets/new" element={<NewTicket onCreated={addTicket} />} />
        <Route
          path="tickets/:id"
          element={<TicketDetail tickets={tickets} onSaved={updateTicket} />}
        />
        <Route
          path="*"
          element={
            <main className="page page--narrow">
              <EmptyState
                icon={<TicketIcon size={26} />}
                title="Page not found"
                text="We could not find what you were looking for."
              >
                <Link to="/itdesk" className="btn">Back to dashboard</Link>
              </EmptyState>
            </main>
          }
        />
      </Routes>
    </>
  );
}
