import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext.jsx";
import { useToast } from "../components/Toast.jsx";
import { addToShortlist, getShortlist, removeFromShortlist } from "../api/shortlist.js";

// Shortlist state for a recruiter. For everyone else it stays empty and makes no requests.
export default function useShortlist() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const isRecruiter = user?.role === "RECRUITER";
  const [ids, setIds] = useState(() => new Set());
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    if (!isRecruiter) {
      setIds(new Set());
      return undefined;
    }
    let cancelled = false;
    getShortlist()
      .then((list) => {
        if (!cancelled) setIds(new Set(list.map((a) => a.id)));
      })
      .catch(() => {
        /* the buttons simply start as "Add to shortlist" */
      });
    return () => {
      cancelled = true;
    };
  }, [isRecruiter, user?.id]);

  const toggle = useCallback(
    async (actor) => {
      const on = ids.has(actor.id);
      setBusyId(actor.id);
      try {
        if (on) await removeFromShortlist(actor.id);
        else await addToShortlist(actor.id);
        setIds((prev) => {
          const next = new Set(prev);
          if (on) next.delete(actor.id);
          else next.add(actor.id);
          return next;
        });
        showToast(on ? `${actor.name} removed from your shortlist` : `${actor.name} added to your shortlist`);
      } catch (err) {
        showToast(err.message, "danger");
      } finally {
        setBusyId(null);
      }
    },
    [ids, showToast]
  );

  return { ids, busyId, toggle };
}
