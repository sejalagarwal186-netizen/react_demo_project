import { useState } from "react";
import { EmptyState, PageHead } from "../components";
import { SearchIcon } from "../NavIcons";
import { TicketRow } from "./Badges";

export function Queue({ tickets }) {

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [priority, setPriority] = useState("All");

  const visible = tickets.filter(ticket =>
    ticket.title.toLowerCase().includes(query.trim().toLowerCase()) &&
    (status === "All" || ticket.status === status) &&
    (priority === "All" || ticket.priority === priority)
  );

  const filtering = query.trim() !== "" || status !== "All" || priority !== "All";

  function clearFilters() {
    setQuery("");
    setStatus("All");
    setPriority("All");
  }

  return (
    <main className="page">

      <PageHead
        title="Ticket queue"
        subtitle={
          filtering
            ? "Showing " + visible.length + " of " + tickets.length + " tickets"
            : tickets.length + " tickets in total"
        }
      />

      <div className="card toolbar">

        <label className="search">
          <span className="sr-only">Search tickets</span>
          <SearchIcon size={18} />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search tickets..."
          />
        </label>

        <label className="select-field">
          <span className="sr-only">Status</span>
          <select
            value={status}
            onChange={e => setStatus(e.target.value)}
          >
            <option value="All">All statuses</option>
            <option>New</option>
            <option>In Progress</option>
            <option>Resolved</option>
          </select>
        </label>

        <label className="select-field">
          <span className="sr-only">Priority</span>
          <select
            value={priority}
            onChange={e => setPriority(e.target.value)}
          >
            <option value="All">All priorities</option>
            <option>Normal</option>
            <option>High</option>
          </select>
        </label>

        {filtering && (
          <button className="btn btn--ghost btn--sm toolbar__clear" onClick={clearFilters}>
            Clear filters
          </button>
        )}

      </div>

      {!visible.length ? (
        <EmptyState
          icon={<SearchIcon size={26} />}
          title="No matching tickets"
          text="Try a different search term or change the filters."
        >
          <button className="btn btn--ghost" onClick={clearFilters}>Clear filters</button>
        </EmptyState>
      ) : (
        <ul className="ticket-list">
          {visible.map(ticket => (
            <li key={ticket.id}><TicketRow ticket={ticket} /></li>
          ))}
        </ul>
      )}

    </main>
  );
}
