import React, { Suspense, lazy, useEffect, useState } from "react";

import { AmbientBackdrop } from "./components/AmbientBackdrop";
import { PageTransition, SkeletonCard } from "./components/GlassUI";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import { useNovaraStore } from "./store/useNovaraStore";

const Home = lazy(() => import("./pages/Home"));
const Path = lazy(() => import("./pages/Path"));
const Lesson = lazy(() => import("./pages/Lesson"));
const Tutor = lazy(() => import("./pages/Tutor"));
const Conversation = lazy(() => import("./pages/Conversation"));
const Grammar = lazy(() => import("./pages/Grammar"));
const Vocabulary = lazy(() => import("./pages/Vocabulary"));
const PronunciationLab = lazy(() => import("./pages/PronunciationLab"));
const ListeningLab = lazy(() => import("./pages/ListeningLab"));
const DailyChallenge = lazy(() => import("./pages/DailyChallenge"));
const PersonalDictionary = lazy(() => import("./pages/PersonalDictionary"));
const StudyPlanner = lazy(() => import("./pages/StudyPlanner"));
const Analytics = lazy(() => import("./pages/Analytics"));
const Profile = lazy(() => import("./pages/profile"));
const Settings = lazy(() => import("./pages/Settings"));

const VALID_PAGES = new Set([
  "home",
  "path",
  "lesson",
  "tutor",
  "conversation",
  "grammar",
  "vocab",
  "pronunciation",
  "listening",
  "challenge",
  "dictionary",
  "planner",
  "analytics",
  "achievements",
  "profile",
  "settings",
]);

function readInitialHashPage() {
  if (typeof window === "undefined") return "home";
  const raw = window.location.hash.replace(/^#\/?/, "").trim().toLowerCase();
  return VALID_PAGES.has(raw) ? raw : "home";
}

export default function App() {
  const [page, setPageState] = useState(readInitialHashPage);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lessonId, setLessonId] = useState(1);

  const {
    state,
    addXP,
    masterWord,
    completeLesson,
    updateProfile,
    updateSettings,
    setLanguages,
    addLanguage,
    removeLanguage,
    setActiveLanguage,
  } = useNovaraStore();

  function setPage(nextPage) {
    const safe = VALID_PAGES.has(nextPage) ? nextPage : "home";
    setPageState(safe);
    if (typeof window !== "undefined" && window.location.hash !== `#${safe}`) {
      window.location.hash = `#${safe}`;
    }
  }

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const onHashChange = () => {
      setPageState(readInitialHashPage());
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  function openLesson(id) {
    setLessonId(id);
    setPage("lesson");
  }

  function renderPage() {
    switch (page) {
      case "home":
        return (
          <Home
            state={state}
            setPage={setPage}
            openLesson={openLesson}
            completeLesson={completeLesson}
            addXP={addXP}
          />
        );
      case "path":
        return <Path setPage={setPage} openLesson={openLesson} state={state} />;
      case "lesson":
        return <Lesson setPage={setPage} completeLesson={completeLesson} lessonId={lessonId} />;
      case "tutor":
        return <Tutor state={state} />;
      case "conversation":
        return <Conversation state={state} addXP={addXP} />;
      case "grammar":
        return <Grammar state={state} />;
      case "vocab":
        return (
          <Vocabulary
            addXP={addXP}
            masteredWords={state.masteredWords}
            masterWord={masterWord}
          />
        );
      case "pronunciation":
        return <PronunciationLab />;
      case "listening":
        return <ListeningLab />;
      case "challenge":
        return <DailyChallenge />;
      case "dictionary":
        return <PersonalDictionary />;
      case "planner":
        return <StudyPlanner setPage={setPage} openLesson={openLesson} />;
      case "analytics":
      case "achievements":
        return <Analytics state={state} />;
      case "profile":
        return (
          <Profile
            state={state}
            updateProfile={updateProfile}
            setLanguages={setLanguages}
            addLanguage={addLanguage}
            removeLanguage={removeLanguage}
            setActiveLanguage={setActiveLanguage}
          />
        );
      case "settings":
        return <Settings />;
      default:
        return (
          <Home
            state={state}
            setPage={setPage}
            openLesson={openLesson}
            completeLesson={completeLesson}
            addXP={addXP}
          />
        );
    }
  }

  return (
    <>
      <AmbientBackdrop />
      <div className="nv-shell">
        <Sidebar
          page={page}
          setPage={setPage}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
          state={state}
        />

        <div className="nv-main">
          <Topbar
            page={page}
            setPage={setPage}
            setMobileOpen={setMobileOpen}
            state={state}
            setActiveLanguage={setActiveLanguage}
            updateSettings={updateSettings}
          />

          <main className="nv-content">
            <PageTransition key={page} pageKey={page}>
              <Suspense fallback={<SkeletonCard lines={4} />}>
                {renderPage()}
              </Suspense>
            </PageTransition>
          </main>
        </div>
      </div>
    </>
  );
}
