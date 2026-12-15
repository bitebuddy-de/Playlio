import { useEffect, useMemo, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, BadgeCheck, Bell, Bike, Bookmark,
  Box, Check, ChevronDown, CircleHelp, Clock3, Coins, Compass, Crown, Gamepad2,
  Heart, Keyboard, LockKeyhole, Mail, Maximize2, Menu, Minimize2, MonitorPlay, Search, Settings2,
  ShieldCheck, Sparkles, Star, Trophy, UserRound, X,
} from 'lucide-react';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

const games = [
  { id: 'bid-boss', title: 'Bid Boss', eyebrow: 'PLAYLIO', category: 'Simulation', tags: ['Auktion', 'Sammeln'], image: 'https://imgs.crazygames.com/bid-boss_16x9/20261202030545/bid-boss_16x9-cover.png?metadata=none&quality=100&width=1200&height=630&fit=crop', state: 'playable', url: '/bidboss.html?lang=de', embed: true, description: 'Durchsuche Lager, überbiete die Konkurrenz und mach den Fund deines Lebens.' },
  { id: 'polytrack', title: 'PolyTrack', eyebrow: 'RENNEN', category: 'Rennen', tags: ['Low Poly', 'Zeitrennen'], image: '/covers/polytrack.svg', state: 'restricted', url: 'https://kodub.itch.io/polytrack', embed: false, description: 'Low-Poly-Rennen mit Loopings und Strecken-Editor.' },
  { id: 'bonvo-ride', title: 'Bonvo Ride', eyebrow: 'BONVO', category: 'Rennen', tags: ['Ski', 'Snowboard'], image: '/covers/bonvo-ride.svg', state: 'external', url: 'https://bonvo.ski/de/ride', embed: true, description: 'Fahre Ski oder Snowboard auf echten Bergen.' },
  { id: 'bubble-shooter', title: 'Bubble Shooter', eyebrow: 'ARCADE', category: 'Puzzle', tags: ['Zielen', 'Kombos'], image: '/covers/bubble-shooter.svg', state: 'playable', url: '/games/bubble-shooter/index.html?lang=de', embed: true, description: 'Ziele, kombiniere Farben und räume das Feld ab.' },
  { id: 'mini-golf', title: 'Mini Golf', eyebrow: 'SPORT', category: 'Rennen', tags: ['Geschick', 'Par'], image: '/covers/mini-golf.svg', state: 'playable', url: '/games/mini-golf/index.html?lang=de', embed: true, description: 'Spiele neun Bahnen und bring den Ball mit möglichst wenigen Schlägen ein.' },
  { id: 'snake', title: 'Snake', eyebrow: 'KLASSIKER', category: 'Arcade', tags: ['Reflex', 'Highscore'], image: '/covers/snake.svg', state: 'playable', url: '/games/snake/index.html?lang=de', embed: true, description: 'Sammle Punkte, wachse und pass auf deinen Schwanz auf.' },
];

const photo = (id) => id.startsWith('http') || id.startsWith('/') ? id : `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1100&q=82`;
const readLocal = () => {
  try { return JSON.parse(localStorage.getItem('playlio-save') || '{}'); } catch { return {}; }
};
const readBidBossSave = () => {
  try { return JSON.parse(localStorage.getItem('playlio-bid-boss-save') || 'null'); } catch { return null; }
};

function App() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Alle');
  const [favorites, setFavorites] = useState(readLocal().favorites || []);
  const [recent, setRecent] = useState(readLocal().recent || []);
  const [profile, setProfile] = useState(readLocal().profile || null);
  const [session, setSession] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const [selectedGame, setSelectedGame] = useState(null);
  const [toast, setToast] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [bidBossSave, setBidBossSave] = useState(readBidBossSave);
  const [cloudLoadedFor, setCloudLoadedFor] = useState(null);
  const iframeRef = useRef(null);
  useEffect(() => {
    localStorage.setItem('playlio-save', JSON.stringify({ favorites, recent, profile }));
  }, [favorites, recent, profile]);

  useEffect(() => {
    const previousData = window.JOXZY_GAME_DATA;
    const previousSave = window.JOXZY_SAVE;
    window.JOXZY_GAME_DATA = bidBossSave;
    window.JOXZY_SAVE = (data) => {
      try {
        window.JOXZY_GAME_DATA = data;
        localStorage.setItem('playlio-bid-boss-save', JSON.stringify(data));
        setBidBossSave(data);
      } catch { /* Local saves may be unavailable in private browsing. */ }
    };
    return () => {
      if (previousData === undefined) delete window.JOXZY_GAME_DATA;
      else window.JOXZY_GAME_DATA = previousData;
      if (previousSave === undefined) delete window.JOXZY_SAVE;
      else window.JOXZY_SAVE = previousSave;
    };
  }, []);

  useEffect(() => {
    window.JOXZY_GAME_DATA = bidBossSave;
  }, [bidBossSave]);

  useEffect(() => {
    const syncFullscreen = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  const toggleGameFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (iframeRef.current?.requestFullscreen) await iframeRef.current.requestFullscreen();
      else iframeRef.current?.webkitRequestFullscreen?.();
    } catch { setToast('Vollbild konnte in diesem Browser nicht geöffnet werden.'); }
  };

  const closeGame = async () => {
    try { if (document.fullscreenElement) await document.exitFullscreen(); } catch { /* Closing should still work if fullscreen exit is blocked. */ }
    setGameOpen(false);
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') { closeGame(); setAuthOpen(false); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) {
        setProfile({ name: nextSession.user.user_metadata?.full_name || nextSession.user.email?.split('@')[0] || 'Spieler', email: nextSession.user.email });
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session?.user || !supabase) return undefined;
    let active = true;
    setCloudLoadedFor(null);
    supabase.from('game_saves').select('payload').eq('user_id', session.user.id).maybeSingle().then(({ data }) => {
      if (!active) return;
      if (data?.payload) {
        const payload = data.payload;
        if (Array.isArray(payload.favorites)) setFavorites(payload.favorites);
        if (Array.isArray(payload.recent)) setRecent(payload.recent);
        if (payload.bidBoss && typeof payload.bidBoss === 'object') {
          setBidBossSave(payload.bidBoss);
          window.JOXZY_GAME_DATA = payload.bidBoss;
          localStorage.setItem('playlio-bid-boss-save', JSON.stringify(payload.bidBoss));
        }
      }
      setCloudLoadedFor(session.user.id);
    });
    return () => { active = false; };
  }, [session?.user?.id]);

  useEffect(() => {
    if (!session?.user || !supabase || cloudLoadedFor !== session.user.id) return undefined;
    const timer = setTimeout(async () => {
      const { error } = await supabase.from('game_saves').upsert({
        user_id: session.user.id,
        payload: { favorites, recent, bidBoss: bidBossSave },
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' });
      if (error) console.warn('Cloud-Speichern fehlgeschlagen:', error.message);
    }, 650);
    return () => clearTimeout(timer);
  }, [session?.user?.id, cloudLoadedFor, favorites, recent, bidBossSave]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3400);
    return () => clearTimeout(timer);
  }, [toast]);

  const categories = ['Alle', 'Rennen', 'Simulation', 'Puzzle', 'Arcade'];
  const filteredGames = useMemo(() => games.filter((game) => {
    const matchesCategory = category === 'Alle' || game.category === category;
    const value = `${game.title} ${game.category} ${game.tags.join(' ')}`.toLowerCase();
    return matchesCategory && value.includes(query.toLowerCase());
  }), [category, query]);
  const openGame = (game) => {
    setSelectedGame(game);
    setGameOpen(true);
    setRecent((items) => [game.id, ...items.filter((id) => id !== game.id)].slice(0, 6));
  };

  const toggleFavorite = (id) => setFavorites((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]);

  const showFeatureList = (name) => {
    if (name === 'Spiele') { document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' }); setMenuOpen(false); return; }
    if (name === 'Top') { setCategory('Alle'); setQuery(''); document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' }); setMenuOpen(false); return; }
    if (name === 'Zuletzt gespielt') {
      if (!recent.length) setToast('Deine zuletzt gespielten Games erscheinen hier.');
      else { setQuery(''); setCategory('Alle'); document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' }); }
      setMenuOpen(false); return;
    }
    setToast(name === 'Favoriten' ? (favorites.length ? 'Deine Favoriten sind mit dem Herz markiert.' : 'Tippe auf ein Herz, um ein Game zu merken.') : 'Die Ranglisten werden mit den ersten Online-Spielen freigeschaltet.');
    setMenuOpen(false);
  };

  const signInProvider = async (provider) => {
    setAuthMessage('');
    if (!ageConfirmed) { setAuthMessage('Bitte bestätige zuerst, dass du mindestens 13 Jahre alt bist.'); return; }
    if (!supabase) { setAuthMessage('Demo-Modus: Für echte Google- und Apple-Anmeldung zuerst Supabase verbinden.'); return; }
    setAuthBusy(true);
    const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.origin } });
    setAuthBusy(false);
    if (error) setAuthMessage(error.message);
  };

  const sendMagicLink = async (event) => {
    event.preventDefault();
    setAuthMessage('');
    if (!ageConfirmed) { setAuthMessage('Bitte bestätige zuerst, dass du mindestens 13 Jahre alt bist.'); return; }
    if (!email.trim()) { setAuthMessage('Gib deine E-Mail-Adresse ein.'); return; }
    if (!supabase) {
      const localProfile = { name: email.split('@')[0], email, ageConfirmedAt: new Date().toISOString() };
      setProfile(localProfile);
      setAuthMessage('Demo-Konto auf diesem Gerät angelegt. E-Mail-Link-Anmeldung braucht eine verbundene Datenbank.');
      return;
    }
    setAuthBusy(true);
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: window.location.origin } });
    setAuthBusy(false);
    setAuthMessage(error ? error.message : 'Ein Anmeldelink ist unterwegs. Schau in dein Postfach.');
  };

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut();
    setSession(null); setProfile(null); setAuthOpen(false); setToast('Du wurdest abgemeldet.');
  };

  const renderedGames = filteredGames;

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Playlio Startseite"><span className="brand-mark"><Gamepad2 size={21} strokeWidth={2.6} /></span><span>playlio<span className="brand-period">.</span></span></a>
        <nav className={`main-nav ${menuOpen ? 'main-nav-open' : ''}`} aria-label="Hauptnavigation">
          <button className="nav-link active" onClick={() => showFeatureList('Top')}><Sparkles size={16} /> Entdecken</button>
          <button className="nav-link" onClick={() => showFeatureList('Spiele')}><Gamepad2 size={16} /> Spiele</button>
          <button className="nav-link" onClick={() => showFeatureList('Rangliste')}><Trophy size={16} /> Rangliste <span className="nav-soon">bald</span></button>
        </nav>
        <div className="top-actions">
          <label className="search-box"><Search size={17} /><input value={query} onChange={(e) => { setQuery(e.target.value); document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' }); }} placeholder="Spiel suchen …" aria-label="Spiele suchen" /><kbd>⌘ K</kbd></label>
          <button className="profile-button" onClick={() => setAuthOpen(true)} aria-label={profile ? 'Profil öffnen' : 'Anmelden'}>
            {profile ? <span className="avatar">{profile.name.slice(0, 1).toUpperCase()}</span> : <UserRound size={18} />}
            <span className="profile-label">{profile ? profile.name : 'Anmelden'}</span>
          </button>
          <button className="menu-button" aria-label="Menü öffnen" onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </header>

      <div className="page-layout" id="top">
        <aside className="sidebar">
          <div className="side-label">DEIN PLAYLIO</div>
          <button className="side-link side-active" onClick={() => showFeatureList('Top')}><Compass size={18} /> Entdecken</button>
          <button className="side-link" onClick={() => showFeatureList('Zuletzt gespielt')}><Clock3 size={18} /> Zuletzt gespielt</button>
          <button className="side-link" onClick={() => showFeatureList('Favoriten')}><Heart size={18} /> Favoriten <span className="side-count">{favorites.length || ''}</span></button>
          <div className="side-divider" />
          <div className="side-label">KATEGORIEN</div>
          {categories.slice(1).map((item) => <button key={item} className={`side-link ${category === item ? 'side-selected' : ''}`} onClick={() => { setCategory(category === item ? 'Alle' : item); document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' }); }}><span className={`category-dot dot-${item.toLowerCase()}`} />{item}</button>)}
          <div className="sidebar-bottom">
            <div className="sidebar-card"><div className="sidebar-card-icon"><ShieldCheck size={17} /></div><strong>Dein Spielstand.</strong><span>Überall dabei.</span><button onClick={() => setAuthOpen(true)}>Konto erstellen <ArrowRight size={14} /></button></div>
            <button className="side-link help-link" onClick={() => setToast('Das Support-Postfach wird vor dem öffentlichen Start eingerichtet.')}><CircleHelp size={18} /> Hilfe & Feedback</button>
          </div>
        </aside>

        <main className="main-content">
          <div className="welcome-row"><span className="status-pill"><span className="status-dot" /> DEINE SPIELE-LOUNGE</span><button className="daily-button" onClick={() => openGame(games.find((game) => game.id === 'bonvo-ride'))}><span className="daily-icon"><Clock3 size={15} /></span> Bonvo Ride <ArrowRight size={15} /></button></div>
          <section className="hero-section" aria-labelledby="hero-title">
            <div className="hero-copy">
              <span className="eyebrow"><span className="eyebrow-line" /> DIE ARCADE FÜR DEINE PAUSE</span>
              <h1 id="hero-title">Ein Klick.<br /><span>Und du bist drin.</span></h1>
              <p>Sechs Spiele im Browser.<br />Direkt auswählen und losspielen.</p>
              <div className="hero-actions"><button className="primary-button" onClick={() => openGame(games[0])}><span className="play-triangle" /> Bid Boss spielen</button><button className="text-button" onClick={() => document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' })}>Spiele ansehen <ArrowRight size={16} /></button></div>
              <div className="hero-proof"><span><b>6 Spiele</b><br />Deine Auswahl auf Playlio</span></div>
            </div>
            <button className="hero-feature" onClick={() => openGame(games[0])} aria-label="Bid Boss starten">
              <div className="feature-image" style={{ backgroundImage: `linear-gradient(90deg, rgba(10,12,16,.20) 0%, rgba(10,12,16,.05) 60%), url(${photo(games[0].image)})` }} />
              <div className="feature-glow" />
              <div className="feature-top"><span className="feature-tag"><Sparkles size={13} /> CRAZYGAMES</span><span className="feature-rating"><MonitorPlay size={14} /> AUSGEWÄHLT</span></div>
              <div className="feature-bottom"><div><span className="feature-kicker">Prüfen. Bieten. Gewinnen.</span><h2>Bid Boss</h2><span className="feature-detail">Auktions-Simulation · direkt loslegen</span></div><span className="feature-play"><ArrowRight size={22} /></span></div>
              <span className="feature-index">01 <i>/ 06</i></span>
            </button>
          </section>

          <section className="quick-stats" aria-label="Playlio Vorteile">
            <div className="stat-item"><span className="stat-icon stat-violet"><ZapIcon /></span><div><strong>6 ausgewählte Spiele</strong><span>Bid Boss · Bonvo und mehr</span></div></div>
            <div className="stat-item"><span className="stat-icon stat-orange"><MonitorPlay size={18} /></span><div><strong>Direkt im Browser</strong><span>Kein Download nötig</span></div></div>
            <div className="stat-item"><span className="stat-icon stat-green"><ShieldCheck size={18} /></span><div><strong>Direkt im Fenster</strong><span>Spielen und auf Playlio bleiben</span></div></div>
            <div className="stat-item online-stat"><span className="online-dot" /><div><strong>Playlio bleibt offen</strong><span>Spiel-Fenster auf der Seite</span></div><ArrowUpRight size={17} className="stat-arrow" /></div>
          </section>

          <section className="section-block trending-section">
            <div className="section-heading"><div><span className="section-kicker">DEINE AUSWAHL</span><h2>Die Spiele <span className="heading-spark">↗</span></h2></div><button className="section-link" onClick={() => { setCategory('Alle'); document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' }); }}>Alle Spiele ansehen <ArrowRight size={15} /></button></div>
            <div className="trending-row">
              {games.map((game, index) => <GameCard key={game.id} game={game} index={index} favorite={favorites.includes(game.id)} onPlay={() => openGame(game)} onFavorite={() => toggleFavorite(game.id)} compact />)}
            </div>
          </section>

          <section className="section-block library-section" id="library">
            <div className="section-heading library-heading"><div><span className="section-kicker">FINDE DEIN SPIEL</span><h2>Deine Spiele <span className="count-badge">{renderedGames.length}</span></h2><p>Ein Klick öffnet das Spiel-Fenster hier auf Playlio.</p></div><button className="sort-button" onClick={() => setToast('Die Spiele sind nach deiner Auswahl sortiert.')}><Settings2 size={16} /> Deine Auswahl <ChevronDown size={14} /></button></div>
            <div className="filter-row" role="group" aria-label="Spiele nach Kategorie filtern">{categories.map((item) => <button key={item} className={`filter-chip ${category === item ? 'filter-active' : ''}`} onClick={() => setCategory(item)}>{item === 'Alle' && <Sparkles size={14} />}{item}{item === 'Rennen' && <span>{games.filter((game) => game.category === 'Rennen').length}</span>}</button>)}</div>
            {query && <div className="results-line">{renderedGames.length} Treffer für <b>„{query}“</b><button onClick={() => setQuery('')}><X size={14} /> Löschen</button></div>}
            <div className="game-grid">
              {renderedGames.map((game, index) => <GameCard key={game.id} game={game} index={index} favorite={favorites.includes(game.id)} onPlay={() => openGame(game)} onFavorite={() => toggleFavorite(game.id)} />)}
            </div>
            {!renderedGames.length && <div className="empty-results"><Search size={22} /><strong>Kein Spiel gefunden</strong><span>Versuch einen anderen Suchbegriff oder setz die Filter zurück.</span><button onClick={() => { setQuery(''); setCategory('Alle'); }}>Filter zurücksetzen</button></div>}
          </section>

          <section className="more-games section-block" aria-label="Weitere Spiele">
            <div className="more-games-mark"><Sparkles size={20} /></div>
            <div><span className="section-kicker">DAS WAR ERST DER ANFANG</span><h2>Mehr Games kommen bald.</h2><p>Wir ergänzen die Sammlung Schritt für Schritt. Gute Spiele, direkt hier im Fenster.</p></div>
            <button className="text-button" onClick={() => setToast('Neue Spiele sind schon in Arbeit. Schau bald wieder vorbei!')}>Auf dem Laufenden bleiben <ArrowRight size={15} /></button>
          </section>

          <footer className="footer"><a className="brand footer-brand" href="#top"><span className="brand-mark"><Gamepad2 size={18} strokeWidth={2.6} /></span><span>playlio<span className="brand-period">.</span></span></a><span>Kurze Pause. Gute Runde.</span><div><button onClick={() => setToast('Datenschutzinfos werden vor dem öffentlichen Start ergänzt.')}>Datenschutz</button><button onClick={() => setToast('Das Support-Postfach wird vor dem öffentlichen Start eingerichtet.')}>Kontakt</button><span>© 2026 Playlio</span></div></footer>
        </main>
      </div>

      {gameOpen && selectedGame && <div className="modal-backdrop game-backdrop" role="presentation" onClick={(event) => event.target === event.currentTarget && closeGame()}><section className="game-modal embedded-game-modal" role="dialog" aria-modal="true" aria-labelledby="game-title">
        <div className="game-modal-top"><div><span className="modal-eyebrow">{selectedGame.eyebrow} <span /> {selectedGame.category}</span><h2 id="game-title">{selectedGame.title}</h2></div><div className="game-modal-actions">{selectedGame.embed && <button className="icon-button" aria-label={isFullscreen ? 'Vollbild beenden' : 'Spiel im Vollbild öffnen'} title={isFullscreen ? 'Vollbild beenden' : 'Vollbild'} onClick={toggleGameFullscreen}>{isFullscreen ? <Minimize2 size={19} /> : <Maximize2 size={19} />}</button>}<button className="icon-button" aria-label="Spiel schließen" onClick={closeGame}><X size={21} /></button></div></div>
        {selectedGame.embed ? <><div className="embedded-game-frame"><iframe ref={iframeRef} key={selectedGame.id} src={selectedGame.url} title={`${selectedGame.title} spielen`} allow="autoplay; fullscreen; gamepad; accelerometer; gyroscope; pointer-lock" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div>{selectedGame.id === 'bonvo-ride' && <div className="provider-fallback"><span>Falls Bonvo das Spielfenster blockiert, kannst du direkt beim Anbieter spielen.</span><a href={selectedGame.url} target="_blank" rel="noreferrer">Bonvo Ride öffnen <ArrowUpRight size={14} /></a></div>}</> : <div className="embed-unavailable"><img className="embed-game-cover" src={photo(selectedGame.image)} alt={`${selectedGame.title} Titelbild`} /><h3>PolyTrack wartet noch auf Freigabe</h3><p>Kodubs offizielle Browser-Version ist verfügbar, darf laut veröffentlichten Bedingungen aber nicht per iframe in Playlio eingebettet werden. Der Start öffnet im selben Tab; mit „Zurück“ kommst du wieder zu Playlio.</p><a className="primary-button" href={selectedGame.url}>Offizielle PolyTrack-Version öffnen <ArrowUpRight size={16} /></a></div>}
        <div className="game-modal-foot"><span><ShieldCheck size={14} />{selectedGame.embed ? ' Spiel im Fenster; Anbieter können Einbettungen blockieren' : ' Freigabe erforderlich'}</span><button onClick={closeGame}>Zurück zu Playlio <ArrowRight size={13} /></button></div>
      </section></div>}

      {authOpen && <div className="modal-backdrop auth-backdrop" role="presentation" onClick={(event) => event.target === event.currentTarget && setAuthOpen(false)}><section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title"><button className="icon-button auth-close" aria-label="Schließen" onClick={() => setAuthOpen(false)}><X size={19} /></button><div className="auth-mark"><Gamepad2 size={23} /></div><span className="auth-kicker">DEIN SPIEL. DEIN FORTSCHRITT.</span><h2 id="auth-title">Eine Runde noch.<br /><span>Dann speichern.</span></h2><p>Spiel erst mal los. Mit einem Konto reist dein Fortschritt mit.</p>
        {profile && <div className="signed-in"><span className="avatar">{profile.name.slice(0, 1).toUpperCase()}</span><div><strong>Angemeldet als {profile.name}</strong><small>{session ? 'Cloud-Speicher aktiv' : 'Demo-Konto auf diesem Gerät'}</small></div><button onClick={signOut}>Abmelden</button></div>}
        <div className="provider-buttons"><button onClick={() => signInProvider('google')} disabled={authBusy}><GoogleGlyph /> Weiter mit Google</button><button onClick={() => signInProvider('apple')} disabled={authBusy}><AppleGlyph /> Weiter mit Apple</button></div>
        <div className="auth-or"><span /> oder mit E-Mail <span /></div>
        <form className="email-form" onSubmit={sendMagicLink}><label htmlFor="auth-email">E-Mail-Adresse</label><div className="email-input"><Mail size={17} /><input id="auth-email" type="email" placeholder="du@beispiel.de" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" /><button type="submit" disabled={authBusy}><ArrowRight size={18} /></button></div><label className="age-check"><input type="checkbox" checked={ageConfirmed} onChange={(event) => setAgeConfirmed(event.target.checked)} /><span>Ich bin mindestens 13 Jahre alt.</span></label><small className="age-note">Für die Anmeldung brauchen wir deine Bestätigung. Spielen geht auch ohne Konto.</small>{authMessage && <div className="auth-message" role="status">{authMessage}</div>}</form>
        <div className="auth-footer"><ShieldCheck size={15} /> Kein Passwort nötig. E-Mail-Link genügt.</div>
      </section></div>}

      {toast && <div className="toast" role="status"><span className="toast-icon"><Check size={15} /></span>{toast}<button aria-label="Hinweis schließen" onClick={() => setToast('')}><X size={15} /></button></div>}
    </div>
  );
}

function GameCard({ game, index, favorite, onPlay, onFavorite, compact = false }) {
  const external = game.state === 'external';
  return <article className={`game-card ${compact ? 'compact-card' : ''} ${game.state === 'soon' ? 'soon-card' : ''}`} style={{ '--card-delay': `${Math.min(index, 9) * 35}ms` }}>
    <button className="card-art" style={{ backgroundImage: `linear-gradient(180deg, rgba(8,10,14,.05) 20%, rgba(8,10,14,.82) 100%), url(${photo(game.image)})` }} onClick={onPlay} aria-label={`${game.title} ${game.state === 'playable' || game.embed ? 'starten' : external ? 'beim Anbieter öffnen' : 'Details ansehen'}`}>
      <span className={`card-status ${game.state === 'playable' ? 'status-live' : game.state === 'restricted' ? 'status-soon' : 'status-partner'}`}>{game.state === 'playable' ? <><span /> SPIELBAR</> : game.state === 'restricted' ? 'FREIGABE NÖTIG' : external ? (game.embed ? 'IM FENSTER' : game.eyebrow) : 'BALD'}</span>
      {game.badge && <span className="card-badge">{game.badge}</span>}
      {game.state === 'playable' && <span className="card-play"><span className="play-triangle" /></span>}
      {game.state === 'soon' && <span className="coming-label"><Clock3 size={13} /> IN ARBEIT</span>}
      <span className="art-bottom"><strong>{game.title}</strong><small>{game.category} <i>·</i> {game.tags[0]}</small></span>
    </button>
    <div className="card-meta"><span className="card-rating"><MonitorPlay size={14} /> {game.embed ? 'Im Fenster' : 'Offizielle Seite'}</span><button className={`favorite-button ${favorite ? 'is-favorite' : ''}`} onClick={onFavorite} aria-label={favorite ? `${game.title} aus Favoriten entfernen` : `${game.title} merken`}><Heart size={16} fill={favorite ? 'currentColor' : 'none'} /></button><button className="card-launch" onClick={onPlay}>Spielen <ArrowRight size={14} /></button></div>
  </article>;
}

function ZapIcon() { return <Sparkles size={18} />; }
function GoogleGlyph() { return <span className="google-glyph" aria-hidden="true">G</span>; }
function AppleGlyph() { return <span className="apple-glyph" aria-hidden="true">●</span>; }

export default App;
