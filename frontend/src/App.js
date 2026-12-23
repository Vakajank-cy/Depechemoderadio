import React, { useState, useEffect, useRef } from 'react';
import './App.css';

// Live 24/7 Depeche Mode station published by 80s80s (80s80s.de) for use in players.
const STREAMS = [
  'https://streams.80s80s.de/dm/mp3-192/streams.80s80s.de/',
  'https://streams.80s80s.de/dm/aac-64/streams.80s80s.de/',
];

const ALBUMS = [
  { name: 'Speak & Spell', year: 1981, songs: ['Just Can\'t Get Enough'] },
  { name: 'Construction Time Again', year: 1983, songs: ['Everything Counts'] },
  { name: 'Some Great Reward', year: 1984, songs: ['People Are People', 'Master and Servant'] },
  { name: 'Music for the Masses', year: 1987, songs: ['Strangelove', 'Never Let Me Down Again', 'Behind the Wheel'] },
  { name: 'Violator', year: 1990, songs: ['Personal Jesus', 'Enjoy the Silence', 'Policy of Truth', 'Blue Dress', 'Clean'] },
  { name: 'Songs of Faith and Devotion', year: 1993, songs: ['I Feel You', 'Walking in My Shoes', 'Condemnation', 'In Your Room'] },
  { name: 'Ultra', year: 1997, songs: ['Barrel of a Gun', 'It\'s No Good', 'Home', 'Useless'] },
  { name: 'Exciter', year: 2001, songs: ['Dream On', 'I Feel Loved', 'Freelove'] },
  { name: 'Playing the Angel', year: 2005, songs: ['Precious', 'A Pain That I\'m Used To', 'John the Revelator', 'Suffer Well'] },
  { name: 'Sounds of the Universe', year: 2009, songs: ['Wrong', 'Peace', 'Fragile Tension'] },
  { name: 'Delta Machine', year: 2013, songs: ['Heaven', 'Soothe My Soul', 'Should Be Higher'] },
  { name: 'Spirit', year: 2017, songs: ['Where\'s the Revolution', 'Going Backwards', 'Cover Me'] },
  { name: 'Memento Mori', year: 2023, songs: ['Ghosts Again', 'Wagging Tongue', 'My Favourite Stranger'] },
];

const ALL_SONGS = ALBUMS.flatMap(a => a.songs.map(s => ({ title: s, album: a.name, year: a.year })));
const youtubeUrl = title => `https://www.youtube.com/results?search_query=${encodeURIComponent('Depeche Mode ' + title + ' official')}`;


// Words in English, Lithuanian and Russian (switch with EN / LT / RU at the top)
const WORDS = {
  en: { idle: 'Press play to tune in', loading: 'Connecting to the station…', playing: 'Live now', paused: 'Paused', error: 'Could not connect. Check your internet and try again.', live: '🔴 LIVE', off: '⚪ OFF AIR', nonstop: '24/7 NON-STOP', classics: (n) => `${n} classics in the archive`, tagline: 'All the hits, remixes and live versions', pause: 'Pause', play: 'Play', random: '🎲 Random song on YouTube', albums: 'Albums', tracks: (n) => `${n} tracks`, info: 'Station Info', station: 'Station:', genre: 'Genre:', status: 'Status:', liveShort: '🔴 Live', offShort: 'Off', uptime: 'Uptime:', streamBy: 'Live stream by', radio: 'RADIO' },
  lt: { idle: 'Spausk „Groti“ ir klausyk', loading: 'Jungiamasi prie stoties…', playing: 'Dabar eteryje', paused: 'Pristabdyta', error: 'Nepavyko prisijungti. Patikrink internetą ir bandyk dar kartą.', live: '🔴 ETERYJE', off: '⚪ NE ETERYJE', nonstop: 'VISĄ PARĄ', classics: (n) => `${n} klasikinių dainų archyve`, tagline: 'Visi hitai, remiksai ir koncertinės versijos', pause: 'Pauzė', play: 'Groti', random: '🎲 Atsitiktinė daina YouTube', albums: 'Albumai', tracks: (n) => `${n} dainos`, info: 'Apie stotį', station: 'Stotis:', genre: 'Žanras:', status: 'Būsena:', liveShort: '🔴 Eteryje', offShort: 'Išjungta', uptime: 'Veikia:', streamBy: 'Transliacija:', radio: 'RADIJAS' },
  ru: { idle: 'Нажми «Играть», чтобы слушать', loading: 'Подключение к станции…', playing: 'Сейчас в эфире', paused: 'Пауза', error: 'Не удалось подключиться. Проверь интернет и попробуй снова.', live: '🔴 В ЭФИРЕ', off: '⚪ НЕ В ЭФИРЕ', nonstop: 'КРУГЛОСУТОЧНО', classics: (n) => `${n} классических песен в архиве`, tagline: 'Все хиты, ремиксы и концертные версии', pause: 'Пауза', play: 'Играть', random: '🎲 Случайная песня на YouTube', albums: 'Альбомы', tracks: (n) => `${n} треков`, info: 'О станции', station: 'Станция:', genre: 'Жанр:', status: 'Статус:', liveShort: '🔴 В эфире', offShort: 'Выкл.', uptime: 'Работает:', streamBy: 'Трансляция от', radio: 'РАДИО' },
};
const startLang = () => {
  try { const v = localStorage.getItem('dm-lang'); if (WORDS[v]) return v; } catch (e) {}
  const n = (navigator.language || '').toLowerCase();
  return n.startsWith('lt') ? 'lt' : /^(ru|uk|be)/.test(n) ? 'ru' : 'en';
};

const App = () => {
  const [lang, setLang] = useState(startLang);
  const w = WORDS[lang];
  useEffect(() => { document.documentElement.lang = lang; try { localStorage.setItem('dm-lang', lang); } catch (e) {} }, [lang]);
  const audioRef = useRef(null);
  const streamIndex = useRef(0);
  const wantPlay = useRef(false);
  const [status, setStatus] = useState('idle'); // idle | loading | playing | paused | error
  const [volume, setVolume] = useState(70);
  const [openAlbum, setOpenAlbum] = useState(null);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume / 100;
  }, [volume]);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new window.MediaMetadata({ title: '80s80s Depeche Mode', artist: 'Depeche Mode Radio' });
    navigator.mediaSession.setActionHandler('play', () => play());
    navigator.mediaSession.setActionHandler('pause', () => pause());
  }, []);

  const play = () => {
    const audio = audioRef.current;
    if (!audio) return;
    wantPlay.current = true;
    setStatus('loading');
    // Always reconnect to the live edge instead of resuming old buffered audio
    audio.src = STREAMS[streamIndex.current];
    audio.play().catch(err => {
      // Network failures arrive through the <audio> error event; only handle a blocked autoplay here
      if (err && err.name === 'NotAllowedError') { wantPlay.current = false; setStatus('idle'); }
    });
  };

  const pause = () => {
    const audio = audioRef.current;
    if (!audio) return;
    wantPlay.current = false;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    setStatus('paused');
  };

  const onError = () => {
    if (!wantPlay.current) return;
    if (streamIndex.current < STREAMS.length - 1) {
      streamIndex.current += 1; // try the backup stream
      play();
    } else {
      streamIndex.current = 0;
      setStatus('error');
    }
  };

  const isPlaying = status === 'playing';
  const statusText = w[status];

  const randomSong = () => {
    const s = ALL_SONGS[Math.floor(Math.random() * ALL_SONGS.length)];
    window.open(youtubeUrl(s.title), '_blank', 'noopener');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-purple-900 text-white">
      <audio
        ref={audioRef}
        preload="none"
        onPlaying={() => setStatus('playing')}
        onWaiting={() => setStatus('loading')}
        onError={onError}
      />

      {/* Header */}
      <header className="bg-black/40 backdrop-blur-md border-b border-purple-500/30">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <img className="w-12 h-12 shrink-0" alt="" src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22%3E%3Cdefs%3E%3ClinearGradient id=%22g%22 x1=%220%22 y1=%220%22 x2=%221%22 y2=%221%22%3E%3Cstop stop-color=%22%23a9afba%22/%3E%3Cstop offset=%22.56%22 stop-color=%22%230c0c11%22/%3E%3Cstop offset=%221%22 stop-color=%22%23a32434%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=%22100%22 height=%22100%22 rx=%2222.500%22 fill=%22url(%23g)%22/%3E%3Cmask id=%22m%22 maskUnits=%22userSpaceOnUse%22 x=%220%22 y=%220%22 width=%22100%22 height=%22100%22%3E%3Ccircle cx=%2250%22 cy=%2250%22 r=%2231%22 fill=%22%23fff%22/%3E%3Cg fill=%22none%22 stroke=%22%23000%22 stroke-width=%222.600%22%3E%3Cpath d=%22M50 26A24 24 0 0 1 74 50M50 74A24 24 0 0 1 26 50M50 32.500A17.500 17.500 0 0 1 67.500 50M50 67.500A17.500 17.500 0 0 1 32.500 50%22/%3E%3C/g%3E%3Ccircle cx=%2250%22 cy=%2250%22 r=%229.5%22 fill=%22%23000%22/%3E%3C/mask%3E%3Crect width=%22100%22 height=%22100%22 fill=%22%23fff%22 mask=%22url(%23m)%22/%3E%3Ccircle cx=%2250%22 cy=%2250%22 r=%224%22 fill=%22%23fff%22/%3E%3C/svg%3E" />
              <div>
                <h1 className="text-2xl font-bold tracking-wider">DEPECHE MODE</h1>
                <p className="text-purple-300 text-sm font-light">{w.radio}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex justify-end gap-1 mb-1">{['en', 'lt', 'ru'].map((l) => (
                <button key={l} onClick={() => setLang(l)} className={`px-2 py-0.5 rounded text-xs font-bold ${l === lang ? 'bg-purple-600 text-white' : 'text-purple-300 hover:bg-white/10'}`}>{l.toUpperCase()}</button>))}</div>
              <div className="text-purple-300 text-sm">{isPlaying ? w.live : w.off} • {w.nonstop}</div>
              <div className="text-white/70 text-xs">{w.classics(ALL_SONGS.length)}</div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">

          {/* Main Player */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-black/60 backdrop-blur-xl rounded-2xl p-8 border border-purple-500/20">
              <div className="flex items-center space-x-6">
                <div className="w-32 h-32 rounded-xl shadow-2xl bg-gradient-to-br from-purple-700 to-pink-700 flex items-end justify-center gap-1 p-4 shrink-0">
                  {[0, 1, 2, 3, 4].map(i => (
                    <span key={i} className={`eq-bar ${isPlaying ? 'on' : ''}`} style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-3xl font-bold mb-2">80s80s Depeche Mode</h2>
                  <p className="text-purple-300 text-lg">{w.tagline}</p>
                  <p className={`text-sm mt-2 ${status === 'error' ? 'text-red-400' : 'text-white/60'}`}>{statusText}</p>
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="bg-black/60 backdrop-blur-xl rounded-2xl p-6 border border-purple-500/20">
              <div className="flex items-center justify-center flex-wrap gap-8">
                <button
                  onClick={isPlaying || status === 'loading' ? pause : play}
                  className="p-6 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 transition-all duration-200 shadow-2xl"
                  aria-label={isPlaying ? w.pause : w.play}
                >
                  {isPlaying || status === 'loading' ? (
                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" /></svg>
                  ) : (
                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                  )}
                </button>

                <div className="flex items-center space-x-2">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
                  </svg>
                  <input type="range" min="0" max="100" value={volume}
                    onChange={e => setVolume(Number(e.target.value))} className="w-28 accent-purple-500" />
                  <span className="text-xs text-white/60 w-8">{volume}%</span>
                </div>

                <button onClick={randomSong}
                  className="px-4 py-3 rounded-full bg-purple-600/20 hover:bg-purple-600/40 transition-all duration-200 text-sm">
                  {w.random}
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-black/60 backdrop-blur-xl rounded-2xl p-6 border border-purple-500/20">
              <h3 className="text-xl font-bold mb-4">{w.albums}</h3>
              <div className="space-y-2 max-h-[32rem] overflow-y-auto pr-1">
                {ALBUMS.map((album, index) => (
                  <div key={album.name} className="bg-white/5 rounded-lg">
                    <button onClick={() => setOpenAlbum(openAlbum === index ? null : index)}
                      className="w-full p-3 text-left flex justify-between items-center hover:bg-white/10 rounded-lg transition-all">
                      <div>
                        <div className="font-medium">{album.name}</div>
                        <div className="text-purple-300 text-xs">{album.year} • {w.tracks(album.songs.length)}</div>
                      </div>
                      <span className="text-white/50 text-xs">{openAlbum === index ? '▲' : '▼'}</span>
                    </button>
                    {openAlbum === index && (
                      <div className="px-3 pb-3 space-y-1">
                        {album.songs.map(song => (
                          <a key={song} href={youtubeUrl(song)} target="_blank" rel="noopener noreferrer"
                            className="flex justify-between items-center text-sm py-1.5 px-2 rounded hover:bg-white/10">
                            <span>{song}</span>
                            <span className="text-purple-300 text-xs">▶ YouTube</span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-black/60 backdrop-blur-xl rounded-2xl p-6 border border-purple-500/20">
              <h3 className="text-xl font-bold mb-4 text-purple-300">{w.info}</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-white/60">{w.station}</span><span>80s80s Depeche Mode</span></div>
                <div className="flex justify-between"><span className="text-white/60">{w.genre}</span><span>Electronic / Synthpop</span></div>
                <div className="flex justify-between"><span className="text-white/60">{w.status}</span>
                  <span className={isPlaying ? 'text-green-400' : 'text-white/60'}>{isPlaying ? w.liveShort : w.offShort}</span></div>
                <div className="flex justify-between"><span className="text-white/60">{w.uptime}</span><span>24/7</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="bg-black/40 backdrop-blur-md border-t border-purple-500/30 mt-12">
        <div className="container mx-auto px-6 py-6 text-center text-white/60 text-sm">
          <p className="mb-2">🎵 Depeche Mode Radio • {new Date().getFullYear()}</p>
          <p className="text-xs">{w.streamBy} <a href="https://www.80s80s.de" target="_blank" rel="noopener noreferrer" className="underline">80s80s.de</a></p>
        </div>
      </footer>
    </div>
  );
};

export default App;
