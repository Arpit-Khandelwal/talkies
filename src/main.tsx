import Footer from "./Footer";
import React, { useRef, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  ArrowUpRight,
  Ticket,
  Play,
  Pause,
  VolumeX,
  AudioLines,
  Maximize,
  Minimize,
  RotateCcw,
  ArrowRight,
  Clapperboard,
  Feather,
  Mic,
  Film,
  Subtitles,
} from "lucide-react";
import "@fontsource/rozha-one/devanagari.css";
import "@fontsource/rye/latin.css";
import "@fontsource/alegreya/latin-400.css";
import "@fontsource/alegreya/latin-700.css";
import "@fontsource/tiro-devanagari-hindi/devanagari.css";
import "./style.css";
import { films } from "./films";
import script from "../script.json";
type Feature = (typeof films)[number];
const clock = (t: number) => "0:" + String(Math.floor(t)).padStart(2, "0");
function Mark() {
  return (
    <div className="mark">
      <span lang="hi">टॉकीज़</span>
      <h1>Talkies</h1>
    </div>
  );
}
function Ornament() {
  return (
    <div className="orn" aria-hidden>
      ✦ ❦ ✦
    </div>
  );
}
type Lang = "hi" | "en";
type LanguageProps = { lang: Lang; choose: (language: Lang) => void };
function Language({ lang, choose }: LanguageProps) {
  return (
    <select
      className="language"
      aria-label="Voice language"
      value={lang}
      onChange={(e) => choose(e.target.value as Lang)}
    >
      <option value="hi">Hindi</option>
      <option value="en">English</option>
    </select>
  );
}
function Picker({
  open,
  lang,
  choose,
}: { open: (f: Feature) => void } & LanguageProps) {
  const [active, set] = useState<Feature>(films[0]);
  return (
    <main className="foyer">
      <header>
        <Mark />
        <div className="tag">Silent classics in Hindi & English</div>
      </header>
      <section className="bill">
        <button
          className={"poster " + active.id}
          onClick={() => open(active)}
          aria-label={"Watch " + active.name}
        >
          <div className="still">
            <img src={"/" + active.id + ".jpg"} alt={active.name} />
            <span className="round">
              <Play fill="currentColor" />
            </span>
          </div>
          <span className="caption">✦ &nbsp; {active.scene} &nbsp; ✦</span>
        </button>
        <div className="program">
          <div className="pickhead">
            <h2>Choose a film</h2>
            <label>
              Audio <Language lang={lang} choose={choose} />
            </label>
          </div>
          {films.map((f, i) => (
            <button
              key={f.id}
              className={"row " + (f === active ? "current" : "")}
              onMouseEnter={() => set(f)}
              onFocus={() => set(f)}
              onClick={() => open(f)}
            >
              <span className="index">0{i + 1}</span>
              <span>
                {f.name}
                <small>
                  {f.year} &nbsp; · &nbsp; {f.seconds} seconds
                </small>
              </span>
              <ArrowRight />
            </button>
          ))}
          <button className="admit" onClick={() => open(active)}>
            <Play fill="currentColor" size={18} /> Watch film
          </button>
        </div>
      </section>
      <div className="tribute">
        <a
          href="https://x.com/hardeep_gambhir/status/2133578739883930106"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Ticket aria-hidden size={23} />
          <span>
            Ideated for the <strong>Ambitious 100x Hackathon</strong>
          </span>
          <ArrowUpRight aria-hidden size={19} />
        </a>
      </div>
      <p className="note">
        AI-imagined dialogue, based on the title cards and story
      </p>
      <Footer />
    </main>
  );
}
function Player({
  f,
  back,
  lang,
  choose,
}: { f: Feature; back: () => void } & LanguageProps) {
  const english = useRef<HTMLAudioElement>(null);
  const selected = useRef(lang);
  const voiced = useRef(false);
  const [blocked, setBlocked] = useState(false);
  function syncEnglish(force = false) {
    const v = video.current!,
      a = english.current!;
    if (
      !voiced.current ||
      selected.current !== "en" ||
      v.paused ||
      v.ended ||
      v.seeking
    ) {
      a.pause();
      return;
    }
    if (force || Math.abs(a.currentTime - v.currentTime) > 0.09)
      a.currentTime = v.currentTime;
    if (a.paused && !a.ended)
      a.play().catch((err) => {
        if (err.name !== "AbortError") setBlocked(true);
      });
  }
  function change(next: Lang) {
    sample.current?.pause();
    setHearing(false);
    selected.current = next;
    choose(next);
    switchTo(true);
  }

  const video = useRef<HTMLVideoElement>(null),
    box = useRef<HTMLDivElement>(null);
  const [sound, setSound] = useState(false),
    [playing, setPlaying] = useState(false),
    [t, setTime] = useState(0),
    [full, setFull] = useState(false),
    [cc, setCaptions] = useState(true);
  const [error, setError] = useState(false);
  const sample = useRef<HTMLAudioElement>(null);
  const [hearing, setHearing] = useState(false);
  const example = script[f.id][f.id === "moon" ? 7 : f.id === "train" ? 4 : 0];
  function cue(start: number) {
    sample.current!.pause();
    const v = video.current!;
    switchTo(true);
    v.currentTime = Math.max(0, start - 0.2);
    box.current!.scrollIntoView({ block: "center" });
    v.play().catch(() => setError(true));
  }
  function solo() {
    const a = sample.current!;
    if (!a.paused) {
      a.pause();
      return;
    }
    video.current!.pause();
    a.currentTime = 0;
    a.play();
  }
  const lines = script[f.id],
    line = lines.find((l) => l.start <= t && t < l.end);
  function play() {
    sample.current?.pause();
    const v = video.current!;
    if (v.paused) v.play().catch(() => setError(true));
    else v.pause();
  }
  function switchTo(on: boolean) {
    voiced.current = on;
    video.current!.muted = !on || selected.current === "en";
    setBlocked(false);
    syncEnglish(true);
    setSound(on);
  }
  function expand() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (box.current?.requestFullscreen) box.current.requestFullscreen();
    else setFull(!full);
  }
  useEffect(() => {
    const tracks = [english.current, sample.current];
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLSelectElement && e.code === "Space") return;
      if (document.querySelector("dialog[open]")) return;
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (e.code === "Space") {
        e.preventDefault();
        play();
      }
      if (e.key.toLowerCase() === "v") switchTo(!voiced.current);
    };
    const fs = () => setFull(!!document.fullscreenElement);
    window.addEventListener("keydown", handler);
    document.addEventListener("fullscreenchange", fs);
    let frame = 0;
    function tick() {
      if (video.current && !video.current.paused)
        setTime(video.current.currentTime);
      frame = requestAnimationFrame(tick);
    }
    tick();
    return () => {
      cancelAnimationFrame(frame);
      tracks.forEach((a) => a?.pause());
      window.removeEventListener("keydown", handler);
      document.removeEventListener("fullscreenchange", fs);
    };
  }, []);
  return (
    <main className="theatre">
      <nav>
        <button onClick={back}>
          <ArrowLeft size={18} /> All films
        </button>
        <Mark />
        <a href="#making" onClick={() => video.current?.pause()}>
          How it was made
        </a>
      </nav>
      <h2>{f.name}</h2>
      <div className="by">
        {f.director} &nbsp; · &nbsp; {f.year} &nbsp; · &nbsp; {f.seconds} sec
      </div>
      <div ref={box} className={"player " + (full ? "full" : "")}>
        <div className="modes">
          <button aria-pressed={!sound} onClick={() => switchTo(false)}>
            <VolumeX />
            {f.year} silent
          </button>
          <button aria-pressed={sound} onClick={() => switchTo(true)}>
            <AudioLines />
            With voices
          </button>
          <Language lang={lang} choose={change} />
          <audio
            ref={english}
            src={"/" + f.id + "-en.m4a"}
            preload="auto"
            onError={() => setBlocked(true)}
          />
        </div>
        <div className={"screen " + f.id} onClick={play}>
          <video
            ref={video}
            src={"/" + f.id + ".mp4"}
            poster={"/" + f.id + ".jpg"}
            playsInline
            muted={!sound || lang === "en"}
            onPlaying={() => syncEnglish(true)}
            onWaiting={() => english.current?.pause()}
            onSeeking={() => english.current?.pause()}
            onTimeUpdate={() => {
              if (video.current!.readyState >= 3) syncEnglish();
            }}
            preload="auto"
            onPlay={() => {
              setPlaying(true);
              setTime(video.current!.currentTime);
            }}
            onPause={() => {
              english.current?.pause();
              setPlaying(false);
              setTime(video.current!.currentTime);
            }}
            onSeeked={() => {
              setTime(video.current!.currentTime);
              syncEnglish(true);
            }}
            onError={() => setError(true)}
          />
          {!playing && (
            <button
              className="round"
              aria-label={t >= f.seconds ? "Replay" : "Play scene"}
            >
              {t >= f.seconds ? <RotateCcw /> : <Play fill="currentColor" />}
            </button>
          )}
          {blocked && sound && lang === "en" && (
            <div className="sub">
              English audio unavailable. Try Hindi or reload.
            </div>
          )}
          {error && (
            <div className="sub">Video unavailable. Reload to retry.</div>
          )}
          {cc && sound && line && !(blocked && lang === "en") && (
            <div className="sub">
              {lang === "hi" ? (
                <>
                  <div lang="hi">{line.hi}</div>
                  {line.en}
                </>
              ) : (
                <>
                  <div lang="en">{line.en}</div>
                  <span lang="hi">{line.hi}</span>
                </>
              )}
            </div>
          )}
        </div>
        <div className="controls">
          <button onClick={play} aria-label={playing ? "Pause" : "Play"}>
            {playing ? <Pause /> : <Play fill="currentColor" />}
          </button>
          {clock(t)}
          <input
            aria-label="Playback position"
            type="range"
            min={0}
            max={f.seconds}
            step=".01"
            value={t}
            onChange={(e) => (video.current!.currentTime = +e.target.value)}
          />
          {clock(f.seconds)}
          <button
            onClick={() => setCaptions(!cc)}
            aria-label="Bilingual subtitles"
            aria-pressed={cc}
          >
            <Subtitles />
          </button>
          <button onClick={expand} aria-label="Fullscreen">
            {full ? <Minimize /> : <Maximize />}
          </button>
        </div>
      </div>
      <div className="tips">
        <kbd>Space</kbd> Play / pause &nbsp; &nbsp; <kbd>V</kbd> Switch voices
      </div>
      <p className="note">
        AI-imagined dialogue, based on the title cards and story
      </p>
      <section id="making">
        <Ornament />
        <h2>How it was made</h2>
        <div className="steps">
          <div>
            <Clapperboard />
            <b>{f.id === "moon" ? "Scene setup" : "Title card"}</b>
            {f.card}
            <img
              alt={f.id === "moon" ? "The launch cannon" : "Original film card"}
              src={"/" + f.id + "-card.jpg"}
            />
          </div>
          <div>
            <Feather />
            <b>Script</b>
            <span lang="hi">{example.hi}</span>
            <br />
            {example.en}
            <button className="listen" onClick={() => cue(example.start)}>
              <Play size={16} /> Play at {clock(example.start)}
            </button>
          </div>
          <div>
            <Mic />
            <b>Voices</b>
            {f.cast} voice the {lang === "en" ? "English" : "Hindi"} lines.{" "}
            <audio
              ref={sample}
              preload="none"
              src={"/" + f.id + (lang === "en" ? "-en" : "") + "-voice.mp3"}
              onPlay={() => setHearing(true)}
              onPause={() => setHearing(false)}
            />
            <button className="listen" onClick={solo}>
              {hearing ? <Pause size={16} /> : <AudioLines size={16} />}{" "}
              {hearing ? "Pause" : "Hear " + example.character}
            </button>
          </div>
          <div>
            <Film />
            <b>Final film</b>Music and effects join the timed dialogue. The
            original faces stay untouched.
            <img src={"/" + f.id + ".jpg"} alt={f.scene} />
          </div>
        </div>
        <details>
          <summary>Read the full script</summary>
          {lines.map((l) => (
            <button className="cue" onClick={() => cue(l.start)} key={l.start}>
              <b>
                {clock(l.start)} · {l.character}
              </b>
              <span lang="hi">{l.hi}</span>
              <i>{l.en}</i>
            </button>
          ))}
        </details>
        <p>{f.description}</p>
        <a
          href={"https://archive.org/details/" + f.archive}
          target="_blank"
          rel="noreferrer"
        >
          Internet Archive · {f.license} ↗
        </a>
      </section>
      <Footer />
    </main>
  );
}
function App() {
  const [lang, setLang] = useState<Lang>(() =>
    localStorage.getItem("talkies-language") === "en" ? "en" : "hi",
  );
  function choose(language: Lang) {
    setLang(language);
    localStorage.setItem("talkies-language", language);
  }

  const get = () => films.find((f) => location.pathname === "/" + f.id);
  const [film, set] = useState(get);
  useEffect(() => {
    const handle = () => set(get());
    window.addEventListener("popstate", handle);
    return () => window.removeEventListener("popstate", handle);
  }, []);
  function go(f?: Feature) {
    history.pushState({}, "", f ? "/" + f.id : "/");
    set(f);
    window.scrollTo(0, 0);
  }
  return (
    <>
      {film ? (
        <Player
          lang={lang}
          choose={choose}
          key={film.id}
          f={film}
          back={() => go()}
        />
      ) : (
        <Picker lang={lang} choose={choose} open={go} />
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
