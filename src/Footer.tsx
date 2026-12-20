import React, { useRef } from "react";
import { Heart, Info, X, ArrowUpRight } from "lucide-react";
import { films } from "./films";
const repository = "https://github.com/Arpit-Khandelwal/talkies";
const profile = "https://x.com/arpitkhandelwa3";
const credits = { raja: 357, moon: 297, train: 367 };
export default function Footer() {
  const info = useRef<HTMLDialogElement>(null),
    sponsor = useRef<HTMLDialogElement>(null);
  function show(dialog: HTMLDialogElement) {
    document
      .querySelectorAll("video,audio")
      .forEach((el) => (el as HTMLMediaElement).pause());
    dialog.showModal();
  }
  return (
    <footer className="endcredits">
      <button aria-haspopup="dialog" onClick={() => show(info.current!)}>
        <Info size={17} />
        More info
      </button>
      <span>
        Built with Codex by{" "}
        <a href={profile} target="_blank" rel="noopener noreferrer">
          Arpit
        </a>
        <span aria-hidden="true"> · </span>
        <a
          className="repo-link"
          href={repository}
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub <ArrowUpRight size={15} aria-hidden />
        </a>
      </span>
      <button
        className="support"
        aria-haspopup="dialog"
        onClick={() => show(sponsor.current!)}
      >
        <Heart size={17} />
        Sponsor this project
      </button>
      <dialog
        ref={info}
        aria-labelledby="about-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) info.current?.close();
        }}
      >
        <article>
          <button
            className="dismiss"
            aria-label="Close"
            onClick={() => info.current?.close()}
          >
            <X />
          </button>
          <h2 id="about-title">About Talkies</h2>
          <p>
            Three silent classics, reimagined in Hindi and English. The dialogue
            follows the stories and the actors’ gestures. The original faces
            stay untouched.
          </p>
          <h3>1,021 ElevenLabs credits used</h3>
          <div className="ledger">
            {[
              [219, "Voices"],
              [218, "Effects"],
              [584, "Music"],
            ].map(([amount, label]) => (
              <div key={label}>
                <strong>{amount}</strong>
                {label}
              </div>
            ))}
          </div>
          <p>
            These credits paid for both editions. Replaying a scene or switching
            languages uses no extra credits.
          </p>
          <h3>Film sources &amp; credits</h3>
          {films.map((f) => (
            <a
              className="source"
              target="_blank"
              rel="noopener noreferrer"
              href={"https://archive.org/details/" + f.archive}
              key={f.id}
            >
              <span>
                {f.name} <ArrowUpRight size={14} />
                <small>
                  {f.year} · {f.license}
                </small>
              </span>
              <span>{credits[f.id]} credits</span>
            </a>
          ))}
          <p className="fine">
            Footage from the Internet Archive. Stock voices, effects and music
            generated with ElevenLabs and mixed with FFmpeg.
          </p>
          <a
            className="repo-link"
            href={repository}
            target="_blank"
            rel="noopener noreferrer"
          >
            View source on GitHub <ArrowUpRight size={16} aria-hidden />
          </a>
        </article>
      </dialog>
      <dialog
        className="sponsorship"
        ref={sponsor}
        aria-labelledby="support-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) sponsor.current?.close();
        }}
      >
        <article>
          <button
            className="dismiss"
            aria-label="Close"
            onClick={() => sponsor.current?.close()}
          >
            <X />
          </button>
          <Heart size={30} aria-hidden />
          <h2 id="support-title">Help me bring more movies to life</h2>
          <p>
            Your sponsorship helps cover the voices, sound effects and music for
            the next silent classic. Have a film in mind? Tell me which one
            you’d love to hear.
          </p>
          <a
            className="admit"
            href="https://github.com/sponsors/Arpit-Khandelwal"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Heart size={20} />
            Sponsor on GitHub
          </a>
          <a href={profile} target="_blank" rel="noopener noreferrer">
            Find me on X ↗
          </a>
        </article>
      </dialog>
    </footer>
  );
}
