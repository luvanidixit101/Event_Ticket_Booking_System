import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { eventService } from "../../services/eventService";
import { EventPayload } from "../../types/event";
import { getApiErrorMessage } from "../../utils/formatters";
import { useNotification } from "../../context/NotificationContext";
import EventForm from "../../components/forms/EventForm";

const AddEvent: React.FC = () => {
  const navigate = useNavigate();
  const { notify } = useNotification();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload: EventPayload) => {
    setSubmitting(true);
    try {
      await eventService.createEvent(payload);
      notify("success", "Event created successfully.");
      navigate("/admin/events");
    } catch (err) {
      notify("error", getApiErrorMessage(err, "Failed to create event."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Add New Event</h1>
        <p className="text-sm text-slate-500">Create a new bookable event with unique event code and seat capacity.</p>
      </div>
      <EventForm
        submitLabel="Create Event"
        submitting={submitting}
        onSubmit={handleSubmit}
        onCancel={() => navigate("/admin/events")}
      />
    </div>
  );
};

export default AddEvent;
