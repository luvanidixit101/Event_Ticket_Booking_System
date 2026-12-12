import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { eventService } from "../../services/eventService";
import { EventItem, EventPayload } from "../../types/event";
import { getApiErrorMessage } from "../../utils/formatters";
import { useNotification } from "../../context/NotificationContext";
import EventForm from "../../components/forms/EventForm";
import Spinner from "../../components/common/Spinner";

const EditEvent: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { notify } = useNotification();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const data = await eventService.getEventById(id);
        setEvent(data);
      } catch (err) {
        notify("error", getApiErrorMessage(err, "Failed to load event."));
        navigate("/admin/events");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, navigate, notify]);

  const handleSubmit = async (payload: EventPayload) => {
    if (!id) return;
    setSubmitting(true);
    try {
      await eventService.updateEvent(id, payload);
      notify("success", "Event updated successfully.");
      navigate("/admin/events");
    } catch (err) {
      notify("error", getApiErrorMessage(err, "Failed to update event."));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner label="Loading event..." />;
  if (!event) return null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Edit Event</h1>
        <p className="text-sm text-slate-500">Update event details. Historical booking prices remain preserved.</p>
      </div>
      <EventForm
        initialData={event}
        submitLabel="Save Changes"
        submitting={submitting}
        onSubmit={handleSubmit}
        onCancel={() => navigate("/admin/events")}
      />
    </div>
  );
};

export default EditEvent;
