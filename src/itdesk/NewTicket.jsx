import { useRef, useState } from "react";
import { useNavigate } from "react-router";
import { TicketIcon } from "../NavIcons";
import { sendTicket } from "./ticketApi";

export function NewTicket({ onCreated }) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("Normal");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const titleInput = useRef(null);
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    if (saving) return;

    if (!title.trim()) {
      setError("Enter a ticket title.");
      titleInput.current.focus();
      return;
    }

    setSaving(true);
    setError("");

    try {
      const ticket = await sendTicket("POST", "", {
        title: title.trim(),
        priority,
        status: "New",
        owner: "",
        note: ""
      });
      onCreated(ticket);
      navigate("/itdesk/tickets");
    } catch {
      setError("Could not save. Your draft is here. Check the API and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page page--narrow">
      <form className="card form-panel" onSubmit={submit}>
        <div className="form-panel__head">
          <span className="empty__icon"><TicketIcon size={26} /></span>
          <h1>New ticket</h1>
          <p className="page-sub">Tell us what is wrong and we will get it to the right person.</p>
        </div>

        <fieldset disabled={saving}>
          <label>
            Title
            <input
              ref={titleInput}
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Laptop will not connect to Wi-Fi"
            />
          </label>

          <label>
            Priority
            <select
              value={priority}
              onChange={e => setPriority(e.target.value)}
            >
              <option>Normal</option>
              <option>High</option>
            </select>
          </label>

          <button className="btn btn--lg">{saving ? "Saving…" : "Create ticket"}</button>
        </fieldset>

        {error && <p className="notice notice--error" role="alert">{error}</p>}
      </form>
    </main>
  );
}
