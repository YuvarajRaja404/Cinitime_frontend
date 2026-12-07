import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext.jsx";
import { useToast } from "../components/Toast.jsx";
import { applyToRequirement, listMyApplications } from "../api/requirements.js";

// Which auditions the logged-in actor has applied to. For everyone else it stays empty and makes no requests.
export default function useMyApplications() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const isActor = user?.role === "ACTOR";
  const [applied, setApplied] = useState(() => new Set()); // requirement ids
  const [busyId, setBusyId] = useState(null);
  // false while an actor's applications are loading, so buttons are not shown as "Apply" by mistake
  const [ready, setReady] = useState(!isActor);

  useEffect(() => {
    if (!isActor) {
      setApplied(new Set());
      setReady(true);
      return undefined;
    }
    let cancelled = false;
    setReady(false);
    listMyApplications()
      .then((list) => {
        if (!cancelled) setApplied(new Set(list.map((a) => a.requirementId)));
      })
      .catch(() => {
        /* buttons fall back to "Apply"; a repeat apply is answered with 409 and handled below */
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [isActor, user?.id]);

  const apply = useCallback(
    async (requirement) => {
      setBusyId(requirement.id);
      try {
        await applyToRequirement(requirement.id);
        setApplied((prev) => new Set(prev).add(requirement.id));
        showToast(`Applied to ${requirement.title}`);
      } catch (err) {
        if (err.code === "CONFLICT") {
          setApplied((prev) => new Set(prev).add(requirement.id));
          showToast("You have already applied to this audition", "info");
        } else {
          showToast(err.message, "danger");
        }
      } finally {
        setBusyId(null);
      }
    },
    [showToast]
  );

  return { applied, busyId, ready, apply };
}
