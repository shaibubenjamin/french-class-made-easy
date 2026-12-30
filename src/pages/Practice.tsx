import { Link } from "react-router-dom";
import { useSession } from "../lib/session.tsx";
import { youtubeLinks } from "../components/audio.tsx";

const ITEMS = [
  {
    to: "/sounds",
    icon: "👄",
    title: "Sounds of French",
    when: "Your first weeks",
    text: "The seven sounds English speakers find hardest (u, the nasal vowels, the r, liaison and more), with words to say back.",
  },
  {
    to: "/listen",
    icon: "🎙️",
    title: "Listen & repeat",
    when: "Every day",
    text: "Paste or pick a French text, hear it sentence by sentence and say it back. The quickest way to get speaking.",
  },
  {
    to: "/review",
    icon: "🔁",
    title: "Fix my mistakes",
    when: "After each lesson",
    text: "The questions you got wrong, with the right answers. Ten minutes here saves you repeating whole lessons.",
  },
  {
    to: "/exam",
    icon: "🎯",
    title: "TCF Canada practice exam",
    when: "Once a month, or before the real test",
    text: "All four parts, timed like the real thing, with an estimated NCLC score at the end.",
  },
];

export default function Practice() {
  const { me } = useSession();
  const level = me?.profile.current_level ?? "A1";
  const extra = youtubeLinks(level, "", "français")[2];
  return (
    <div className="container stack">
      <div>
        <h1 style={{ marginBottom: 4 }}>Practice</h1>
        <p className="muted" style={{ marginTop: 0 }}>
          Lessons teach you something new. Practice is where it sticks. Pick one, in this order if you're unsure.
        </p>
      </div>
      <ol className="practice-list">
        {ITEMS.map((it) => (
          <li key={it.to}>
            <Link to={it.to} className="card action-card">
              <span aria-hidden="true">{it.icon}</span>
              <div>
                <strong>{it.title}</strong> <span className="badge">{it.when}</span>
                <p className="small muted" style={{ margin: "4px 0 0" }}>{it.text}</p>
              </div>
            </Link>
          </li>
        ))}
        <li>
          <a href={extra.href} target="_blank" rel="noopener noreferrer" className="card action-card">
            <span aria-hidden="true">📺</span>
            <div>
              <strong>Extra listening ↗</strong> <span className="badge">When you have time</span>
              <p className="small muted" style={{ margin: "4px 0 0" }}>French videos for {level} on YouTube. Watch with French subtitles on.</p>
            </div>
          </a>
        </li>
      </ol>
    </div>
  );
}
