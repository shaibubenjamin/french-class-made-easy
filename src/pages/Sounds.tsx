import { Link } from "react-router-dom";
import { SayIt, SpeakButton, SpeedPicker } from "../components/audio.tsx";

interface SoundSet {
  id: string;
  title: string;
  tip: string;
  words: string[];
  sentence: string;
}

// The sounds English speakers find hardest, in the order a teacher would take them.
const SETS: SoundSet[] = [
  {
    id: "u-ou",
    title: "u and ou",
    tip: "For ou, round your lips as in “food”. For u, keep that round shape but say “ee” behind it. Tu and tout are different words.",
    words: ["tu", "tout", "vu", "vous", "rue", "roue", "dessus", "dessous"],
    sentence: "Tu as vu la rue où nous habitons ?",
  },
  {
    id: "nasal",
    title: "Nasal vowels: an, on, in",
    tip: "The n is not pronounced. The air goes through your nose instead. Three different sounds: an/en (open mouth), on (round lips), in/ain/un (smile).",
    words: ["vent", "vont", "vin", "lent", "long", "lin", "banc", "bon", "bain"],
    sentence: "Mon enfant prend du pain blanc le matin.",
  },
  {
    id: "e-e",
    title: "é and è",
    tip: "é is closed, with a small smile, as in “café”. è (also ê, ai) is more open, close to the “e” in “bed”.",
    words: ["été", "café", "parler", "mère", "très", "fête", "lait", "pré", "près"],
    sentence: "Mon père préfère le café très fort.",
  },
  {
    id: "r",
    title: "The French r",
    tip: "Made at the back of the throat, where you would gargle, not with the tip of the tongue. Keep it light; it is softer than it sounds at first.",
    words: ["rue", "rouge", "Paris", "très", "merci", "arriver", "travailler"],
    sentence: "Robert arrive à Paris mardi soir.",
  },
  {
    id: "silent",
    title: "Silent endings",
    tip: "Most final consonants are silent: petit, grand, beaucoup. The -ent of ils parlent is silent too. C, R, F and L are often heard: avec, bonjour, neuf, avril.",
    words: ["petit", "grand", "beaucoup", "trois", "ils parlent", "avec", "bonjour", "neuf"],
    sentence: "Ils parlent beaucoup avec leurs petits enfants.",
  },
  {
    id: "liaison",
    title: "Liaison",
    tip: "A silent final letter is pronounced when the next word starts with a vowel sound. s and x sound like z: les‿amis, deux‿enfants.",
    words: ["les amis", "vous avez", "un homme", "deux enfants", "très important", "c'est un ami"],
    sentence: "Nous avons deux enfants et ils ont un petit chien.",
  },
  {
    id: "rhythm",
    title: "Rhythm",
    tip: "Give each syllable about the same length, and put a little weight on the last syllable of each group of words. French flows like one long word per group.",
    words: ["Je voudrais un café", "Il habite à Paris", "Qu'est-ce que c'est ?"],
    sentence: "Le week-end, je vais au marché avec ma sœur.",
  },
];

export default function Sounds() {
  return (
    <div className="container narrow stack">
      <div>
        <p className="small" style={{ margin: 0 }}><Link to="/practice">← Practice</Link></p>
        <h1 style={{ marginBottom: 4 }}>Sounds of French</h1>
        <p className="muted" style={{ marginTop: 0 }}>
          Seven sounds cause most of the trouble for English speakers. Take one a day in your first weeks: listen, say each word, then the
          sentence. Slow the voice down if you need to.
        </p>
        <SpeedPicker label="Voice speed" />
      </div>
      {SETS.map((s, i) => (
        <section key={s.id} className="card stack" aria-labelledby={`snd-${s.id}`}>
          <h2 id={`snd-${s.id}`} style={{ margin: 0 }}>
            <span className="muted" style={{ fontWeight: 400 }}>{i + 1}.</span> {s.title}
          </h2>
          <p style={{ margin: 0 }}>{s.tip}</p>
          <ul className="sound-words">
            {s.words.map((w) => (
              <li key={w}>
                <span lang="fr" className="fr">{w}</span>
                <SpeakButton text={w} label={`Hear ${w}`} />
                <SayIt text={w} />
              </li>
            ))}
          </ul>
          <div className="sound-sentence">
            <span className="small muted">Now the sentence</span>
            <p lang="fr" className="fr" style={{ margin: "2px 0 6px" }}>{s.sentence}</p>
            <span className="row" style={{ gap: 6 }}>
              <SpeakButton text={s.sentence} label="Hear the sentence" />
              <SayIt text={s.sentence} />
            </span>
          </div>
        </section>
      ))}
    </div>
  );
}
