import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Type,
  Users,
  Check,
  SkipForward,
  SkipBack,
  X,
  Radio,
  Download,
  Heart,
  Moon,
  Sun,
  Layers,
  Grid,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  FileText,
  Clock,
  CheckCircle2,
  SlidersHorizontal,
  Share2,
} from 'lucide-react';
import { QuranVerse, QuranPageVerse, SurahInfo, Reciter, JuzInfo, QuranSearchMatch } from '../types';
import {
  fetchSurahVerses,
  fetchPageVerses,
  searchQuranVerses,
  stripBismillahFromVerse,
  SURAHS_LIST,
  RECITERS_LIST,
  JUZ_LIST,
  getJuzForPage,
  getSurahsForPage,
} from '../data/quranData';

// Utility to convert numbers to Eastern Arabic numerals (0-9 -> ٠-٩)
const toArabicDigits = (num: number | string): string => {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num).replace(/\d/g, (d) => digits[parseInt(d, 10)]);
};

// Utility to clean Surah name by stripping any existing "سُورَةُ" / "سورة" prefix (with or without Arabic diacritics / tashkeel)
const getCleanSurahNameArabic = (name: string): string => {
  if (!name) return '';
  return name
    .replace(/^[\u064B-\u0652]*س[\u064B-\u0652]*و[\u064B-\u0652]*ر[\u064B-\u0652]*ة[\u064B-\u0652]*[\u064B-\u0652\s]*/i, '')
    .trim();
};

// Utility to format Surah title cleanly with single "سُورَةُ" prefix
const formatSurahTitleArabic = (name: string): string => {
  const cleaned = getCleanSurahNameArabic(name);
  return cleaned ? `سُورَةُ ${cleaned}` : '';
};

export const QuranReader: React.FC = () => {
  // Main view mode: 'pages' (604 pages Mushaf), 'surahs' (114 Surahs list), 'search' (Verse search), or 'audio' (Audio Studio)
  const [activeReadingMode, setActiveReadingMode] = useState<'pages' | 'surahs' | 'search' | 'audio'>('pages');

  // Audio Studio State
  const [audioSurahNumber, setAudioSurahNumber] = useState<number>(1);
  const [audioSearchInput, setAudioSearchInput] = useState<string>('');
  const [audioFilter, setAudioFilter] = useState<'all' | 'favorites' | 'Meccan' | 'Medinan' | 'juz_amma'>('all');
  const [audioRepeatMode, setAudioRepeatMode] = useState<'none' | 'one' | 'all'>('none');
  const [isFullSurahPlaying, setIsFullSurahPlaying] = useState<boolean>(false);

  // Verse Search State
  const [verseSearchInput, setVerseSearchInput] = useState<string>('');
  const [verseSearchResults, setVerseSearchResults] = useState<QuranSearchMatch[]>([]);
  const [isSearchingVerses, setIsSearchingVerses] = useState<boolean>(false);
  const [hasSearchedVerses, setHasSearchedVerses] = useState<boolean>(false);

  // Page Reader State (1 to 604 pages)
  const [currentPage, setCurrentPage] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('quran_last_read_page');
      return saved ? Math.max(1, Math.min(604, parseInt(saved, 10))) : 1;
    } catch {
      return 1;
    }
  });

  const [shareCopied, setShareCopied] = useState<boolean>(false);

  const [pageVerses, setPageVerses] = useState<QuranPageVerse[]>([]);
  const [continuousPages, setContinuousPages] = useState<{ pageNum: number; verses: QuranPageVerse[] }[]>([]);
  const [isLoadingMorePages, setIsLoadingMorePages] = useState<boolean>(false);
  const [isLoadingPage, setIsLoadingPage] = useState<boolean>(false);
  const [pageJumpInput, setPageJumpInput] = useState<string>('');

  // Bookmarked Reading Position ("Marque-page de lecture")
  const [savedBookmarkPage, setSavedBookmarkPage] = useState<number | null>(() => {
    try {
      const saved = localStorage.getItem('quran_saved_bookmark_page');
      return saved ? parseInt(saved, 10) : null;
    } catch {
      return null;
    }
  });

  // Reading Preferences & Appearance
  const [readingTheme, setReadingTheme] = useState<'light' | 'sepia' | 'dark'>(() => {
    try {
      return (localStorage.getItem('quran_theme') as any) || 'sepia';
    } catch {
      return 'sepia';
    }
  });
  const [mushafLayoutMode, setMushafLayoutMode] = useState<'mushaf' | 'cards'>('mushaf');
  const [showPageTranslation, setShowPageTranslation] = useState<boolean>(true);
  const [showPageTransliteration, setShowPageTransliteration] = useState<boolean>(false);

  // Surah View State (114 Surahs)
  const [selectedSurahNumber, setSelectedSurahNumber] = useState<number | null>(null);
  const [surahVerses, setSurahVerses] = useState<QuranVerse[]>([]);
  const [isLoadingSurahVerses, setIsLoadingSurahVerses] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [revelationFilter, setRevelationFilter] = useState<'all' | 'Meccan' | 'Medinan' | 'juz_amma'>('all');
  const [surahViewMode, setSurahViewMode] = useState<'all' | 'favorites'>('all');
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('large');

  // Reciter State
  const [selectedReciterId, setSelectedReciterId] = useState<string>(() => {
    try {
      return localStorage.getItem('quran_selected_reciter') || 'alafasy';
    } catch {
      return 'alafasy';
    }
  });
  const [showReciterModal, setShowReciterModal] = useState<boolean>(false);
  const [reciterSearchQuery, setReciterSearchQuery] = useState<string>('');

  // Audio Playback State
  const [currentPlayingIndex, setCurrentPlayingIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [volume, setVolume] = useState<number>(1);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [autoPlayNextPage, setAutoPlayNextPage] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Touch Swipe & Gesture Navigation Refs
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  // Favorite Surahs & Verses
  const [bookmarkedSurahs, setBookmarkedSurahs] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('quran_bookmarked_surahs') || '[1, 18, 36, 67, 112]');
    } catch {
      return [1, 18, 36, 67, 112];
    }
  });

  const selectedReciter = RECITERS_LIST.find((r) => r.id === selectedReciterId) || RECITERS_LIST[0];
  const currentJuz = getJuzForPage(currentPage);
  const currentSurahsOnPage = getSurahsForPage(currentPage);

  // Reciters search filter
  const filteredReciters = RECITERS_LIST.filter(
    (r) =>
      r.nameFr.toLowerCase().includes(reciterSearchQuery.toLowerCase()) ||
      r.nameAr.includes(reciterSearchQuery) ||
      (r.subtext && r.subtext.toLowerCase().includes(reciterSearchQuery.toLowerCase()))
  );

  // Filter surahs for surah view
  const filteredSurahs = SURAHS_LIST.filter((s) => {
    const matchesSearch =
      s.number.toString().includes(searchQuery) ||
      s.nameFrench.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.nameEnglish.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.nameArabic.includes(searchQuery);

    let matchesFilter = true;
    if (revelationFilter === 'Meccan') matchesFilter = s.revelationType === 'Meccan';
    if (revelationFilter === 'Medinan') matchesFilter = s.revelationType === 'Medinan';
    if (revelationFilter === 'juz_amma') matchesFilter = s.number >= 78 && s.number <= 114;

    if (surahViewMode === 'favorites') {
      return matchesSearch && matchesFilter && bookmarkedSurahs.includes(s.number);
    }
    return matchesSearch && matchesFilter;
  });

  const selectedSurahInfo = SURAHS_LIST.find((s) => s.number === selectedSurahNumber);
  const audioSurahInfo = SURAHS_LIST.find((s) => s.number === audioSurahNumber) || SURAHS_LIST[0];

  // Filter surahs for audio studio
  const filteredAudioSurahs = SURAHS_LIST.filter((s) => {
    const matchesSearch =
      s.number.toString().includes(audioSearchInput) ||
      s.nameFrench.toLowerCase().includes(audioSearchInput.toLowerCase()) ||
      s.nameEnglish.toLowerCase().includes(audioSearchInput.toLowerCase()) ||
      s.nameArabic.includes(audioSearchInput);

    let matchesFilter = true;
    if (audioFilter === 'Meccan') matchesFilter = s.revelationType === 'Meccan';
    if (audioFilter === 'Medinan') matchesFilter = s.revelationType === 'Medinan';
    if (audioFilter === 'juz_amma') matchesFilter = s.number >= 78 && s.number <= 114;
    if (audioFilter === 'favorites') matchesFilter = bookmarkedSurahs.includes(s.number);

    return matchesSearch && matchesFilter;
  });

  // Deep linking: Load page or surah from URL search params on initial mount
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const pageParam = params.get('page');
      const surahParam = params.get('surah');

      if (pageParam) {
        const p = parseInt(pageParam, 10);
        if (!isNaN(p) && p >= 1 && p <= 604) {
          setCurrentPage(p);
          setActiveReadingMode('pages');
        }
      } else if (surahParam) {
        const s = parseInt(surahParam, 10);
        if (!isNaN(s) && s >= 1 && s <= 114) {
          setSelectedSurahNumber(s);
          setActiveReadingMode('surahs');
        }
      }
    } catch {
      // Ignore URL parsing errors
    }
  }, []);

  // Sync current page and surah with URL query parameters for seamless sharing
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (activeReadingMode === 'pages') {
        url.searchParams.set('page', String(currentPage));
        url.searchParams.delete('surah');
      } else if (activeReadingMode === 'surahs' && selectedSurahNumber) {
        url.searchParams.set('surah', String(selectedSurahNumber));
        url.searchParams.delete('page');
      } else {
        url.searchParams.delete('page');
        url.searchParams.delete('surah');
      }
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore errors if history state modification is restricted
    }
  }, [currentPage, activeReadingMode, selectedSurahNumber]);

  // Save current page to localStorage whenever page changes
  useEffect(() => {
    localStorage.setItem('quran_last_read_page', currentPage.toString());
  }, [currentPage]);

  // Load Page Verses
  useEffect(() => {
    if (activeReadingMode === 'pages') {
      setIsLoadingPage(true);
      fetchPageVerses(currentPage, selectedReciter.identifier).then((v) => {
        setPageVerses(v);
        setContinuousPages([{ pageNum: currentPage, verses: v }]);
        setIsLoadingPage(false);
      });
    }
  }, [currentPage, activeReadingMode, selectedReciterId]);

  // Load Next Page in Continuous Scroll Flow
  const loadNextContinuousPage = async () => {
    if (isLoadingMorePages || continuousPages.length === 0) return;
    const lastPageNum = continuousPages[continuousPages.length - 1].pageNum;
    if (lastPageNum >= 604) return;

    setIsLoadingMorePages(true);
    try {
      const nextVerses = await fetchPageVerses(lastPageNum + 1, selectedReciter.identifier);
      setContinuousPages((prev) => [...prev, { pageNum: lastPageNum + 1, verses: nextVerses }]);
    } catch (err) {
      console.warn('Error loading continuous page:', err);
    } finally {
      setIsLoadingMorePages(false);
    }
  };

  // Automatic Infinite Scroll Handler for Page-by-Page Reading up to Page 604
  useEffect(() => {
    if (activeReadingMode !== 'pages') return;

    const handleScroll = () => {
      if (isLoadingMorePages || isLoadingPage) return;
      const scrollPosition = window.innerHeight + window.scrollY;
      const threshold = document.documentElement.offsetHeight - 900;

      if (scrollPosition >= threshold && continuousPages.length > 0) {
        const lastPage = continuousPages[continuousPages.length - 1].pageNum;
        if (lastPage < 604) {
          loadNextContinuousPage();
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeReadingMode, continuousPages, isLoadingMorePages, isLoadingPage]);

  // Load Surah Verses
  useEffect(() => {
    if (activeReadingMode === 'surahs' && selectedSurahNumber !== null) {
      setIsLoadingSurahVerses(true);
      fetchSurahVerses(selectedSurahNumber, selectedReciter.identifier).then((v) => {
        setSurahVerses(v);
        setIsLoadingSurahVerses(false);
      });
    }
  }, [selectedSurahNumber, activeReadingMode, selectedReciterId]);

  // Audio Cleanup on component unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        safePauseAudio(audioRef.current);
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackSpeed;
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [playbackSpeed, volume, isMuted]);

  // Sync MediaSession playback state (Playing / Paused / None)
  useEffect(() => {
    if ('mediaSession' in navigator) {
      try {
        if (currentPlayingIndex !== null || isFullSurahPlaying) {
          navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
        } else {
          navigator.mediaSession.playbackState = 'none';
        }
      } catch (e) {
        console.warn('MediaSession playbackState sync error:', e);
      }
    }
  }, [isPlaying, currentPlayingIndex, isFullSurahPlaying]);

  // Bind MediaSession action handlers (OS Lock Screen & Background Media Controls)
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;

    try {
      navigator.mediaSession.setActionHandler('play', () => {
        if (audioRef.current) {
          audioRef.current
            .play()
            .then(() => setIsPlaying(true))
            .catch((err) => {
              if (err.name !== 'AbortError' && !err.message?.includes('interrupted')) {
                console.warn('MediaSession play error:', err);
              }
            });
        }
      });

      navigator.mediaSession.setActionHandler('pause', () => {
        if (audioRef.current) {
          safePauseAudio(audioRef.current);
          setIsPlaying(false);
        }
      });

      navigator.mediaSession.setActionHandler('previoustrack', () => {
        if (isFullSurahPlaying) {
          playFullSurah(Math.max(1, audioSurahNumber - 1));
        } else if (currentPlayingIndex !== null) {
          playVerseAtIndex(currentPlayingIndex - 1);
        }
      });

      navigator.mediaSession.setActionHandler('nexttrack', () => {
        if (isFullSurahPlaying) {
          playFullSurah(Math.min(114, audioSurahNumber + 1));
        } else if (currentPlayingIndex !== null) {
          playVerseAtIndex(currentPlayingIndex + 1);
        }
      });

      navigator.mediaSession.setActionHandler('seekto', (details) => {
        if (details.seekTime !== undefined && details.seekTime !== null && audioRef.current) {
          audioRef.current.currentTime = details.seekTime;
          setCurrentTime(details.seekTime);
        }
      });

      navigator.mediaSession.setActionHandler('seekbackward', (details) => {
        if (audioRef.current) {
          const skipTime = details.seekOffset || 10;
          audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - skipTime);
          setCurrentTime(audioRef.current.currentTime);
        }
      });

      navigator.mediaSession.setActionHandler('seekforward', (details) => {
        if (audioRef.current) {
          const skipTime = details.seekOffset || 10;
          audioRef.current.currentTime = Math.min(
            audioRef.current.duration || 0,
            audioRef.current.currentTime + skipTime
          );
          setCurrentTime(audioRef.current.currentTime);
        }
      });
    } catch (err) {
      console.warn('MediaSession action handler binding error:', err);
    }
  }, [isFullSurahPlaying, audioSurahNumber, currentPlayingIndex, activeReadingMode, pageVerses, surahVerses]);

  // Navigation handlers
  const goToNextPage = () => {
    if (currentPage < 604) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const goToPrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  // Touch & Swipe Gesture Handlers for Page Turning
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;

    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;

    const deltaX = touchEndX - touchStartXRef.current;
    const deltaY = touchEndY - touchStartYRef.current;

    // Trigger page turn if horizontal swipe > 40px and dominant over vertical scroll
    if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX > 0) {
        // Swiping index to the right -> Page suivante
        goToNextPage();
      } else {
        // Swiping index to the left -> Page précédente
        goToPrevPage();
      }
    }

    touchStartXRef.current = null;
    touchStartYRef.current = null;
  };

  // Keyboard navigation for pages mode (Left & Right arrow keys)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }

      if (activeReadingMode === 'pages') {
        if (e.key === 'ArrowRight') {
          goToNextPage();
        } else if (e.key === 'ArrowLeft') {
          goToPrevPage();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeReadingMode, currentPage]);

  const handlePageJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(pageJumpInput, 10);
    if (!isNaN(val) && val >= 1 && val <= 604) {
      setCurrentPage(val);
      setPageJumpInput('');
    }
  };

  const jumpToSurahPage = (surahNumber: number) => {
    const s = SURAHS_LIST.find((item) => item.number === surahNumber);
    if (s) {
      setCurrentPage(s.startPage);
      setActiveReadingMode('pages');
      setSelectedSurahNumber(null);
    }
  };

  const toggleSaveBookmarkPage = () => {
    if (savedBookmarkPage === currentPage) {
      setSavedBookmarkPage(null);
      localStorage.removeItem('quran_saved_bookmark_page');
    } else {
      setSavedBookmarkPage(currentPage);
      localStorage.setItem('quran_saved_bookmark_page', currentPage.toString());
    }
  };

  const handleExecuteVerseSearch = async (queryToSearch?: string) => {
    const targetQuery = queryToSearch !== undefined ? queryToSearch : verseSearchInput;
    if (!targetQuery.trim()) return;

    setIsSearchingVerses(true);
    setHasSearchedVerses(true);
    if (queryToSearch !== undefined) {
      setVerseSearchInput(queryToSearch);
    }

    const results = await searchQuranVerses(targetQuery);
    setVerseSearchResults(results);
    setIsSearchingVerses(false);
  };

  // Helper time formatting for audio player
  const formatAudioTime = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    if (mins >= 60) {
      const hrs = Math.floor(mins / 60);
      const remMins = mins % 60;
      return `${hrs}:${remMins < 10 ? '0' : ''}${remMins}:${secs < 10 ? '0' : ''}${secs}`;
    }
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const safePauseAudio = (audioObj: HTMLAudioElement | null) => {
    if (!audioObj) return;
    try {
      audioObj.onended = null;
      audioObj.ontimeupdate = null;
      audioObj.onerror = null;
      audioObj.pause();
    } catch (err) {
      console.warn('Audio pause error:', err);
    }
  };

  const playFullSurah = (surahNum: number) => {
    setAudioSurahNumber(surahNum);
    const surahInfo = SURAHS_LIST.find((s) => s.number === surahNum);
    if (!surahInfo) return;

    if (audioRef.current) {
      safePauseAudio(audioRef.current);
    }

    const url = `https://cdn.islamic.network/quran/audio-surah/128/${selectedReciter.identifier}/${surahNum}.mp3`;
    const newAudio = new Audio(url);
    newAudio.preload = 'auto';
    audioRef.current = newAudio;
    newAudio.playbackRate = playbackSpeed;
    newAudio.volume = isMuted ? 0 : volume;
    setIsPlaying(true);
    setIsFullSurahPlaying(true);
    setCurrentPlayingIndex(null);

    // Update MediaSession metadata for background OS notification / lockscreen player
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: `Sourate ${surahInfo.nameFrench} (${surahInfo.nameArabic})`,
          artist: `Cheikh ${selectedReciter.nameFr} (${selectedReciter.nameAr})`,
          album: `القرآن الكريم • ${surahInfo.nameArabic}`,
          artwork: [
            { src: 'https://cdn-icons-png.flaticon.com/512/3655/3655584.png', sizes: '96x96', type: 'image/png' },
            { src: 'https://cdn-icons-png.flaticon.com/512/3655/3655584.png', sizes: '128x128', type: 'image/png' },
            { src: 'https://cdn-icons-png.flaticon.com/512/3655/3655584.png', sizes: '192x192', type: 'image/png' },
            { src: 'https://cdn-icons-png.flaticon.com/512/3655/3655584.png', sizes: '512x512', type: 'image/png' },
          ],
        });
        navigator.mediaSession.playbackState = 'playing';
      } catch (e) {
        console.warn('MediaSession metadata update error:', e);
        }
    }

    newAudio.ontimeupdate = () => {
      setCurrentTime(newAudio.currentTime);
      setDuration(newAudio.duration || 0);
      if ('mediaSession' in navigator && newAudio.duration && !isNaN(newAudio.duration)) {
        try {
          navigator.mediaSession.setPositionState({
            duration: newAudio.duration,
            playbackRate: newAudio.playbackRate || 1,
            position: newAudio.currentTime,
          });
        } catch {}
      }
    };

    newAudio.onended = () => {
      if (audioRepeatMode === 'one') {
        playFullSurah(surahNum);
      } else if (audioRepeatMode === 'all' || autoPlayNextPage) {
        if (surahNum < 114) {
          playFullSurah(surahNum + 1);
        } else {
          playFullSurah(1);
        }
      } else {
        setIsPlaying(false);
        setIsFullSurahPlaying(false);
      }
    };

    newAudio.onerror = () => {
      // Fallback: switch to verse-by-verse continuous playback
      setSelectedSurahNumber(surahNum);
      setIsFullSurahPlaying(false);
      fetchSurahVerses(surahNum, selectedReciter.identifier).then((v) => {
        setSurahVerses(v);
        playVerseAtIndex(0);
      });
    };

    const playPromise = newAudio.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        if (err.name !== 'AbortError' && !err.message?.includes('interrupted')) {
          console.warn('Full surah audio playback error:', err);
        }
      });
    }
  };

  const handleSeekAudioTime = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetTime = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = targetTime;
      setCurrentTime(targetTime);
    }
  };

  // Reciter selection handler
  const handleSelectReciter = (id: string) => {
    setSelectedReciterId(id);
    localStorage.setItem('quran_selected_reciter', id);
    setShowReciterModal(false);
    stopAudio();
  };

  // Audio Playback logic
  const playVerseAtIndex = (index: number) => {
    setIsFullSurahPlaying(false);
    const versesList = activeReadingMode === 'pages' ? pageVerses : surahVerses;
    if (index < 0 || index >= versesList.length) {
      if (activeReadingMode === 'pages' && autoPlayNextPage && currentPage < 604) {
        setCurrentPage((prev) => prev + 1);
      } else {
        setIsPlaying(false);
        setCurrentPlayingIndex(null);
      }
      return;
    }

    const verse = versesList[index];
    if (!verse?.audioUrl) return;

    if (audioRef.current) {
      safePauseAudio(audioRef.current);
    }

    const newAudio = new Audio(verse.audioUrl);
    newAudio.preload = 'auto';
    audioRef.current = newAudio;
    newAudio.playbackRate = playbackSpeed;
    newAudio.volume = isMuted ? 0 : volume;
    setCurrentPlayingIndex(index);
    setIsPlaying(true);

    // Update MediaSession metadata for background OS notification / lockscreen player
    if ('mediaSession' in navigator) {
      try {
        const titleText =
          activeReadingMode === 'pages'
            ? `Page ${currentPage} - Verset ${verse.verseNumber || index + 1}`
            : `Sourate ${selectedSurahInfo?.nameFrench || ''} - Verset ${verse.verseNumber || index + 1}`;

        navigator.mediaSession.metadata = new MediaMetadata({
          title: titleText,
          artist: `Cheikh ${selectedReciter.nameFr} (${selectedReciter.nameAr})`,
          album: 'القرآن الكريم - Le Saint Coran',
          artwork: [
            { src: 'https://cdn-icons-png.flaticon.com/512/3655/3655584.png', sizes: '96x96', type: 'image/png' },
            { src: 'https://cdn-icons-png.flaticon.com/512/3655/3655584.png', sizes: '128x128', type: 'image/png' },
            { src: 'https://cdn-icons-png.flaticon.com/512/3655/3655584.png', sizes: '192x192', type: 'image/png' },
            { src: 'https://cdn-icons-png.flaticon.com/512/3655/3655584.png', sizes: '512x512', type: 'image/png' },
          ],
        });
        navigator.mediaSession.playbackState = 'playing';
      } catch (e) {
        console.warn('MediaSession metadata update error:', e);
      }
    }

    newAudio.ontimeupdate = () => {
      setCurrentTime(newAudio.currentTime);
      setDuration(newAudio.duration || 0);
      if ('mediaSession' in navigator && newAudio.duration && !isNaN(newAudio.duration)) {
        try {
          navigator.mediaSession.setPositionState({
            duration: newAudio.duration,
            playbackRate: newAudio.playbackRate || 1,
            position: newAudio.currentTime,
          });
        } catch {}
      }
    };

    newAudio.onerror = () => {
      if (index + 1 < versesList.length) {
        setTimeout(() => playVerseAtIndex(index + 1), 500);
      } else {
        setIsPlaying(false);
        setCurrentPlayingIndex(null);
      }
    };

    const playPromise = newAudio.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        if (err.name !== 'AbortError' && !err.message?.includes('interrupted')) {
          if (index + 1 < versesList.length) {
            setTimeout(() => playVerseAtIndex(index + 1), 500);
          } else {
            setIsPlaying(false);
          }
        }
      });
    }

    newAudio.onended = () => {
      if (index + 1 < versesList.length) {
        playVerseAtIndex(index + 1);
      } else {
        if (activeReadingMode === 'pages' && autoPlayNextPage && currentPage < 604) {
          setCurrentPage((prev) => prev + 1);
        } else {
          setIsPlaying(false);
          setCurrentPlayingIndex(null);
        }
      }
    };
  };

  const togglePlayPause = () => {
    if (isFullSurahPlaying && audioRef.current) {
      if (isPlaying) {
        safePauseAudio(audioRef.current);
        setIsPlaying(false);
      } else {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => setIsPlaying(true))
            .catch((err) => {
              if (err.name !== 'AbortError' && !err.message?.includes('interrupted')) {
                console.warn('Playback error:', err);
              }
              setIsPlaying(false);
            });
        }
      }
      return;
    }

    const versesList = activeReadingMode === 'pages' ? pageVerses : surahVerses;
    if (!audioRef.current) {
      if (activeReadingMode === 'audio') {
        playFullSurah(audioSurahNumber);
      } else if (versesList.length > 0) {
        playVerseAtIndex(0);
      }
      return;
    }

    if (isPlaying) {
      safePauseAudio(audioRef.current);
      setIsPlaying(false);
    } else {
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch((err) => {
            if (err.name !== 'AbortError' && !err.message?.includes('interrupted')) {
              console.warn('Playback error:', err);
            }
            setIsPlaying(false);
          });
      }
    }
  };

  const stopAudio = () => {
    if (audioRef.current) {
      safePauseAudio(audioRef.current);
      audioRef.current = null;
    }
    setIsPlaying(false);
    setIsFullSurahPlaying(false);
    setCurrentPlayingIndex(null);
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.playbackState = 'none';
      } catch {}
    }
  };

  const toggleSurahBookmark = (surahNum: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    let updated: number[];
    if (bookmarkedSurahs.includes(surahNum)) {
      updated = bookmarkedSurahs.filter((num) => num !== surahNum);
    } else {
      updated = [...bookmarkedSurahs, surahNum];
    }
    setBookmarkedSurahs(updated);
    localStorage.setItem('quran_bookmarked_surahs', JSON.stringify(updated));
  };

  // Helper theme styles for Mushaf page reader
  const getThemeContainerClasses = () => {
    switch (readingTheme) {
      case 'sepia':
        return 'bg-[#FAF5E8] border-[#E8DCC4] text-[#2C221E]';
      case 'dark':
        return 'bg-[#161C1B] border-[#253330] text-[#E3EBE9]';
      case 'light':
      default:
        return 'bg-[#FFFFFF] border-stone-200 text-stone-900';
    }
  };

  const getThemeTextArabicClasses = () => {
    switch (readingTheme) {
      case 'sepia':
        return 'text-[#1C3E35]';
      case 'dark':
        return 'text-[#4ADE80]';
      case 'light':
      default:
        return 'text-teal-950';
    }
  };

  const getArabicFontSizeClass = () => {
    switch (fontSize) {
      case 'normal':
        return 'text-2xl sm:text-3xl leading-[2.3]';
      case 'large':
        return 'text-3xl sm:text-4xl leading-[2.5]';
      case 'xlarge':
        return 'text-4xl sm:text-5xl leading-[2.8]';
    }
  };

  // Share current Mushaf page with direct link
  const handleSharePage = async () => {
    const surahNames = currentSurahsOnPage.map((s) => s.nameFrench).join(', ');
    const shareText = `القرآن الكريم - Page ${currentPage} (${surahNames})`;
    let shareUrl = window.location.href;

    try {
      const url = new URL(window.location.href);
      url.searchParams.set('page', String(currentPage));
      url.searchParams.delete('surah');
      shareUrl = url.toString();
    } catch {
      shareUrl = window.location.href;
    }

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'القرآن الكريم - Le Saint Coran',
          text: shareText,
          url: shareUrl,
        });
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          copyPageLink(shareText, shareUrl);
        }
      }
    } else {
      copyPageLink(shareText, shareUrl);
    }
  };

  // Share current Surah with direct link
  const handleShareSurah = async () => {
    if (!selectedSurahInfo) return;
    const shareText = `القرآن الكريم - Sourate ${selectedSurahInfo.nameFrench} (${selectedSurahInfo.nameArabic})`;
    let shareUrl = window.location.href;

    try {
      const url = new URL(window.location.href);
      url.searchParams.set('surah', String(selectedSurahInfo.number));
      url.searchParams.delete('page');
      shareUrl = url.toString();
    } catch {
      shareUrl = window.location.href;
    }

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'القرآن الكريم - Le Saint Coran',
          text: shareText,
          url: shareUrl,
        });
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          copyPageLink(shareText, shareUrl);
        }
      }
    } else {
      copyPageLink(shareText, shareUrl);
    }
  };

  const copyPageLink = (text: string, url: string) => {
    navigator.clipboard.writeText(`${text}\n${url}`);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 3000);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-[1700px] w-full mx-auto pb-28">
      {/* Main Mode Toggle Header Banner */}
      <div className="bg-stone-900 rounded-[2.5rem] p-6 sm:p-8 text-white shadow-xl border border-stone-800 relative overflow-hidden">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-teal-500 to-emerald-700 rounded-3xl flex items-center justify-center flex-shrink-0 shadow-lg border border-teal-400/30">
              <BookOpen className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">
                  Le Saint Coran
                </h1>
                <span className="px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 text-xs font-bold font-arabic">
                  ٦٠٤ صَفْحَة • ١١٤ سُورَة
                </span>
              </div>
              <p className="text-stone-300 text-xs sm:text-sm mt-1 font-medium max-w-xl">
                Lecture complète page par page (604 pages du Madani Mushaf) et 114 sourates avec récitations des grands Cheikhs.
              </p>
            </div>
          </div>

          {/* Mode Selector Tabs (604 Pages vs 114 Sourates vs Recherche Versets) */}
          <div className="flex flex-wrap items-center gap-2 bg-stone-800/90 p-1.5 rounded-2xl border border-stone-700/80 self-start lg:self-center">
            <button
              onClick={() => setActiveReadingMode('pages')}
              className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl font-serif font-bold text-xs sm:text-sm transition-all ${
                activeReadingMode === 'pages'
                  ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-teal-950 shadow-md scale-[1.02]'
                  : 'text-stone-300 hover:text-white hover:bg-stone-700/60'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>604 Pages</span>
            </button>

            <button
              onClick={() => setActiveReadingMode('surahs')}
              className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl font-serif font-bold text-xs sm:text-sm transition-all ${
                activeReadingMode === 'surahs'
                  ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md scale-[1.02]'
                  : 'text-stone-300 hover:text-white hover:bg-stone-700/60'
              }`}
            >
              <Grid className="w-4 h-4" />
              <span>114 Sourates</span>
            </button>

            <button
              onClick={() => setActiveReadingMode('search')}
              className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl font-serif font-bold text-xs sm:text-sm transition-all ${
                activeReadingMode === 'search'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-teal-950 shadow-md scale-[1.02]'
                  : 'text-stone-300 hover:text-white hover:bg-stone-700/60'
              }`}
            >
              <Search className="w-4 h-4" />
              <span>Recherche de Versets</span>
            </button>

            <button
              onClick={() => setActiveReadingMode('audio')}
              className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl font-serif font-bold text-xs sm:text-sm transition-all ${
                activeReadingMode === 'audio'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md scale-[1.02]'
                  : 'text-stone-300 hover:text-white hover:bg-stone-700/60'
              }`}
            >
              <Radio className="w-4 h-4 text-emerald-300" />
              <span>Studio Audio</span>
            </button>
          </div>
        </div>

        {/* Saved Bookmark Banner Alert */}
        {savedBookmarkPage && (
          <div className="mt-6 pt-4 border-t border-stone-800/90 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-amber-300 font-semibold">
              <BookmarkCheck className="w-4 h-4 text-amber-400" />
              <span>Votre marque-page enregistré : Page {savedBookmarkPage} ({getJuzForPage(savedBookmarkPage).nameFrench})</span>
            </div>
            {currentPage !== savedBookmarkPage && (
              <button
                onClick={() => {
                  setCurrentPage(savedBookmarkPage);
                  setActiveReadingMode('pages');
                }}
                className="px-3.5 py-1.5 bg-amber-400/20 hover:bg-amber-400/30 text-amber-300 rounded-xl border border-amber-400/40 font-bold transition-colors flex items-center gap-1.5"
              >
                <span>Reprendre la lecture à la page {savedBookmarkPage}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* MODE 1: 604 PAGES READABLE MUSHAF */}
      {activeReadingMode === 'pages' && (
        <div className="space-y-6">
          {/* Top Page Control Toolbar */}
          <div className="bg-white p-4 sm:p-5 rounded-3xl border border-stone-200 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              {/* Page Flipping Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={goToPrevPage}
                  disabled={currentPage === 1}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-stone-100 hover:bg-teal-50 hover:text-teal-900 border border-stone-200 text-stone-700 font-bold text-xs disabled:opacity-40 transition-colors"
                  title="Page précédente (Madani Mushaf)"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Page Prec ({currentPage > 1 ? currentPage - 1 : 1})</span>
                </button>

                {/* Page Jump Direct Input */}
                <form onSubmit={handlePageJumpSubmit} className="flex items-center gap-1">
                  <span className="text-xs text-stone-500 font-semibold hidden sm:inline">Page</span>
                  <input
                    type="number"
                    min="1"
                    max="604"
                    placeholder={`${currentPage}`}
                    value={pageJumpInput}
                    onChange={(e) => setPageJumpInput(e.target.value)}
                    className="w-16 px-2.5 py-2 text-center bg-stone-50 border border-stone-300 rounded-xl text-stone-900 font-bold text-sm focus:outline-none focus:border-teal-600"
                  />
                  <span className="text-xs text-stone-500 font-bold">/ 604</span>
                  <button
                    type="submit"
                    className="px-3 py-2 bg-teal-900 text-white rounded-xl text-xs font-bold hover:bg-teal-800 transition-colors"
                  >
                    Aller
                  </button>
                </form>

                <button
                  onClick={goToNextPage}
                  disabled={currentPage === 604}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-teal-900 hover:bg-teal-800 text-white font-bold text-xs disabled:opacity-40 transition-colors shadow-xs"
                  title="Page suivante (Madani Mushaf)"
                >
                  <span>Page Suiv ({currentPage < 604 ? currentPage + 1 : 604})</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Jump Dropdowns: Select Juz or Surah */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Juz Selector */}
                <select
                  value={currentJuz.juzNumber}
                  onChange={(e) => {
                    const juzNum = parseInt(e.target.value, 10);
                    const j = JUZ_LIST.find((item) => item.juzNumber === juzNum);
                    if (j) setCurrentPage(j.startPage);
                  }}
                  className="px-3 py-2 bg-amber-50 border border-amber-200 rounded-2xl text-amber-950 font-semibold text-xs focus:outline-none cursor-pointer"
                >
                  {JUZ_LIST.map((j) => (
                    <option key={j.juzNumber} value={j.juzNumber}>
                      {j.nameFrench} - {j.nameArabic}
                    </option>
                  ))}
                </select>

                {/* Surah Selector */}
                <select
                  value={currentSurahsOnPage[0]?.number || 1}
                  onChange={(e) => jumpToSurahPage(parseInt(e.target.value, 10))}
                  className="px-3 py-2 bg-teal-50 border border-teal-200 rounded-2xl text-teal-950 font-semibold text-xs focus:outline-none cursor-pointer"
                >
                  {SURAHS_LIST.map((s) => (
                    <option key={s.number} value={s.number}>
                      N°{s.number} - {s.nameFrench} ({s.nameArabic}) • Page {s.startPage}
                    </option>
                  ))}
                </select>

                {/* Marque-Page Bookmark Button */}
                <button
                  onClick={toggleSaveBookmarkPage}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl border text-xs font-bold transition-all ${
                    savedBookmarkPage === currentPage
                      ? 'bg-amber-400 text-teal-950 border-amber-500 shadow-sm'
                      : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                  }`}
                  title={savedBookmarkPage === currentPage ? 'Page enregistrée comme marque-page' : 'Marquer cette page'}
                >
                  <Bookmark className={`w-4 h-4 ${savedBookmarkPage === currentPage ? 'fill-teal-950' : ''}`} />
                  <span className="hidden sm:inline">
                    {savedBookmarkPage === currentPage ? 'Marque-page actif' : 'Marquer cette page'}
                  </span>
                </button>
              </div>
            </div>

            {/* Sub-bar: Customization Toggles (Theme, Font Size, Translation, Layout Mode) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-100 text-xs">
              <div className="flex items-center gap-3 flex-wrap">
                {/* Theme Selector */}
                <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-2xl border border-stone-200">
                  <button
                    onClick={() => {
                      setReadingTheme('sepia');
                      localStorage.setItem('quran_theme', 'sepia');
                    }}
                    className={`px-3 py-1 rounded-xl font-bold text-[11px] transition-colors ${
                      readingTheme === 'sepia' ? 'bg-[#FAF5E8] text-[#2C221E] shadow-xs border border-[#E8DCC4]' : 'text-stone-600'
                    }`}
                  >
                    Parchemin
                  </button>
                  <button
                    onClick={() => {
                      setReadingTheme('light');
                      localStorage.setItem('quran_theme', 'light');
                    }}
                    className={`px-3 py-1 rounded-xl font-bold text-[11px] transition-colors ${
                      readingTheme === 'light' ? 'bg-white text-stone-900 shadow-xs border border-stone-200' : 'text-stone-600'
                    }`}
                  >
                    Blanc
                  </button>
                  <button
                    onClick={() => {
                      setReadingTheme('dark');
                      localStorage.setItem('quran_theme', 'dark');
                    }}
                    className={`px-3 py-1 rounded-xl font-bold text-[11px] transition-colors ${
                      readingTheme === 'dark' ? 'bg-[#161C1B] text-[#4ADE80] shadow-xs border border-[#253330]' : 'text-stone-600'
                    }`}
                  >
                    Nuit 🌙
                  </button>
                </div>

                {/* Layout Mode */}
                <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-2xl border border-stone-200">
                  <button
                    onClick={() => setMushafLayoutMode('mushaf')}
                    className={`px-3 py-1 rounded-xl font-bold text-[11px] transition-colors ${
