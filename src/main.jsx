import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft, ArrowRight, BarChart3, BookOpen, Check, ChevronDown,
  CircleHelp, Clock3, Copy, Ear, Gauge, GraduationCap, Headphones,
  LayoutGrid, Link2, LockKeyhole, Music, Music2, Pause, Piano,
  Play, Plus, RotateCcw, Settings2, SlidersHorizontal, Sparkles,
  Target, Trophy, UserRound, Users, Volume2, X, ExternalLink
} from "lucide-react";
import "./styles.css";

const noteNames = ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si"];
const noteLetters = ["C", "D", "E", "F", "G", "A", "B"];
const rhythmLevels = {
  Inicial: [
    { id: "quarter", label: "Negra", symbol: "♩", beats: 1, hits: [0] },
    { id: "pair-eighths", label: "2 corcheas", symbol: "♫", beats: 1, hits: [0, 0.5] },
    { id: "half", label: "Blanca", symbol: "𝅗𝅥", beats: 2, hits: [0] },
    { id: "quarter-quarter", label: "2 negras", symbol: "♩♩", beats: 2, hits: [0, 1] },
    { id: "quarter-two-eighths", label: "Negra + 2 corcheas", symbol: "♩♫", beats: 2, hits: [0, 1, 1.5] },
    { id: "two-eighths-quarter", label: "2 corcheas + negra", symbol: "♫♩", beats: 2, hits: [0, 0.5, 1] },
    { id: "whole", label: "Redonda", symbol: "𝅝", beats: 4, hits: [0] },
  ],
  Intermedio: [
    { id: "four16", label: "4 semicorcheas", symbol: "♬", beats: 1, hits: [0, 0.25, 0.5, 0.75] },
    { id: "eighth-two16", label: "Corchea + 2 semicorcheas", symbol: "♪𝅘𝅥𝅯𝅘𝅥𝅯", beats: 1, hits: [0, 0.5, 0.75] },
    { id: "two16-eighth", label: "2 semicorcheas + corchea", symbol: "𝅘𝅥𝅯𝅘𝅥𝅯♪", beats: 1, hits: [0, 0.25, 0.5] },
    { id: "dotted-quarter", label: "Negra con puntillo", symbol: "♩.", beats: 1.5, hits: [0] },
    { id: "eighth-quarter", label: "Corchea + negra", symbol: "♪♩", beats: 1.5, hits: [0, 0.5] },
    { id: "sync-basic", label: "Síncopa básica", symbol: "♪♩♪", beats: 2, hits: [0, 0.5, 1.5] },
    { id: "offbeat-eighths", label: "Corcheas a contratiempo", symbol: "♪ · ♪", beats: 2, hits: [0.5, 1.5] },
    { id: "dotted-half", label: "Blanca con puntillo", symbol: "𝅗𝅥.", beats: 3, hits: [0] },
  ],
  Avanzado: [
    { id: "triplet", label: "Tresillo", symbol: "♪3♪", beats: 1, hits: [0, 1/3, 2/3] },
    { id: "dotted-eighth-sixteenth", label: "Corchea con puntillo + semicorchea", symbol: "♪.𝅘𝅥𝅯", beats: 1, hits: [0, 0.75] },
    { id: "sixteenth-dotted-eighth", label: "Semicorchea + corchea con puntillo", symbol: "𝅘𝅥𝅯♪.", beats: 1, hits: [0, 0.25] },
    { id: "sixteenth-sync", label: "Síncopa de semicorcheas", symbol: "𝅘𝅥𝅯♪𝅘𝅥𝅯", beats: 1, hits: [0, 0.25, 0.75] },
    { id: "triplet-plus-eighths", label: "Tresillo + 2 corcheas", symbol: "3♪♫", beats: 2, hits: [0, 1/3, 2/3, 1, 1.5] },
    { id: "quarter-triplet", label: "Tresillo de negras", symbol: "♩3♩", beats: 2, hits: [0, 2/3, 4/3] },
    { id: "six-eight-basic", label: "Patrón en 6/8", symbol: "♪♪♪ ♪♪♪", beats: 2, hits: [0, 1/3, 2/3, 1, 4/3, 5/3] },
    { id: "hemiola", label: "Hemiolia 3:2", symbol: "♩♩♩", beats: 2, hits: [0, 2/3, 4/3] },
  ],
};
const gameMeta = {
  notes: { title: "Cazador de notas", eyebrow: "LECTURA MUSICAL", icon: Music2, color: "coral" },
  rhythm: { title: "Detective del ritmo", eyebrow: "OÍDO Y RITMO", icon: Ear, color: "mint" },
  chords: { title: "Constructor de acordes", eyebrow: "ARMONÍA", icon: Piano, color: "blue" },
};

const DEFAULT_CONFIG = {
  notes: true,
  rhythm: true,
  chords: true,
  noteLevel: "Intermedio",
  rhythmLevel: "Inicial",
  chordLevel: "Intermedio",
  noteRegister: "C4-C5",
  rhythmLength: 4,
  sessionMinutes: 10,
  questions: 10,
};

const SESSION_VERSION = 1;

function normalizeSessionConfig(value = {}) {
  const allowedLevels = ["Inicial", "Intermedio", "Avanzado"];
  const allowedRegisters = ["C4-C5", "G3-G5", "C3-C5", "C2-C6", "A0-C8"];
  const allowedRhythmLengths = [3, 4, 5, 6, 8];

  const next = { ...DEFAULT_CONFIG, ...value };
  next.notes = Boolean(next.notes);
  next.rhythm = Boolean(next.rhythm);
  next.chords = Boolean(next.chords);
  next.noteLevel = allowedLevels.includes(next.noteLevel) ? next.noteLevel : DEFAULT_CONFIG.noteLevel;
  next.rhythmLevel = allowedLevels.includes(next.rhythmLevel) ? next.rhythmLevel : DEFAULT_CONFIG.rhythmLevel;
  next.chordLevel = allowedLevels.includes(next.chordLevel) ? next.chordLevel : DEFAULT_CONFIG.chordLevel;
  next.noteRegister = allowedRegisters.includes(next.noteRegister) ? next.noteRegister : DEFAULT_CONFIG.noteRegister;
  next.rhythmLength = allowedRhythmLengths.includes(Number(next.rhythmLength)) ? Number(next.rhythmLength) : DEFAULT_CONFIG.rhythmLength;
  next.sessionMinutes = Math.max(3, Math.min(60, Number(next.sessionMinutes) || DEFAULT_CONFIG.sessionMinutes));
  next.questions = Math.max(5, Math.min(30, Number(next.questions) || DEFAULT_CONFIG.questions));

  if (!next.notes && !next.rhythm && !next.chords) next.notes = true;
  return next;
}

function makeSessionToken() {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, byte => byte.toString(36).padStart(2, "0")).join("").slice(0, 10).toUpperCase();
}

function safeStudentName(value) {
  return String(value || "Alumno").trim().slice(0, 40) || "Alumno";
}

function encodeSessionPayload(payload) {
  const json = JSON.stringify(payload);
  return btoa(unescape(encodeURIComponent(json)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function decodeSessionPayload(value) {
  try {
    const normalized = String(value || "").replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    return JSON.parse(decodeURIComponent(escape(atob(padded))));
  } catch {
    return null;
  }
}

function getSessionFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const encoded = params.get("s");
  if (!encoded) return null;

  const payload = decodeSessionPayload(encoded);
  if (!payload || payload.v !== SESSION_VERSION || !payload.token) return null;

  return {
    token: String(payload.token),
    student: safeStudentName(payload.student),
    createdAt: payload.createdAt,
    config: normalizeSessionConfig(payload.config),
  };
}

function createSessionLink({ student, config }) {
  const payload = {
    v: SESSION_VERSION,
    token: makeSessionToken(),
    student: safeStudentName(student),
    createdAt: new Date().toISOString(),
    config: normalizeSessionConfig(config),
  };

  const url = new URL(window.location.href);
  url.pathname = "/";
  url.search = `?s=${encodeSessionPayload(payload)}`;
  url.hash = "";

  return {
    token: payload.token,
    student: payload.student,
    url: url.toString(),
    shortLabel: `${url.host}/?s=${encodeSessionPayload(payload).slice(0, 18)}...`,
  };
}

const dailyListenings = [
  { composer: "Serguéi Rachmaninov", work: "Concierto para piano n.º 2", detail: "Una obra inmensa, romántica y llena de melodías que parecen respirar.", query: "Rachmaninoff Piano Concerto No 2 full performance" },
  { composer: "Frédéric Chopin", work: "Nocturno op. 9 n.º 2", detail: "Escucha cómo la melodía canta y se adorna sobre un acompañamiento tranquilo.", query: "Chopin Nocturne Op 9 No 2 performance" },
  { composer: "Johann Sebastian Bach", work: "Suite para violonchelo n.º 1 · Preludio", detail: "Una sola línea crea armonía, movimiento y una arquitectura perfecta.", query: "Bach Cello Suite No 1 Prelude performance" },
  { composer: "Ludwig van Beethoven", work: "Sinfonía n.º 7 · II. Allegretto", detail: "Fíjate en el ritmo constante y en cómo crece la música capa a capa.", query: "Beethoven Symphony No 7 Allegretto performance" },
  { composer: "Claude Debussy", work: "Clair de lune", detail: "Colores, silencios y armonías que convierten el piano en luz.", query: "Debussy Clair de lune performance" },
  { composer: "Wolfgang A. Mozart", work: "Réquiem · Lacrimosa", detail: "Observa cómo las voces y la orquesta construyen una emoción compartida.", query: "Mozart Requiem Lacrimosa performance" },
  { composer: "Piotr Ilich Chaikovski", work: "El lago de los cisnes · Tema", detail: "Una melodía inolvidable y una gran lección de color orquestal.", query: "Tchaikovsky Swan Lake theme orchestra performance" },
  { composer: "Antonio Vivaldi", work: "Las cuatro estaciones · Primavera", detail: "Identifica cómo los instrumentos imitan pájaros, viento y tormentas.", query: "Vivaldi Four Seasons Spring full performance" },
  { composer: "Gustav Mahler", work: "Sinfonía n.º 5 · Adagietto", detail: "Una gran respiración orquestal construida con cuerdas y arpa.", query: "Mahler Symphony No 5 Adagietto performance" },
  { composer: "Maurice Ravel", work: "Boléro", detail: "El mismo ritmo y la misma melodía cambian de color sin dejar de crecer.", query: "Ravel Bolero full orchestra performance" },
  { composer: "Erik Satie", work: "Gymnopédie n.º 1", detail: "Sencillez, espacio y armonías que parecen detener el tiempo.", query: "Satie Gymnopedie No 1 performance" },
  { composer: "Franz Schubert", work: "Ave Maria", detail: "Escucha la continuidad de la melodía sobre un acompañamiento ondulante.", query: "Schubert Ave Maria classical performance" },
  { composer: "Johannes Brahms", work: "Danza húngara n.º 5", detail: "Contrastes de tempo, acentos y energía inspirados en la música popular.", query: "Brahms Hungarian Dance No 5 orchestra" },
  { composer: "Georg Friedrich Händel", work: "Música acuática · Alla Hornpipe", detail: "Una celebración barroca brillante: atiende al diálogo entre metales y cuerdas.", query: "Handel Water Music Alla Hornpipe performance" },
  { composer: "Joseph Haydn", work: "Sinfonía n.º 94 · Sorpresa", detail: "Humor musical y contrastes dinámicos para mantener despierto al público.", query: "Haydn Surprise Symphony second movement" },
  { composer: "Felix Mendelssohn", work: "Sueño de una noche de verano · Obertura", detail: "La orquesta dibuja un mundo mágico con articulaciones ligeras y veloces.", query: "Mendelssohn Midsummer Night Dream Overture" },
  { composer: "Camille Saint-Saëns", work: "El carnaval de los animales · El cisne", detail: "Una melodía larga y serena que parece deslizarse sobre el agua.", query: "Saint Saens The Swan cello performance" },
  { composer: "Nikolái Rimski-Kórsakov", work: "Scheherazade · El mar", detail: "Descubre cómo la orquesta cuenta una historia sin utilizar palabras.", query: "Rimsky Korsakov Scheherazade The Sea performance" },
  { composer: "Modest Músorgski", work: "Cuadros de una exposición · La gran puerta de Kiev", detail: "Música monumental que transforma una imagen en sonido.", query: "Mussorgsky Great Gate of Kiev orchestra" },
  { composer: "Edvard Grieg", work: "Peer Gynt · La mañana", detail: "Observa cómo despierta la orquesta desde una melodía muy sencilla.", query: "Grieg Morning Mood orchestra performance" },
  { composer: "Antonín Dvořák", work: "Sinfonía del Nuevo Mundo · Largo", detail: "Una melodía nostálgica viaja entre familias instrumentales.", query: "Dvorak New World Symphony Largo performance" },
  { composer: "Giacomo Puccini", work: "Turandot · Nessun dorma", detail: "La voz crece con la orquesta hasta un final de enorme intensidad.", query: "Puccini Nessun Dorma opera performance" },
  { composer: "Giuseppe Verdi", work: "Nabucco · Va, pensiero", detail: "Escucha cómo un coro puede sonar como una sola voz colectiva.", query: "Verdi Va pensiero chorus performance" },
  { composer: "Richard Wagner", work: "La valquiria · Cabalgata de las valquirias", detail: "Motivos poderosos, metales y una sensación continua de movimiento.", query: "Wagner Ride of the Valkyries orchestra" },
  { composer: "Richard Strauss", work: "Así habló Zaratustra · Amanecer", detail: "Un comienzo construido desde el sonido más grave hasta una luz deslumbrante.", query: "Richard Strauss Also Sprach Zarathustra Sunrise" },
  { composer: "Igor Stravinsky", work: "La consagración de la primavera · Danza de los adolescentes", detail: "Acentos imprevisibles y ritmos que cambiaron la historia de la música.", query: "Stravinsky Rite of Spring Augurs of Spring" },
  { composer: "Serguéi Prokófiev", work: "Romeo y Julieta · Danza de los caballeros", detail: "Gravedad, tensión y carácter creados mediante ritmo y registro.", query: "Prokofiev Dance of the Knights orchestra" },
  { composer: "Dmitri Shostakóvich", work: "Vals n.º 2", detail: "Un vals elegante con una sombra irónica muy característica.", query: "Shostakovich Waltz No 2 orchestra" },
  { composer: "Gabriel Fauré", work: "Réquiem · In paradisum", detail: "Texturas suaves y luminosas que buscan serenidad más que dramatismo.", query: "Faure Requiem In Paradisum performance" },
  { composer: "Jean Sibelius", work: "Finlandia", detail: "La orquesta pasa de la tensión a un himno amplio y esperanzador.", query: "Sibelius Finlandia full performance" },
  { composer: "Manuel de Falla", work: "El amor brujo · Danza ritual del fuego", detail: "Pulso, repetición y color orquestal con raíz flamenca.", query: "Falla Ritual Fire Dance orchestra" },
  { composer: "Isaac Albéniz", work: "Asturias", detail: "El piano imita la energía, los ataques y las resonancias de una guitarra.", query: "Albeniz Asturias piano performance" },
  { composer: "Enrique Granados", work: "Danzas españolas · Andaluza", detail: "Una melodía expresiva sobre un acompañamiento de sabor popular.", query: "Granados Spanish Dance Andaluza performance" },
  { composer: "George Gershwin", work: "Rhapsody in Blue", detail: "El jazz entra en la sala de conciertos entre ritmos urbanos y grandes melodías.", query: "Gershwin Rhapsody in Blue full performance" },
  { composer: "Leonard Bernstein", work: "West Side Story · Mambo", detail: "Ritmo, metales y percusión en una explosión de energía escénica.", query: "Bernstein West Side Story Mambo orchestra" },
  { composer: "Aaron Copland", work: "Appalachian Spring · Simple Gifts", detail: "Texturas transparentes y una melodía que se transforma poco a poco.", query: "Copland Appalachian Spring Simple Gifts" },
  { composer: "Arvo Pärt", work: "Spiegel im Spiegel", detail: "Escucha el silencio entre las notas y la calma de un proceso casi infinito.", query: "Arvo Part Spiegel im Spiegel performance" },
];

function App() {
  const initialSession = useMemo(() => getSessionFromUrl(), []);
  const [view, setView] = useState("home");
  const [teacherOpen, setTeacherOpen] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);
  const [copied, setCopied] = useState(false);
  const [student, setStudent] = useState(initialSession?.student || "Alumno/a");
  const [sessionToken] = useState(initialSession?.token || null);
  const [config, setConfig] = useState(() => normalizeSessionConfig(initialSession?.config));
  const listening = dailyListenings[Math.floor(Date.now() / 86400000) % dailyListenings.length];
  const activeGames = Object.keys(gameMeta).filter(key => config[key]);

  const startGame = (game) => {
    if (!config[game]) return;
    setView(game);
    window.scrollTo(0, 0);
  };
  if (view !== "home") {
    return <GameShell game={view} onBack={() => setView("home")} config={config} />;
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setView("home")} aria-label="Inicio">
          <span className="brand-mark"><Music size={20} strokeWidth={2.4} /></span>
          <span>Yamaha<b>Verano</b></span>
        </button>
        <nav className="nav-tabs">
          <button className="nav-tab active"><LayoutGrid size={17} /> Mi sesión</button>
          <button className="nav-tab"><BarChart3 size={17} /> Mi progreso</button>
        </nav>
        <div className="top-actions">
          <button className="teacher-link" onClick={() => setTeacherOpen(true)}><GraduationCap size={17} /> Zona docente</button>
          <span className="avatar">{student.slice(0, 1).toUpperCase()}</span>
          <span className="student-name">{student} <ChevronDown size={15} /></span>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow-pill"><Sparkles size={14} /> {sessionToken ? `SESIÓN ${sessionToken}` : "SESIÓN DE HOY"}</div>
            <h1>¡Hola, {student}! <span>👋</span></h1>
            <p>Tu oído está listo. Hoy tienes {activeGames.length} {activeGames.length === 1 ? "reto preparado" : "retos preparados"} por tu profe.</p>
          </div>
          <div className="streak">
            <span className="streak-icon">🔥</span>
            <div><b>4 días</b><small>de racha</small></div>
          </div>
          <div className="floating-note n1">♪</div>
          <div className="floating-note n2">♫</div>
          <div className="floating-note n3">♩</div>
        </section>

        <section className="content">
          <div className="session-heading">
            <div>
              <span className="overline">SESIÓN PERSONALIZADA</span>
              <h2>Tu práctica de hoy</h2>
            </div>
            <div className="session-progress">
              <div className="progress-label"><span>Progreso de la sesión</span><b>0 de {activeGames.length}</b></div>
              <div className="progress-track"><span style={{ width: "5%" }} /></div>
            </div>
          </div>

          <div className="game-grid">
            {config.notes && (
              <GameCard
                game="notes" number="01" title="Cazador de notas"
                description="Adivina la nota del pentagrama usando piano, notación anglosajona o notación española."
                tags={[config.noteLevel === "Inicial" ? "Clave de sol" : "Claves de sol y fa", noteRegisterRanges[config.noteRegister]?.label || "Registro personalizado"]} level={config.noteLevel}
                onPlay={() => startGame("notes")}
              />
            )}
            {config.rhythm && (
              <GameCard
                game="rhythm" number="02" title="Detective del ritmo"
                description="Escucha el patrón y ordena las células rítmicas como en un rhythm trainer."
                tags={[`${config.rhythmLength} tarjetas`, config.rhythmLevel === "Avanzado" ? "Tresillos y síncopas" : config.rhythmLevel === "Intermedio" ? "Puntillos y semicorcheas" : "Negras y corcheas"]} level={config.rhythmLevel}
                onPlay={() => startGame("rhythm")}
              />
            )}
            {config.chords && (
              <GameCard
                game="chords" number="03" title="Constructor de acordes"
                description="Construye en el teclado el acorde mostrado en cifrado americano estándar."
                tags={[config.chordLevel === "Avanzado" ? "Séptimas y extensiones" : config.chordLevel === "Intermedio" ? "Suspendidos y alterados" : "Tríadas", "Teclado de 2 octavas"]} level={config.chordLevel}
                onPlay={() => startGame("chords")}
              />
            )}
          </div>

          <article className="listening-card">
            <div className="listening-cover">
              <span className="vinyl-ring"><Headphones size={31} /></span>
              <span className="listening-note">♪</span>
            </div>
            <div className="listening-copy">
              <span className="listening-eyebrow"><Sparkles size={13}/> ESCUCHA DEL DÍA</span>
              <h3>{listening.work}</h3>
              <b>{listening.composer}</b>
              <p>{listening.detail}</p>
            </div>
            <div className="listening-actions">
              <a
                className="youtube-button"
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(listening.query)}`}
                target="_blank"
                rel="noreferrer"
              >
                <span><Play size={19} fill="currentColor" /></span>
                Escuchar en YouTube
                <ExternalLink size={15} />
              </a>

              <a
                className="spotify-button"
                href={`https://open.spotify.com/search/${encodeURIComponent(`${listening.composer} ${listening.work}`)}`}
                target="_blank"
                rel="noreferrer"
              >
                <span><Headphones size={19} /></span>
                Escuchar en Spotify
                <ExternalLink size={15} />
              </a>
            </div>
          </article>

          <div className="daily-tip">
            <span className="tip-icon">💡</span>
            <div><b>Consejo del día</b><p>En el ejercicio de ritmo, marca el pulso suavemente con el pie mientras escuchas.</p></div>
            <button><CircleHelp size={17} /> Ver ayuda</button>
          </div>
        </section>
      </main>

      <footer>
        <span><span className="mini-brand"><Music size={13} /></span> YamahaVerano</span>
        <span>Hecho con ♪ para aprender música</span>
        <span><button>Ayuda</button><button>Privacidad</button></span>
      </footer>

      {teacherOpen && (
        <TeacherPanel
          config={config} setConfig={setConfig} student={student} setStudent={setStudent}
          ready={sessionReady} setReady={setSessionReady}
          copied={copied} setCopied={setCopied}
          onClose={() => { setTeacherOpen(false); setSessionReady(false); }}
        />
      )}
    </div>
  );
}

function GameCard({ game, number, title, description, tags, level, onPlay }) {
  const meta = gameMeta[game];
  const Icon = meta.icon;
  return (
    <article className={`game-card ${meta.color}`}>
      <div className="card-art">
        <span className="card-number">{number}</span>
        <div className="art-circle"><Icon size={44} strokeWidth={1.8} /></div>
        {game === "notes" && <div className="mini-staff"><i/><i/><i/><i/><i/><b>♪</b><em>♩</em></div>}
        {game === "rhythm" && <div className="sound-waves"><i/><i/><i/><i/><i/></div>}
        {game === "chords" && <div className="mini-keys">{[1,2,3,4,5,6,7].map(x=><i key={x}/>)}</div>}
      </div>
      <div className="card-body">
        <div className="card-kicker"><span>{meta.eyebrow}</span><span className={`level ${level === "Inicial" ? "easy" : ""}`}>{level}</span></div>
        <h3>{title}</h3>
        <p>{description}</p>
        <div className="tag-row">{tags.map(t => <span key={t}>{t}</span>)}</div>
        <button className="play-button" onClick={onPlay}><Play size={17} fill="currentColor" /> Empezar reto <ArrowRight size={18} /></button>
      </div>
    </article>
  );
}

function GameShell({ game, onBack, config }) {
  const meta = gameMeta[game];
  const initialSeconds = Math.max(60, Number(config.sessionMinutes || 10) * 60);
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    setSecondsLeft(initialSeconds);
  }, [initialSeconds, game]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft(value => Math.max(0, value - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const timeUp = secondsLeft <= 0;
  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className={`game-page ${meta.color}`}>
      <header className="game-header">
        <button className="back-button" onClick={onBack}><ArrowLeft size={19} /> Salir</button>
        <div className="game-logo"><span><Music size={17}/></span> YamahaVerano</div>
        <div className="game-stats">
          <span><Target size={16}/> 0 pts</span>
          <span className={timeUp ? "wrong" : ""}><Clock3 size={16}/> {minutes}:{seconds}</span>
        </div>
      </header>

      {timeUp && <SessionTimeUp onBack={onBack} />}

      {game === "notes" && <NotesGame total={config.questions} level={config.noteLevel} register={config.noteRegister} disabled={timeUp} />}
      {game === "rhythm" && <RhythmGame total={config.questions} level={config.rhythmLevel} length={config.rhythmLength} disabled={timeUp} />}
      {game === "chords" && <ChordGame total={config.questions} level={config.chordLevel} disabled={timeUp} />}
    </div>
  );
}

function SessionTimeUp({ onBack }) {
  return (
    <div style={{
      maxWidth: 980,
      margin: "18px auto 0",
      padding: "16px 20px",
      borderRadius: 22,
      background: "rgba(255,255,255,.92)",
      boxShadow: "0 18px 55px rgba(20,35,75,.15)",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 16,
      flexWrap: "wrap"
    }}>
      <div>
        <b style={{ display: "block", fontSize: 18 }}>Tiempo finalizado</b>
        <span style={{ opacity: .75 }}>El cronómetro de esta sesión ha llegado a cero. Las respuestas quedan bloqueadas.</span>
      </div>
      <button className="verify-button" onClick={onBack}>Volver al menú</button>
    </div>
  );
}

function ExerciseTop({ eyebrow, title, current, total, correct }) {
  return (
    <div className="exercise-top">
      <div><span className="exercise-eyebrow">{eyebrow}</span><h1>{title}</h1></div>
      <div className="exercise-count"><b>{current}</b><span>/ {total}</span></div>
      <div className="exercise-progress"><span style={{width: `${((current-1)/total)*100}%`}} /></div>
      <div className="score-pill"><Trophy size={17}/> {correct} aciertos</div>
    </div>
  );
}

const randomFrom = (items) => items[Math.floor(Math.random() * items.length)];
const shuffle = (items) => [...items].sort(() => Math.random() - .5);

const letterOrder = ["C", "D", "E", "F", "G", "A", "B"];
const naturalSemitones = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const combinedPcNamesEn = ["C", "C#/Db", "D", "D#/Eb", "E", "F", "F#/Gb", "G", "G#/Ab", "A", "A#/Bb", "B"];
const combinedPcNamesEs = ["Do", "Do♯/Re♭", "Re", "Re♯/Mi♭", "Mi", "Fa", "Fa♯/Sol♭", "Sol", "Sol♯/La♭", "La", "La♯/Si♭", "Si"];

const chromaticSpellings = {
  0: [{ letter: "C", accidental: 0, en: "C", es: "Do" }],
  1: [{ letter: "C", accidental: 1, en: "C#", es: "Do♯" }, { letter: "D", accidental: -1, en: "Db", es: "Re♭" }],
  2: [{ letter: "D", accidental: 0, en: "D", es: "Re" }],
  3: [{ letter: "D", accidental: 1, en: "D#", es: "Re♯" }, { letter: "E", accidental: -1, en: "Eb", es: "Mi♭" }],
  4: [{ letter: "E", accidental: 0, en: "E", es: "Mi" }],
  5: [{ letter: "F", accidental: 0, en: "F", es: "Fa" }],
  6: [{ letter: "F", accidental: 1, en: "F#", es: "Fa♯" }, { letter: "G", accidental: -1, en: "Gb", es: "Sol♭" }],
  7: [{ letter: "G", accidental: 0, en: "G", es: "Sol" }],
  8: [{ letter: "G", accidental: 1, en: "G#", es: "Sol♯" }, { letter: "A", accidental: -1, en: "Ab", es: "La♭" }],
  9: [{ letter: "A", accidental: 0, en: "A", es: "La" }],
  10: [{ letter: "A", accidental: 1, en: "A#", es: "La♯" }, { letter: "B", accidental: -1, en: "Bb", es: "Si♭" }],
  11: [{ letter: "B", accidental: 0, en: "B", es: "Si" }],
};

const noteAnswerKeys = [
  { id: "C4", pc: 0, kind: "white", midi: 60, afterWhiteIndex: null, en: "C", es: "Do" },
  { id: "C#4", pc: 1, kind: "black", midi: 61, afterWhiteIndex: 0, en: "C#/Db", es: "Do♯/Re♭" },
  { id: "D4", pc: 2, kind: "white", midi: 62, afterWhiteIndex: null, en: "D", es: "Re" },
  { id: "D#4", pc: 3, kind: "black", midi: 63, afterWhiteIndex: 1, en: "D#/Eb", es: "Re♯/Mi♭" },
  { id: "E4", pc: 4, kind: "white", midi: 64, afterWhiteIndex: null, en: "E", es: "Mi" },
  { id: "F4", pc: 5, kind: "white", midi: 65, afterWhiteIndex: null, en: "F", es: "Fa" },
  { id: "F#4", pc: 6, kind: "black", midi: 66, afterWhiteIndex: 3, en: "F#/Gb", es: "Fa♯/Sol♭" },
  { id: "G4", pc: 7, kind: "white", midi: 67, afterWhiteIndex: null, en: "G", es: "Sol" },
  { id: "G#4", pc: 8, kind: "black", midi: 68, afterWhiteIndex: 4, en: "G#/Ab", es: "Sol♯/La♭" },
  { id: "A4", pc: 9, kind: "white", midi: 69, afterWhiteIndex: null, en: "A", es: "La" },
  { id: "A#4", pc: 10, kind: "black", midi: 70, afterWhiteIndex: 5, en: "A#/Bb", es: "La♯/Si♭" },
  { id: "B4", pc: 11, kind: "white", midi: 71, afterWhiteIndex: null, en: "B", es: "Si" },
  { id: "C5", pc: 0, kind: "white", midi: 72, afterWhiteIndex: null, en: "C", es: "Do" },
];

function makeSpelledPitch(midi) {
  const pc = ((midi % 12) + 12) % 12;
  const spelling = randomFrom(chromaticSpellings[pc]);
  const naturalMidi = midi - spelling.accidental;
  const octave = Math.floor(naturalMidi / 12) - 1;
  const noteIndex = letterOrder.indexOf(spelling.letter);
  const step = octave * 7 + noteIndex;
  return {
    midi,
    pc,
    clefLabel: "",
    step,
    octave,
    noteIndex,
    letter: spelling.letter,
    accidental: spelling.accidental,
    accidentalGlyph: spelling.accidental === 1 ? "♯" : spelling.accidental === -1 ? "♭" : "",
    en: spelling.en,
    es: spelling.es,
    answerEn: combinedPcNamesEn[pc],
    answerEs: combinedPcNamesEs[pc],
  };
}

const noteRegisterRanges = {
  "C4-C5": { label: "Do4–Do5", minMidi: 60, maxMidi: 72, clefs: ["treble"] },
  "G3-G5": { label: "Sol3–Sol5", minMidi: 55, maxMidi: 79, clefs: ["treble"] },
  "C3-C5": { label: "Do3–Do5", minMidi: 48, maxMidi: 72, clefs: ["bass", "treble"] },
  "C2-C6": { label: "Do2–Do6", minMidi: 36, maxMidi: 84, clefs: ["bass", "treble"] },
  "A0-C8": { label: "Piano completo A0–C8", minMidi: 21, maxMidi: 108, clefs: ["bass", "treble"] },
};

function clefForMidi(midi, allowedClefs) {
  if (allowedClefs.length === 1) return allowedClefs[0];
  return midi < 60 ? "bass" : "treble";
}

function makeNoteQuestion(level, register = "C4-C5") {
  const chosenRange = noteRegisterRanges[register] || noteRegisterRanges["C4-C5"];
  const levelLimits = level === "Inicial"
    ? { minMidi: 48, maxMidi: 72 }
    : level === "Intermedio"
      ? { minMidi: 40, maxMidi: 84 }
      : { minMidi: 21, maxMidi: 108 };

  const minMidi = Math.max(chosenRange.minMidi, levelLimits.minMidi);
  const maxMidi = Math.min(chosenRange.maxMidi, levelLimits.maxMidi);
  const midi = minMidi + Math.floor(Math.random() * (maxMidi - minMidi + 1));
  const target = makeSpelledPitch(midi);
  return { clef: clefForMidi(midi, chosenRange.clefs), target, registerLabel: chosenRange.label };
}

function useRandomClickDetector({ windowMs = 6000, maxActions = 3 } = {}) {
  const timestamps = useRef([]);
  const [warning, setWarning] = useState(null);

  const registerAction = (message) => {
    const now = Date.now();
    timestamps.current = [...timestamps.current.filter(time => now - time <= windowMs), now];
    const suspicious = timestamps.current.length >= maxActions;
    if (suspicious) {
      setWarning(message || "Parece que estás probando respuestas muy rápido. Para que el ejercicio cuente, escucha o lee con calma antes de responder.");
    }
    return suspicious;
  };

  const clearWarning = () => setWarning(null);
  const resetDetector = () => {
    timestamps.current = [];
    setWarning(null);
  };

  return { warning, registerAction, clearWarning, resetDetector };
}

function AntiGuessWarning({ warning, onClose }) {
  if (!warning) return null;
  return (
    <div style={{
      margin: "14px auto",
      padding: "13px 16px",
      maxWidth: 820,
      borderRadius: 18,
      background: "#fff4d7",
      border: "1px solid rgba(190,126,0,.22)",
      color: "#6b4300",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12
    }}>
      <span><b>Respuesta demasiado rápida.</b> {warning}</span>
      <button onClick={onClose} style={{ border: 0, background: "transparent", cursor: "pointer", fontWeight: 800 }}>Cerrar</button>
    </div>
  );
}

function NotesGame({ total, level, register, disabled = false }) {
  const [current, setCurrent] = useState(1);
  const [question, setQuestion] = useState(() => makeNoteQuestion(level, register));
  const [result, setResult] = useState(null);
  const [correct, setCorrect] = useState(0);
  const [answerMode, setAnswerMode] = useState("piano");
  const { warning, registerAction, clearWarning, resetDetector } = useRandomClickDetector({ windowMs: 5000, maxActions: 3 });

  const choose = (key) => {
    if (result || disabled) return;
    const suspicious = registerAction("Has marcado varias opciones en pocos segundos. Esta pregunta no suma punto si se acierta por tanteo.");
    const ok = key.pc === question.target.pc;
    setResult({ pickedId: key.id, pickedPc: key.pc, ok, suspicious });
    if (ok && !suspicious) setCorrect(c => c + 1);
  };

  const next = () => {
    setCurrent(c => c >= total ? 1 : c + 1);
    setQuestion(makeNoteQuestion(level, register));
    setResult(null);
    resetDetector();
  };

  return (
    <main className="exercise-wrap">
      <ExerciseTop eyebrow="LECTURA MUSICAL" title="¿Qué nota es?" current={current} total={total} correct={correct} />
      <section className="exercise-card">
        <p className="instruction">Nivel {level} · registro {question.registerLabel} · clave de {question.clef === "treble" ? "sol" : "fa"}. El alumno puede responder con teclado, notación anglosajona o notación española.</p>
        <Staff pitch={question.target} clef={question.clef} />
        <AntiGuessWarning warning={warning} onClose={clearWarning} />

        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginBottom: 16 }}>
          {[
            { id: "piano", label: "Teclas del piano" },
            { id: "anglo", label: "Notación anglosajona" },
            { id: "es", label: "Notación española" },
          ].map(mode => (
            <button
              key={mode.id}
              onClick={() => !disabled && setAnswerMode(mode.id)}
              disabled={disabled}
              className={answerMode === mode.id ? "verify-button" : "nav-tab"}
              style={{ minWidth: 170 }}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div style={{ textAlign: "center", fontSize: 13, opacity: 0.8, marginBottom: 14 }}>
          Banco fijo de respuestas: de Do a Do, con sostenidos y bemoles incluidos.
        </div>

        {answerMode === "piano"
          ? <NotePianoInput onChoose={choose} result={result} targetPc={question.target.pc} disabled={disabled} />
          : <NoteNameInput mode={answerMode} onChoose={choose} result={result} targetPc={question.target.pc} disabled={disabled} />}

        <Feedback
          result={result}
          onNext={next}
          onRetry={() => setResult(null)}
          text={`¡Exacto! La nota es ${question.target.answerEs} · ${question.target.answerEn}.`}
        />
      </section>
    </main>
  );
}

function NoteNameInput({ mode, onChoose, result, targetPc, disabled = false }) {
  return (
    <div className="answer-grid notes-answers" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))" }}>
      {noteAnswerKeys.map((key) => {
        const isTarget = key.pc === targetPc;
        const isPicked = result?.pickedId === key.id;
        const className = result ? (isTarget ? "correct" : isPicked ? "wrong" : "") : "";
        return (
          <button key={key.id} onClick={() => onChoose(key)} disabled={disabled} className={className}>
            <b>{mode === "anglo" ? key.en : key.es}</b>
            <span>{mode === "anglo" ? "Nombre anglosajón" : "Nombre español"}</span>
            {result && isTarget && <Check size={17} />}
          </button>
        );
      })}
    </div>
  );
}

function NotePianoInput({ onChoose, result, targetPc, disabled = false }) {
  const whiteKeys = noteAnswerKeys.filter(key => key.kind === "white");
  const blackKeys = noteAnswerKeys.filter(key => key.kind === "black");
  const classFor = (key) => result ? (key.pc === targetPc ? "selected" : result.pickedId === key.id ? "wrong" : "") : "";

  return (
    <div className="piano-scroll">
      <div className="piano" style={{ minWidth: 640 }}>
        {whiteKeys.map(key => (
          <button
            key={key.id}
            className={`white-key ${classFor(key)}`}
            onClick={() => onChoose(key)}
            disabled={disabled}
            style={{ position: "relative" }}
          >
            <span>{key.es}</span>
            <small style={{ fontSize: 11, opacity: 0.7 }}>{key.en}</small>
            {result && key.pc === targetPc && <Check size={15} style={{ position: "absolute", bottom: 8, right: 8 }} />}
          </button>
        ))}
        {blackKeys.map(key => (
          <button
            key={key.id}
            aria-label={key.en}
            title={`${key.es} · ${key.en}`}
            className={`black-key ${classFor(key)}`}
            style={{ left: `calc(${((key.afterWhiteIndex + 1) / whiteKeys.length) * 100}% - 2.35%)` }}
            onClick={() => onChoose(key)}
            disabled={disabled}
          />
        ))}
      </div>
    </div>
  );
}

function Staff({ pitch, clef }) {
  const bottomLineStep = clef === "treble" ? 30 : 18;
  const y = 140 - (pitch.step - bottomLineStep) * 10;
  const ledgerYs = [];
  if (y <= 40) for (let ledger = 40; ledger >= y - 1; ledger -= 20) ledgerYs.push(ledger);
  if (y >= 160) for (let ledger = 160; ledger <= y + 1; ledger += 20) ledgerYs.push(ledger);
  const minY = Math.min(15, y - 70);
  const maxY = Math.max(185, y + 35);
  return (
    <div className="staff-wrap">
      <svg viewBox={`0 ${minY} 620 ${maxY - minY}`} role="img" aria-label={`${pitch.answerEs} en clave de ${clef === "treble" ? "sol" : "fa"}`}>
        {[60, 80, 100, 120, 140].map(lineY => <line key={lineY} x1="45" x2="575" y1={lineY} y2={lineY} />)}
        {ledgerYs.map(ledger => <line key={ledger} className="ledger-line" x1="292" x2="338" y1={ledger} y2={ledger} />)}
        <text x="62" y={clef === "treble" ? 137 : 126} className={`clef ${clef}`}>{clef === "treble" ? "𝄞" : "𝄢"}</text>
        {pitch.accidentalGlyph && <text x="279" y={y + 6} style={{ fontSize: 34, fontWeight: 700 }}>{pitch.accidentalGlyph}</text>}
        <g className="staff-note">
          <ellipse cx="315" cy={y} rx="12" ry="9" transform={`rotate(-15 315 ${y})`} />
          <line x1={y < 85 ? 305 : 325} x2={y < 85 ? 305 : 325} y1={y} y2={y + (y < 85 ? 55 : -55)} />
        </g>
      </svg>
    </div>
  );
}

function makeRhythmQuestion(level, length = 4) {
  const pool = [
    ...rhythmLevels.Inicial,
    ...(level !== "Inicial" ? rhythmLevels.Intermedio : []),
    ...(level === "Avanzado" ? rhythmLevels.Avanzado : []),
  ];
  const slotCount = Math.max(2, Math.min(8, Number(length) || 4));
  const distractorCount = level === "Inicial" ? 3 : 4;
  const target = shuffle(pool).slice(0, slotCount);
  const distractors = shuffle(pool.filter(item => !target.some(targetItem => targetItem.id === item.id))).slice(0, distractorCount);
  return { target, cards: shuffle([...target, ...distractors]) };
}

function RhythmGame({ total, level, length = 4, disabled = false }) {
  const [question, setQuestion] = useState(() => makeRhythmQuestion(level, length));
  const { target, cards } = question;
  const [placed, setPlaced] = useState([]);
  const [result, setResult] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [current, setCurrent] = useState(1);
  const timers = useRef([]);
  const { warning, registerAction, clearWarning, resetDetector } = useRandomClickDetector({ windowMs: 8000, maxActions: 3 });

  const play = () => {
    if (playing || disabled) return;
    setPlaying(true);
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    let time = ctx.currentTime + .1;
    const beatLength = level === "Avanzado" ? .42 : level === "Intermedio" ? .48 : .54;

    target.forEach(item => {
      item.hits.forEach((hit, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const hitTime = time + hit * beatLength;
        osc.frequency.value = index === 0 ? 620 : 520;
        gain.gain.setValueAtTime(index === 0 ? .2 : .13, hitTime);
        gain.gain.exponentialRampToValueAtTime(.001, hitTime + .07);
        osc.connect(gain).connect(ctx.destination);
        osc.start(hitTime);
        osc.stop(hitTime + .08);
      });
      time += item.beats * beatLength;
    });

    timers.current.push(setTimeout(() => setPlaying(false), (time - ctx.currentTime) * 1000));
  };

  const add = (card) => {
    if (placed.length < target.length && !result && !disabled) {
      const nextPlaced = [...placed, card];
      setPlaced(nextPlaced);
    }
  };

  const clearSlot = (index) => {
    if (result || disabled) return;
    setPlaced(prev => prev.filter((_, i) => i !== index));
  };

  const verify = () => {
    if (placed.length < target.length || disabled) return;
    const suspicious = registerAction("Has comprobado varias combinaciones muy rápido. Esta respuesta no suma punto si se acierta por tanteo.");
    const ok = placed.every((item, i) => item.id === target[i].id);
    setResult({ ok, suspicious });
    if (ok && !suspicious) setCorrect(c => c + 1);
  };

  const next = () => {
    setQuestion(makeRhythmQuestion(level, length));
    setPlaced([]);
    setResult(null);
    resetDetector();
    setCurrent(c => c >= total ? 1 : c + 1);
  };

  return (
    <main className="exercise-wrap">
      <ExerciseTop eyebrow="OÍDO Y RITMO" title="Ordena el ritmo" current={current} total={total} correct={correct} />
      <section className="exercise-card rhythm-card">
        <p className="instruction">Nivel {level} · longitud {target.length} tarjetas · ejercicio tipo trainer: escucha el patrón, pulsa las tarjetas que correspondan y ordénalas. He reducido los silencios para que el banco sea más limpio.</p>
        <AntiGuessWarning warning={warning} onClose={clearWarning} />
        <button className={`listen-button ${playing ? "playing" : ""}`} onClick={play} disabled={disabled}>
          <span>{playing ? <Pause size={26} fill="currentColor" /> : <Volume2 size={27} />}</span>
          <b>{playing ? "Escuchando…" : "Escuchar ritmo"}</b>
          <small>♩ = {level === "Avanzado" ? "96" : level === "Intermedio" ? "88" : "76"}</small>
        </button>

        <div className={`rhythm-slots slots-${target.length}`}>
          {target.map((_, i) => (
            <button key={i} onClick={() => clearSlot(i)} className={placed[i] ? "filled" : ""}>
              {placed[i] ? <><b>{placed[i].symbol}</b><small>{placed[i].label}</small></> : <span>{i + 1}</span>}
            </button>
          ))}
        </div>

        <div className="rhythm-bank">
          <span>RHYTHMS TO USE</span>
          <div>
            {cards.map((card, index) => {
              const alreadyConsumed = placed.findIndex((placedCard, placedIndex) => placedCard.id === card.id && placedIndex <= index) !== -1 && placed.filter(placedCard => placedCard.id === card.id).length >= cards.filter((c, cardIndex) => c.id === card.id && cardIndex <= index).length;
              return (
                <button key={`${card.id}-${index}`} onClick={() => add(card)} disabled={disabled || (alreadyConsumed && !result)}>
                  <b>{card.symbol}</b>
                  <small>{card.label}</small>
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          {!result && <button className="verify-button" disabled={disabled || placed.length < target.length} onClick={verify}><Check size={18} /> Comprobar respuesta</button>}
          {!result && <button className="nav-tab" disabled={disabled} onClick={() => setPlaced([])}>Borrar selección</button>}
        </div>

        <Feedback result={result} onNext={next} onRetry={() => { setPlaced([]); setResult(null); }} text="¡Ritmo perfecto! Has reconstruido el patrón correctamente." />
      </section>
    </main>
  );
}

const chordRoots = [
  { pc: 0, code: "C" },
  { pc: 1, code: "Db" },
  { pc: 2, code: "D" },
  { pc: 3, code: "Eb" },
  { pc: 4, code: "E" },
  { pc: 5, code: "F" },
  { pc: 6, code: "F#" },
  { pc: 7, code: "G" },
  { pc: 8, code: "Ab" },
  { pc: 9, code: "A" },
  { pc: 10, code: "Bb" },
  { pc: 11, code: "B" },
];

const chordTemplates = {
  Inicial: [
    { suffix: "", intervals: [0, 4, 7], description: "Triad" },
    { suffix: "m", intervals: [0, 3, 7], description: "Triad" },
    { suffix: "5", intervals: [0, 7], description: "Power chord" },
    { suffix: "sus2", intervals: [0, 2, 7], description: "Suspended" },
    { suffix: "sus4", intervals: [0, 5, 7], description: "Suspended" },
  ],
  Intermedio: [
    { suffix: "", intervals: [0, 4, 7], description: "Triad" },
    { suffix: "m", intervals: [0, 3, 7], description: "Triad" },
    { suffix: "dim", intervals: [0, 3, 6], description: "Triad" },
    { suffix: "aug", intervals: [0, 4, 8], description: "Triad" },
    { suffix: "6", intervals: [0, 4, 7, 9], description: "Tetrad" },
    { suffix: "m6", intervals: [0, 3, 7, 9], description: "Tetrad" },
    { suffix: "7", intervals: [0, 4, 7, 10], description: "Tetrad" },
    { suffix: "maj7", intervals: [0, 4, 7, 11], description: "Tetrad" },
    { suffix: "m7", intervals: [0, 3, 7, 10], description: "Tetrad" },
    { suffix: "add9", intervals: [0, 2, 4, 7], description: "Added tone" },
  ],
  Avanzado: [
    { suffix: "7", intervals: [0, 4, 7, 10], description: "Tetrad" },
    { suffix: "maj7", intervals: [0, 4, 7, 11], description: "Tetrad" },
    { suffix: "m7", intervals: [0, 3, 7, 10], description: "Tetrad" },
    { suffix: "m7b5", intervals: [0, 3, 6, 10], description: "Tetrad" },
    { suffix: "dim7", intervals: [0, 3, 6, 9], description: "Tetrad" },
    { suffix: "9", intervals: [0, 2, 4, 7, 10], description: "Extension" },
    { suffix: "maj9", intervals: [0, 2, 4, 7, 11], description: "Extension" },
    { suffix: "m9", intervals: [0, 2, 3, 7, 10], description: "Extension" },
    { suffix: "11", intervals: [0, 2, 4, 5, 7, 10], description: "Extension" },
    { suffix: "13", intervals: [0, 2, 4, 7, 9, 10], description: "Extension" },
    { suffix: "7b9", intervals: [0, 1, 4, 7, 10], description: "Altered dominant" },
    { suffix: "7#9", intervals: [0, 3, 4, 7, 10], description: "Altered dominant" },
    { suffix: "7#11", intervals: [0, 4, 6, 7, 10], description: "Altered dominant" },
    { suffix: "7b13", intervals: [0, 4, 7, 8, 10], description: "Altered dominant" },
    { suffix: "add11", intervals: [0, 4, 5, 7], description: "Added tone" },
  ],
};

function makeChordQuestion(level) {
  const roots = level === "Inicial" ? chordRoots.filter(root => [0, 2, 4, 5, 7, 9, 11].includes(root.pc)) : chordRoots;
  const template = randomFrom(chordTemplates[level] || chordTemplates.Inicial);
  const root = randomFrom(roots);
  const notes = template.intervals.map(interval => (root.pc + interval) % 12);

  return {
    code: `${root.code}${template.suffix}`,
    notes,
    labels: notes.map(note => combinedPcNamesEn[note]),
    description: template.description,
  };
}

function playPianoChord(midis) {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  const ctx = new AudioContextClass();
  const master = ctx.createGain();
  master.gain.setValueAtTime(.0001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(.22, ctx.currentTime + .04);
  master.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + 1.8);
  master.connect(ctx.destination);
  [...midis].sort((a, b) => a - b).forEach((midi, index) => {
    const frequency = 440 * Math.pow(2, (midi - 69) / 12);
    const osc = ctx.createOscillator();
    const voice = ctx.createGain();
    osc.type = index % 2 ? "sine" : "triangle";
    osc.frequency.value = frequency;
    voice.gain.value = index === 0 ? .42 : .3;
    osc.connect(voice).connect(master);
    osc.start(ctx.currentTime + index * .018);
    osc.stop(ctx.currentTime + 1.85);
  });
}

function ChordGame({ total, level, disabled = false }) {
  const [chord, setChord] = useState(() => makeChordQuestion(level));
  const [selected, setSelected] = useState([]);
  const [result, setResult] = useState(null);
  const [correct, setCorrect] = useState(0);
  const [current, setCurrent] = useState(1);
  const { warning, registerAction, clearWarning, resetDetector } = useRandomClickDetector({ windowMs: 8000, maxActions: 3 });

  const toggle = (midi) => {
    if (result || disabled) return;
    setSelected(s => s.includes(midi) ? s.filter(x => x !== midi) : s.length < chord.notes.length ? [...s, midi] : s);
  };

  const selectedPitchClasses = selected.map(n => n % 12);
  const verify = () => {
    if (disabled) return;
    const suspicious = registerAction("Has comprobado varios acordes muy rápido. Esta respuesta no suma punto si se acierta por tanteo.");
    const ok = selected.length === chord.notes.length && chord.notes.every(n => selectedPitchClasses.includes(n));
    setResult({ ok, suspicious });
    if (ok && !suspicious) {
      setCorrect(c => c + 1);
      playPianoChord(selected);
    }
  };

  const next = () => {
    setChord(makeChordQuestion(level));
    setSelected([]);
    setResult(null);
    resetDetector();
    setCurrent(c => c >= total ? 1 : c + 1);
  };

  const whiteKeys = [
    { midi: 48, label: "C3" }, { midi: 50, label: "D3" }, { midi: 52, label: "E3" }, { midi: 53, label: "F3" },
    { midi: 55, label: "G3" }, { midi: 57, label: "A3" }, { midi: 59, label: "B3" }, { midi: 60, label: "C4" },
    { midi: 62, label: "D4" }, { midi: 64, label: "E4" }, { midi: 65, label: "F4" }, { midi: 67, label: "G4" },
    { midi: 69, label: "A4" }, { midi: 71, label: "B4" }, { midi: 72, label: "C5" },
  ];
  const blackKeys = [
    { midi: 49, after: 0 }, { midi: 51, after: 1 }, { midi: 54, after: 3 }, { midi: 56, after: 4 }, { midi: 58, after: 5 },
    { midi: 61, after: 7 }, { midi: 63, after: 8 }, { midi: 66, after: 10 }, { midi: 68, after: 11 }, { midi: 70, after: 12 },
  ];

  const pitchName = (midi) => `${["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"][midi % 12]}${Math.floor(midi / 12) - 1}`;

  return (
    <main className="exercise-wrap">
      <ExerciseTop eyebrow="ARMONÍA" title="Construye el acorde" current={current} total={total} correct={correct} />
      <section className="exercise-card chord-card">
        <p className="instruction">Nivel {level} · el acorde se muestra solo en cifrado americano estándar.</p>
        <AntiGuessWarning warning={warning} onClose={clearWarning} />
        <div className="chord-prompt">
          <span>CHORD SYMBOL</span>
          <b>{chord.code}</b>
          <small>{chord.description} · any inversion</small>
        </div>
        <div className="selected-notes">
          <span>Selected notes</span>
          <b>{selected.length ? selected.map(pitchName).join(" · ") : "—"}</b>
        </div>
        <div className="piano-scroll">
          <div className="piano piano-wide">
            {whiteKeys.map(key => <button key={key.midi} className={`white-key ${selected.includes(key.midi) ? "selected" : ""}`} disabled={disabled} onClick={() => toggle(key.midi)}><span>{key.label}</span></button>)}
            {blackKeys.map(key => <button key={key.midi} aria-label={pitchName(key.midi)} style={{ left: `calc(${((key.after + 1) / whiteKeys.length) * 100}% - 2.35%)` }} className={`black-key ${selected.includes(key.midi) ? "selected" : ""}`} disabled={disabled} onClick={() => toggle(key.midi)} />)}
          </div>
        </div>
        {!result && <button className="verify-button" disabled={disabled || selected.length !== chord.notes.length} onClick={verify}><Check size={18} /> Comprobar acorde</button>}
        {result?.ok && <button className="listen-chord-button" disabled={disabled} onClick={() => playPianoChord(selected)}><Volume2 size={17} /> Volver a escuchar el acorde</button>}
        <Feedback result={result} onNext={next} onRetry={() => { setSelected([]); setResult(null); }} text={`¡Muy bien! ${chord.code} = ${chord.labels.join(", ")}.`} />
      </section>
    </main>
  );
}

function Feedback({result,onNext,onRetry,text}) {
  if(!result) return null;
  const isOk = result.ok && !result.suspicious;
  return <div className={`feedback ${isOk?"ok":"no"}`}>
    <span>{isOk?<Check size={23}/>:<RotateCcw size={22}/>}</span>
    <div>
      <b>{isOk?"¡Genial!":result.suspicious?"Detectado tanteo rápido":"Casi lo tienes"}</b>
      <p>{isOk?text:result.suspicious?"Has respondido varias veces en muy poco tiempo. Repite esta pregunta con calma para que cuente.":"Revísalo una vez más y vuelve a intentarlo."}</p>
    </div>
    <button onClick={isOk?onNext:onRetry}>{isOk?"Siguiente":"Reintentar"} <ArrowRight size={17}/></button>
  </div>
}

function TeacherPanel({config,setConfig,student,setStudent,ready,setReady,copied,setCopied,onClose}) {
  const [generatedSession, setGeneratedSession] = useState(null);
  const toggle = key => setConfig(c=>({...c,[key]:!c[key]}));
  const copy = () => {
    if (!generatedSession?.url) return;
    navigator.clipboard?.writeText(generatedSession.url);
    setCopied(true); setTimeout(()=>setCopied(false),1800);
  };
  const create = () => {
    setGeneratedSession(createSessionLink({ student, config }));
    setReady(true);
  };

  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}>
    <aside className="teacher-panel">
      <div className="panel-head">
        <div><span className="panel-icon"><SlidersHorizontal size={21}/></span><div><span>ZONA DOCENTE</span><h2>Crear una sesión</h2></div></div>
        <button onClick={onClose}><X size={21}/></button>
      </div>
      {!ready ? <>
        <div className="panel-scroll">
          <label className="field-label">ALUMNO O ALUMNA</label>
          <div className="student-input"><UserRound size={18}/><input value={student} onChange={e=>setStudent(e.target.value)} /><span>Individual</span></div>
          <div className="panel-section-title"><span>1</span><div><b>Elige los retos</b><small>Puedes combinar uno o varios ejercicios</small></div></div>
          {["notes","rhythm","chords"].map(key=>{
            const meta=gameMeta[key], Icon=meta.icon;
            return <div className={`config-game ${config[key]?"selected":""}`} key={key}>
              <button className="game-toggle" onClick={()=>toggle(key)}><span>{config[key]?<Check size={14}/>:null}</span></button>
              <div className={`config-icon ${meta.color}`}><Icon size={21}/></div>
              <div className="config-name"><b>{meta.title}</b><small>{key==="notes"?"Pentagrama con cromatismo; respuestas en piano o nombres":key==="rhythm"?"Células rítmicas tipo trainer, con pocos silencios":"Cifrado americano: triadas, séptimas y extensiones"}</small></div>
              <div style={{ display: "grid", gap: 8, minWidth: 190 }}>
                <select value={config[key==="notes"?"noteLevel":key==="rhythm"?"rhythmLevel":"chordLevel"]} onChange={e=>setConfig(c=>({...c,[key==="notes"?"noteLevel":key==="rhythm"?"rhythmLevel":"chordLevel"]:e.target.value}))}>
                  <option>Inicial</option><option>Intermedio</option><option>Avanzado</option>
                </select>
                {key === "notes" && (
                  <select value={config.noteRegister} onChange={e=>setConfig(c=>({...c,noteRegister:e.target.value}))}>
                    <option value="C4-C5">Registro Do4–Do5</option>
                    <option value="G3-G5">Registro Sol3–Sol5</option>
                    <option value="C3-C5">Registro Do3–Do5</option>
                    <option value="C2-C6">Registro Do2–Do6</option>
                    <option value="A0-C8">Piano completo A0–C8</option>
                  </select>
                )}
                {key === "rhythm" && (
                  <select value={config.rhythmLength} onChange={e=>setConfig(c=>({...c,rhythmLength:Number(e.target.value)}))}>
                    <option value={3}>3 tarjetas</option>
                    <option value={4}>4 tarjetas</option>
                    <option value={5}>5 tarjetas</option>
                    <option value={6}>6 tarjetas</option>
                    <option value={8}>8 tarjetas</option>
                  </select>
                )}
              </div>
            </div>
          })}
          <div className="panel-section-title"><span>2</span><div><b>Ajusta la sesión</b><small>Define cuánto durará la práctica</small></div></div>
          <div className="range-card">
            <div><span><Gauge size={18}/> Preguntas por reto</span><b>{config.questions}</b></div>
            <input type="range" min="5" max="20" step="5" value={config.questions} onChange={e=>setConfig(c=>({...c,questions:+e.target.value}))}/>
            <div className="range-labels"><span>5</span><span>10</span><span>15</span><span>20</span></div>
          </div>
          <div className="range-card">
            <div><span><Clock3 size={18}/> Cronómetro de la sesión</span><b>{config.sessionMinutes} min</b></div>
            <input type="range" min="3" max="30" step="1" value={config.sessionMinutes} onChange={e=>setConfig(c=>({...c,sessionMinutes:+e.target.value}))}/>
            <div className="range-labels"><span>3</span><span>10</span><span>20</span><span>30</span></div>
          </div>
          <div className="privacy-note"><LockKeyhole size={17}/><p><b>Enlace privado</b><br/>Solo quien reciba el enlace podrá acceder a esta sesión.</p></div>
        </div>
        <div className="panel-footer"><button className="cancel" onClick={onClose}>Cancelar</button><button className="create" onClick={create}>Crear sesión <ArrowRight size={18}/></button></div>
      </> : <div className="ready-state">
        <div className="success-orbit"><Check size={30}/></div>
        <span className="overline">SESIÓN CREADA</span>
        <h2>¡Todo listo para {student}!</h2>
        <p>Comparte este enlace. La sesión se abrirá con los retos, niveles y cronómetro que acabas de configurar.</p>
        <div className="share-link"><Link2 size={18}/><span>{generatedSession?.shortLabel || "Enlace no generado"}</span><button onClick={copy}>{copied?<Check size={17}/>:<Copy size={17}/>} {copied?"Copiado":"Copiar"}</button></div>
        <div className="session-summary">
          <b>Resumen de la sesión</b>
          <span>Token: {generatedSession?.token}</span>
          <span>{Object.keys(gameMeta).filter(k=>config[k]).length} retos</span>
          <span>{config.questions} preguntas por reto</span>
          <span>{config.sessionMinutes} minutos de cronómetro</span>
          <span>Registro notas: {noteRegisterRanges[config.noteRegister]?.label || "Do4–Do5"}</span>
          <span>Ritmo: {config.rhythmLength} tarjetas</span>
          <span>Progreso visible para docente</span>
        </div>
        <button className="done-button" onClick={onClose}>Hecho</button>
      </div>}
    </aside>
  </div>
}

createRoot(document.getElementById("root")).render(<App />);
