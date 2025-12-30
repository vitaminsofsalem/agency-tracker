import { useEffect, useMemo, useState } from "react";
import { MIN_YEAR } from "./constants";
import { toISODate, addDays, parseISODate, startOfYear, daysInYear } from "./utils/dateUtils";
import { LoginGate } from "./components/RelapseTracker/LoginGate";
import { Header } from "./components/RelapseTracker/Header";
import { Controls } from "./components/RelapseTracker/Controls";
import { YearGrid } from "./components/RelapseTracker/YearGrid";
import { StatsRow } from "./components/RelapseTracker/StatsRow";
import { RelapseModal } from "./components/RelapseTracker/RelapseModal";
import { AppLayout } from "./components/RelapseTracker/AppLayout";
import { Spinner } from "./components/ui/Spinner";
import { useAuth } from "./hooks/useAuth";
import { useRelapseData } from "./hooks/useRelapseData";
import { useColumns } from "./hooks/useColumns";
import { usePalette } from "./hooks/usePalette";
import { useRevealAnimation } from "./hooks/useRevealAnimation";
import { useRelapseStats } from "./hooks/useRelapseStats";
import { useRelapseModalState } from "./hooks/useRelapseModalState";
import supabase from "./lib/supabase";

export default function App() {
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  // ---- Hooks ----
  const { session, authLoading } = useAuth();
  const palette = usePalette();
  const columns = useColumns();
  const [substanceId, setSubstanceId] = useState<string>("");
  const [year, setYear] = useState<number>(Math.max(today.getFullYear(), MIN_YEAR));

  const { tracks, relapses, loading, initialLoading, markRelapse, undoRelapse } = useRelapseData(
    session?.user?.id,
    substanceId,
    year
  );

  const substance = useMemo(() => {
    return tracks.find((s) => s.id === substanceId) || tracks[0];
  }, [substanceId, tracks]);

  const streakStart = useMemo(() => {
    if (!substance) return today;
    return addDays(parseISODate(substance.lastUseISO), 1);
  }, [substance, today]);

  const dates = useMemo(() => {
    const n = daysInYear(year);
    const start = startOfYear(year);
    return Array.from({ length: n }, (_, i) => addDays(start, i));
  }, [year]);

  const revealCount = useRevealAnimation(dates.length, substanceId, year, initialLoading);

  const isDateDisabled = (d: Date) => d > today || d < streakStart;
  const isChecked = (d: Date) => {
    if (isDateDisabled(d)) return false;
    return !relapses[toISODate(d)];
  };

  const stats = useRelapseStats({ dates, relapses, today, streakStart, isDateDisabled });
  const { modalOpen, selectedISO, selectedDate, openDay, close } = useRelapseModalState();

  // ---- Effects ----
  useEffect(() => {
    if (!substanceId && tracks.length > 0) {
      setSubstanceId(tracks[0].id);
    }
  }, [tracks, substanceId]);

  // ---- Render ----
  if (authLoading || (session && initialLoading)) {
    return (
      <AppLayout palette={palette}>
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Spinner palette={palette} size={48} label={authLoading ? "Loading session..." : "Fetching your data..."} />
        </div>
      </AppLayout>
    );
  }

  if (!session) {
    return (
      <AppLayout palette={palette}>
        <LoginGate palette={palette} />
      </AppLayout>
    );
  }

  return (
    <AppLayout palette={palette}>
      <button className="logoutFixed" type="button" onClick={() => supabase.auth.signOut()} title="Log out">
        Logout
      </button>

      <div className="container">
        <Header
          substance={substance}
          streakStart={streakStart}
          streak={stats.streak}
          relapseCount={stats.relapseCount}
        />

        <Controls
          year={year}
          setYear={setYear}
          substanceId={substanceId}
          setSubstanceId={setSubstanceId}
          palette={palette}
        />

        <div className="panel">
          <div className="panelTop">
            <div className="hint">Hover any box to see the date. Click an eligible day to log a relapse.</div>
          </div>

          <YearGrid
            dates={dates}
            columns={columns}
            loading={loading}
            revealCount={revealCount}
            palette={palette}
            isDateDisabled={isDateDisabled}
            isChecked={isChecked}
            openDay={(d) => openDay(d, isDateDisabled)}
          />

          <StatsRow eligibleDays={stats.eligibleDays} cleanDays={stats.cleanDays} palette={palette} />
        </div>
      </div>

      <RelapseModal
        open={modalOpen}
        onClose={close}
        selectedDate={selectedDate}
        selectedISO={selectedISO}
        undoRelapse={undoRelapse}
        markRelapse={markRelapse}
        palette={palette}
      />
    </AppLayout>
  );
}
