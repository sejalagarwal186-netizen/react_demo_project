
import { useState } from "react";
import { Link, useParams } from "react-router";
import { EmptyState } from "../components";
import { ArrowLeftIcon, TicketIcon } from "../NavIcons";
import { PriorityBadge, StatusBadge } from "./Badges";
import { sendTicket } from "./ticketApi";

export function TicketDetail({ tickets, onSaved }) {
  const { id } = useParams();

  const ticket = tickets.find(
    item => String(item.id) === id
  );

  if (!ticket) {
    return (
      <main className="page page--narrow">
        <EmptyState
          icon={<TicketIcon size={26} />}
          title="Ticket not found"
          text="This ticket may have been removed."
        >
          <Link to="/itdesk/tickets" className="btn">Back to queue</Link>
        </EmptyState>
      </main>
    );
  }

  return (
    <TicketForm
      key={ticket.id}
      ticket={ticket}
      onSaved={onSaved}
    />
  );
}

function TicketForm({ ticket, onSaved }) {

  const [owner, setOwner] = useState(ticket.owner);
  const [status, setStatus] = useState(ticket.status);
  const [note, setNote] = useState(ticket.note);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(event) {
    event.preventDefault();

    if (saving) return;

    setError("");
    setMessage("");

    if (status !== "New" && !owner.trim()) {
      setError(
        "Enter an owner before starting or resolving the ticket."
      );
      return;
    }

    if (status === "Resolved" && !note.trim()) {
      setError("Explain how the issue was resolved.");
      return;
    }

    setSaving(true);

    try {
      const saved = await sendTicket("PATCH", "/" + ticket.id, {
        owner: owner.trim(),
        status,
        note: note.trim()
      });

      onSaved(saved);

      setMessage("Changes saved.");

    } catch {
      setError(
        "Save failed. Your edits are here. Restart the API and try again."
      );

    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page page--narrow">

      <Link to="/itdesk/tickets" className="back-link">
        <ArrowLeftIcon size={16} /> Back to queue
      </Link>

      <form
        className="card form-panel"
        onSubmit={save}
        onChange={() => {
          setMessage("");
          setError("");
        }}
      >

        <div className="form-panel__head">
          <h1>{ticket.title}</h1>
          <div className="ticket-row__meta">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
            <span className="muted">Ticket #{ticket.id}</span>
          </div>
        </div>

        <fieldset disabled={saving}>

          <div className="form-grid">
            <label>
              Owner
              <input
                value={owner}
                onChange={e => setOwner(e.target.value)}
                placeholder="Who is handling this?"
              />
            </label>

            <label>
              Status
              <select
                value={status}
                onChange={e => setStatus(e.target.value)}
              >
                <option>New</option>
                <option>In Progress</option>
                <option>Resolved</option>
              </select>
            </label>
          </div>

          <label>
            Resolution note
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Describe what was done to resolve the issue"
            />
          </label>

          <button className="btn btn--lg">
            {saving ? "Saving..." : "Save changes"}
          </button>

        </fieldset>

        {error && <p className="notice notice--error" role="alert">{error}</p>}

        {message && <p className="notice notice--success" role="status">{message}</p>}

      </form>

    </main>
  );
}
