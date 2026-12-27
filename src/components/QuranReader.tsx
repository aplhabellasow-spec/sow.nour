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
