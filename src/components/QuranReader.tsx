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
    const lastPageNum  = continuousPages[continuousPages.length - 1].pageNum;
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
         console. warn('MediaSession playbackState sync error:', e);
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
                      
mushafLayoutMode === 'mushaf' ? 'bg-teal-900 text-white shadow-xs' : 'text-stone-600'
                    }`}
                  >
                    Mushaf Continu
                  </button>
                  <button
                    onClick={() => setMushafLayoutMode('cards')}
                    className={`px-3 py-1 rounded-xl font-bold text-[11px] transition-colors ${
                      mushafLayoutMode === 'cards' ? 'bg-teal-900 text-white shadow-xs' : 'text-stone-600'
                    }`}
                  >
                    Versets Détaillés
                  </button>
                </div>

                {/* Translation & Phonetic Toggles */}
                <label className="flex items-center gap-1.5 cursor-pointer select-none font-semibold text-stone-700">
                  <input
                    type="checkbox"
                    checked={showPageTranslation}
                    onChange={(e) => setShowPageTranslation(e.target.checked)}
                    className="w-4 h-4 accent-teal-800 rounded"
                  />
                  <span>Traduction Fr</span>
                </label>

                <label className="flex items-center gap-1.5 cursor-pointer select-none font-semibold text-stone-700">
                  <input
                    type="checkbox"
                    checked={showPageTransliteration}
                    onChange={(e) => setShowPageTransliteration(e.target.checked)}
                    className="w-4 h-4 accent-teal-800 rounded"
                  />
                  <span>Phonétique</span>
                </label>
              </div>

              {/* Font Sizing Controls */}
              <div className="flex items-center gap-2">
                <span className="text-stone-500 font-semibold">Taille texte :</span>
                <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200">
                  {(['normal', 'large', 'xlarge'] as const).map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setFontSize(sz)}
                      className={`px-2.5 py-0.5 rounded text-[11px] font-extrabold ${
                        fontSize === sz ? 'bg-teal-900 text-white' : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {sz === 'normal' ? 'A' : sz === 'large' ? 'A+' : 'A++'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Audio Header Bar for Page */}
          <div className="bg-gradient-to-r from-teal-950 via-stone-900 to-emerald-950 text-white p-5 rounded-[2rem] border border-teal-800/80 shadow-lg flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowReciterModal(true)}
                className="w-12 h-12 rounded-2xl bg-amber-400 text-teal-950 flex items-center justify-center font-bold text-xl hover:bg-amber-300 transition-all shrink-0 shadow-md"
                title="Changer de Cheikh"
              >
                🎙️
              </button>
              <div>
                <div className="text-xs text-amber-300 font-bold uppercase tracking-wider">
                  Cheikh {selectedReciter.nameFr}
                </div>
                <div className="text-sm font-bold text-white font-arabic">
                  {selectedReciter.nameAr} • Écoute de la Page {currentPage} ({pageVerses.length} versets)
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={togglePlayPause}
                className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-amber-400 text-teal-950 hover:bg-amber-300 font-bold text-xs transition-all shadow-md"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                <span>{isPlaying ? 'Mettre en pause' : `Réciter la Page ${currentPage}`}</span>
              </button>

              <button
                onClick={() => setShowReciterModal(true)}
                className="px-3 py-2.5 rounded-2xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold border border-stone-700 transition-colors"
              >
                Changer Récitateur
              </button>
            </div>
          </div>

          {/* MUSHAF PAGE CONTENT FRAME */}
          {isLoadingPage ? (
            <div className="py-24 text-center space-y-4 bg-white rounded-[2.5rem] border border-stone-200">
              <div className="w-10 h-10 border-3 border-teal-700 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-stone-600 font-serif font-bold text-base">
                Chargement de la Page {currentPage} / 604 du Saint Coran...
              </p>
            </div>
          ) : (
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className={`rounded-[2.5rem] p-6 sm:p-10 border shadow-xl relative transition-all duration-300 select-none ${getThemeContainerClasses()}`}
            >
              {/* Top Mushaf Header Info (Surah name, Page & Juz) */}
              <div className="flex items-center justify-between border-b-2 border-amber-500/30 pb-4 mb-8">
                <div className="flex items-center gap-2 text-xs font-serif font-bold">
                  <span className="px-3 py-1 rounded-xl bg-amber-400/20 text-amber-900 border border-amber-400/40">
                    {currentJuz.nameFrench}
                  </span>
                  <span className="text-stone-500 hidden sm:inline">• Hizb {pageVerses[0]?.hizbQuarter || 1}</span>
                </div>

                <div className="text-center">
                  <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-wide font-arabic">
                    {currentSurahsOnPage.map((s) => s.nameArabic).join(' - ')}
                  </h2>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-xs font-serif font-bold text-stone-500">
                    Page <span className="text-amber-800 text-sm font-extrabold">{currentPage}</span> / 604
                  </div>

                  <button
                    onClick={handleSharePage}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-900 border border-amber-500/40 text-xs font-bold transition-all cursor-pointer shadow-sm active:scale-95"
                    title="Partager cette page"
                  >
                    {shareCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copié !</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5 text-amber-800" />
                        <span>Partager</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Mode 1: Authentic Single Page Mushaf Frame */}
              {mushafLayoutMode === 'mushaf' ? (
                <div className="space-y-6">
                  {/* Top Navigation Bar for Page Turning (Left to Right) */}
                  <div className="flex items-center justify-between gap-2 py-2 px-1">
                    <button
                      onClick={goToPrevPage}
                      disabled={currentPage <= 1}
                      className="flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2.5 rounded-2xl bg-[#1e4d3b] hover:bg-[#15382b] text-white font-bold text-xs sm:text-sm disabled:opacity-30 transition-all shadow-md cursor-pointer"
                      title="Page précédente"
                    >
                      <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span>Page Préc. ({currentPage > 1 ? currentPage - 1 : 1})</span>
                    </button>

                    <div className="text-center font-arabic font-bold text-[#1e4d3b] text-xs sm:text-sm bg-amber-500/10 px-3 sm:px-4 py-1.5 rounded-xl border border-amber-500/30">
                      صفحة {toArabicDigits(currentPage)} / ٦٠٤
                    </div>

                    <button
                      onClick={goToNextPage}
                      disabled={currentPage >= 604}
                      className="flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2.5 rounded-2xl bg-[#1e4d3b] hover:bg-[#15382b] text-white font-bold text-xs sm:text-sm disabled:opacity-30 transition-all shadow-md cursor-pointer"
                      title="Page suivante"
                    >
                      <span>Page Suiv. ({currentPage < 604 ? currentPage + 1 : 604})</span>
                      <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                  </div>

                  {/* Single Mushaf Page Frame */}
                  <div
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                    className="w-full rounded-[2rem] sm:rounded-[2.5rem] border-[10px] sm:border-[18px] border-[#1e4d3b] bg-[#FAF6ED] p-2.5 sm:p-6 shadow-2xl relative ring-4 ring-[#c5a059]/70 overflow-hidden min-h-[750px] sm:min-h-[920px] flex flex-col justify-between"
                  >
                    {/* Inner Gold Frame */}
                    <div className="border-2 border-[#c5a059]/60 rounded-xl sm:rounded-2xl p-4 sm:p-10 md:p-14 bg-[#FAF6ED] relative shadow-inner flex-1 flex flex-col justify-between">
                      {/* Top Header inside Mushaf page (Surah Name Right, Juz Name Left) */}
                      <div className="flex items-center justify-between border-b-2 border-[#c5a059]/40 pb-3 mb-6 font-arabic text-xs sm:text-sm font-bold text-[#1e4d3b]">
                        <div className="bg-[#1e4d3b]/10 border border-[#c5a059]/50 px-3 py-1 rounded-lg">
                          {currentSurahsOnPage.map((s) => formatSurahTitleArabic(s.nameArabic)).join(' - ')}
                        </div>
                        <div className="bg-[#1e4d3b]/10 border border-[#c5a059]/50 px-3 py-1 rounded-lg">
                          الجُزْءُ {toArabicDigits(currentJuz.juzNumber)}
                        </div>
                      </div>

                      {/* Page Arabic Verses Text Block */}
                      <div className="text-right dir-rtl leading-[2.6] sm:leading-[3.2] md:leading-[3.5] font-arabic text-stone-900 font-bold select-none text-2xl sm:text-3xl lg:text-4xl">
                        {pageVerses.map((verse, idx) => {
                          const isVerseActive = currentPlayingIndex === idx;
                          const isNewSurahStart = verse.numberInSurah === 1;

                          return (
                            <React.Fragment key={`${verse.surahNumber}:${verse.numberInSurah}`}>
                              {/* Render Surah Cartouche / Header if a new surah starts on this page */}
                              {isNewSurahStart && (
                                <div className="my-6 text-center bg-gradient-to-r from-[#1e4d3b]/10 via-[#c5a059]/30 to-[#1e4d3b]/10 border-2 border-[#c5a059] py-3.5 px-4 rounded-xl shadow-sm">
                                  <h3 className="text-xl sm:text-2xl font-bold text-[#1e4d3b] font-arabic">
                                    ﴿ {formatSurahTitleArabic(verse.surahNameArabic)} ﴾
                                  </h3>
                                  {verse.surahNumber !== 9 && verse.surahNumber !== 1 && (
                                    <p className="text-2xl sm:text-3xl font-arabic font-bold text-[#1e4d3b] mt-2">
                                      بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                                    </p>
                                  )}
                                </div>
                              )}

                              {/* Verse Text with End Ornament ﴿١﴾ in Eastern Arabic numerals */}
                              <span
                                onClick={() => playVerseAtIndex(idx)}
                                className={`inline cursor-pointer transition-colors px-1 py-0.5 rounded-lg ${
                                  isVerseActive
                                    ? 'bg-amber-300 text-teal-950 font-extrabold underline decoration-amber-500 decoration-4'
                                    : 'hover:bg-amber-400/20'
                                }`}
                                title={`Verset ${verse.numberInSurah} (Sourate ${verse.surahNameFrench}) - Page ${currentPage}`}
                              >
                                {stripBismillahFromVerse(verse.arabicText, verse.surahNumber, verse.numberInSurah)}{' '}
                                <span className="inline-block px-1.5 py-0.5 text-[#b47a29] font-extrabold text-xl sm:text-2xl font-arabic">
                                  ﴿{toArabicDigits(verse.numberInSurah)}﴾
                                </span>{' '}
                              </span>
                            </React.Fragment>
                          );
                        })}
                      </div>

                      {/* Bottom Mushaf Page Footer (Page number in Eastern Arabic numerals e.g. – ٣٥٥ –) */}
                      <div className="mt-8 pt-4 border-t-2 border-[#c5a059]/40 text-center font-arabic font-bold text-lg sm:text-xl text-[#1e4d3b]">
                        – {toArabicDigits(currentPage)} –
                      </div>
                    </div>
                  </div>

                  {/* Bottom Navigation Bar for Page Turning */}
                  <div className="flex items-center justify-between gap-2 pt-2 px-1">
                    <button
                      onClick={goToPrevPage}
                      disabled={currentPage <= 1}
                      className="flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-3 rounded-2xl bg-[#1e4d3b] hover:bg-[#15382b] text-white font-bold text-xs sm:text-sm disabled:opacity-30 transition-all shadow-md cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                      <span>Page Précédente ({currentPage > 1 ? currentPage - 1 : 1})</span>
                    </button>

                    <div className="text-[11px] sm:text-xs text-stone-500 font-semibold text-center hidden sm:block">
                      Glissez sur l'écran ou utilisez les flèches pour tourner les pages
                    </div>

                    <button
                      onClick={goToNextPage}
                      disabled={currentPage >= 604}
                      className="flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-3 rounded-2xl bg-[#1e4d3b] hover:bg-[#15382b] text-white font-bold text-xs sm:text-sm disabled:opacity-30 transition-all shadow-md cursor-pointer"
                    >
                      <span>Page Suivante ({currentPage < 604 ? currentPage + 1 : 604})</span>
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ) : (
                /* Mode 2: Detailed Verse Cards Layout */
                <div className="space-y-4">
                  {pageVerses.map((verse, index) => {
                    const isVerseActive = currentPlayingIndex === index;
                    return (
                      <div
                        key={`card-${verse.surahNumber}-${verse.numberInSurah}`}
                        className={`p-6 rounded-3xl border transition-all space-y-4 ${
                          isVerseActive
                            ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-400/50 shadow-md'
                            : 'bg-white border-stone-200/90 hover:border-teal-500/60 shadow-sm'
                        }`}
                      >
                        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                          <span className="w-8 h-8 rounded-full bg-teal-50 border border-teal-200 text-teal-900 text-xs font-bold flex items-center justify-center">
                            {verse.numberInSurah}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-stone-500 font-bold">{verse.surahNameFrench}</span>
                            <button
                              onClick={() => playVerseAtIndex(index)}
                              className="px-3 py-1 bg-amber-400 text-teal-950 rounded-xl text-xs font-bold hover:bg-amber-300 flex items-center gap-1"
                            >
                              <Play className="w-3.5 h-3.5 fill-current" />
                              <span>{isVerseActive && isPlaying ? 'En cours' : 'Écouter'}</span>
                            </button>
                          </div>
                        </div>

                        <div className="text-right dir-rtl py-2">
                          <p className={`font-arabic text-teal-950 font-bold ${getArabicFontSizeClass()}`}>
                            {stripBismillahFromVerse(verse.arabicText, verse.surahNumber, verse.numberInSurah)} ﴿{verse.numberInSurah}﴾
                          </p>
                        </div>

                        {showPageTransliteration && verse.transliteration && (
                          <p className="text-xs text-teal-800 italic bg-teal-50 p-3 rounded-2xl">
                            {verse.transliteration}
                          </p>
                        )}
                        {showPageTranslation && verse.frenchTranslation && (
                          <p className="text-sm text-stone-700 leading-relaxed font-sans border-t border-stone-100 pt-3">
                            {verse.frenchTranslation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* MODE 2: 114 SURAHS INDEX & READER */}
      {activeReadingMode === 'surahs' && (
        <div className="space-y-6">
          {selectedSurahNumber === null ? (
            <div className="space-y-6">
              {/* Directory Filter Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-stone-200 shadow-xs flex-wrap">
                  <button
                    onClick={() => {
                      setSurahViewMode('all');
                      setRevelationFilter('all');
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      surahViewMode === 'all' && revelationFilter === 'all'
                        ? 'bg-teal-900 text-white shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    Toutes les 114 Sourates
                  </button>
                  <button
                    onClick={() => {
                      setSurahViewMode('all');
                      setRevelationFilter('Meccan');
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      surahViewMode === 'all' && revelationFilter === 'Meccan'
                        ? 'bg-teal-900 text-white shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    Mecquoises (86)
                  </button>
                  <button
                    onClick={() => {
                      setSurahViewMode('all');
                      setRevelationFilter('Medinan');
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      surahViewMode === 'all' && revelationFilter === 'Medinan'
                        ? 'bg-teal-900 text-white shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    Médinoises (28)
                  </button>
                  <button
                    onClick={() => setSurahViewMode('favorites')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      surahViewMode === 'favorites'
                        ? 'bg-teal-900 text-amber-300 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    <Heart className="w-3.5 h-3.5 fill-current text-amber-400" />
                    <span>Préférées ({bookmarkedSurahs.length})</span>
                  </button>
                </div>

                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-stone-400 absolute left-4 top-3.5" />
                  <input
                    type="text"
                    placeholder="Rechercher sourate (ex: Ya-Sin, 36...)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-white border border-stone-200 rounded-2xl text-stone-900 text-sm focus:outline-none focus:border-teal-600 font-medium shadow-xs"
                  />
                </div>
              </div>

              {/* 114 Surahs Directory Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredSurahs.map((surah) => {
                  const isFav = bookmarkedSurahs.includes(surah.number);
                  return (
                    <div
                      key={surah.number}
                      onClick={() => setSelectedSurahNumber(surah.number)}
                      className="flex items-center justify-between p-5 rounded-3xl bg-white border border-stone-200/90 hover:border-teal-600 hover:shadow-md transition-all cursor-pointer group relative"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-200/80 flex items-center justify-center font-bold text-teal-900 text-sm group-hover:bg-teal-900 group-hover:text-white transition-all shadow-xs shrink-0">
                          {surah.number}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-serif font-bold text-stone-900 text-base group-hover:text-teal-900 transition-colors">
                              {surah.nameFrench}
                            </h3>
                          </div>
                          <p className="text-xs text-stone-500 mt-0.5 font-medium">
                            {surah.versesCount} versets • Page {surah.startPage}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setCurrentPage(surah.startPage);
                            setActiveReadingMode('pages');
                          }}
                          className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200 rounded-xl text-[11px] font-bold transition-colors"
                          title={`Ouvrir la Page ${surah.startPage} dans le Mushaf`}
                        >
                          Page {surah.startPage}
                        </button>

                        <button
                          onClick={(e) => toggleSurahBookmark(surah.number, e)}
                          className={`p-2 rounded-xl border transition-colors ${
                            isFav
                              ? 'bg-amber-100 border-amber-300 text-amber-700'
                              : 'bg-stone-50 border-stone-200 text-stone-400 hover:text-stone-700'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${isFav ? 'fill-amber-500 text-amber-600' : ''}`} />
                        </button>

                        <span className="font-arabic text-2xl font-bold text-teal-900 group-hover:text-amber-600 transition-colors">
                          {surah.nameArabic}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Selected Surah Detail Reader */
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-white rounded-3xl border border-stone-200 shadow-xs">
                <button
                  onClick={() => {
                    setSelectedSurahNumber(null);
                    stopAudio();
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Retour aux 114 Sourates</span>
                </button>

                <div className="text-center">
                  <h2 className="text-xl font-serif font-bold text-stone-900">
                    {selectedSurahInfo?.nameFrench} ({selectedSurahInfo?.nameArabic})
                  </h2>
                  <p className="text-xs text-stone-500 font-medium">
                    Sourate N°{selectedSurahInfo?.number} • {selectedSurahInfo?.versesCount} versets • Commence à la Page {selectedSurahInfo?.startPage}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleShareSurah}
                    className="px-3 py-2 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                    title="Partager cette sourate"
                  >
                    <Share2 className="w-3.5 h-3.5 text-amber-800" />
                    <span className="hidden sm:inline">Partager</span>
                  </button>

                  <button
                    onClick={() => {
                      if (selectedSurahInfo) {
                        setCurrentPage(selectedSurahInfo.startPage);
                        setActiveReadingMode('pages');
                      }
                    }}
                    className="px-4 py-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-teal-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <span>Lire en Mode Page ({selectedSurahInfo?.startPage})</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Surah Verses List */}
              {isLoadingSurahVerses ? (
                <div className="py-20 text-center bg-white rounded-3xl border border-stone-200 space-y-3">
                  <div className="w-8 h-8 border-2 border-teal-700 border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-stone-600 text-sm font-semibold">Chargement des versets...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Surah Bismillah Banner */}
                  {selectedSurahNumber !== 9 && selectedSurahNumber !== 1 && (
                    <div className="py-6 px-4 bg-gradient-to-r from-amber-500/10 via-amber-400/20 to-amber-500/10 border-y-2 border-amber-500/30 rounded-3xl text-center shadow-xs my-4">
                      <p className="text-2xl sm:text-3xl font-arabic font-bold text-amber-950">
                        بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                      </p>
                    </div>
                  )}

                  {surahVerses.map((v, idx) => (
                    <div key={v.numberInSurah} className="p-6 bg-white rounded-3xl border border-stone-200 space-y-3">
                      <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                        <span className="w-8 h-8 rounded-full bg-teal-50 text-teal-900 text-xs font-bold flex items-center justify-center">
                          {v.numberInSurah}
                        </span>
                        <button
                          onClick={() => playVerseAtIndex(idx)}
                          className="px-3 py-1 bg-teal-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>Écouter</span>
                        </button>
                      </div>

                      <div className="text-right dir-rtl py-2">
                        <p className={`font-arabic text-teal-950 font-bold ${getArabicFontSizeClass()}`}>
                          {stripBismillahFromVerse(v.arabicText, selectedSurahNumber || 1, v.numberInSurah)} ﴿{v.numberInSurah}﴾
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* MODE 3: RECHERCHE DYNAMIQUE DE VERSETS */}
      {activeReadingMode === 'search' && (
        <div className="space-y-6">
          {/* Search Header Bar */}
          <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-stone-200 shadow-sm space-y-6">
            <div className="max-w-3xl mx-auto text-center space-y-2">
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 flex items-center justify-center gap-2">
                <Search className="w-7 h-7 text-amber-500" />
                <span>Recherche Avancée dans les Versets du Coran</span>
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 font-medium">
                Recherchez par mots-clés (français ou arabe) ou par référence directe (ex: <code className="bg-stone-100 text-teal-900 px-1.5 py-0.5 rounded font-bold">2:255</code> pour Ayat al-Kursi, <code className="bg-stone-100 text-teal-900 px-1.5 py-0.5 rounded font-bold">36:1</code> pour Yasin, ou <code className="bg-stone-100 text-teal-900 px-1.5 py-0.5 rounded font-bold">paradis</code>).
              </p>
            </div>

            {/* Main Search Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleExecuteVerseSearch();
              }}
              className="max-w-2xl mx-auto relative flex items-center gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-stone-400 absolute left-4 top-4" />
                <input
                  type="text"
                  placeholder="Tapez un mot-clé (ex: lumière, pardon, 2:255, الرحمة)..."
                  value={verseSearchInput}
                  onChange={(e) => setVerseSearchInput(e.target.value)}
                  className="w-full pl-12 pr-10 py-3.5 bg-stone-50 border-2 border-stone-200 focus:border-teal-700 rounded-2xl text-stone-900 text-base font-semibold focus:outline-none transition-colors"
                />
                {verseSearchInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setVerseSearchInput('');
                      setVerseSearchResults([]);
                      setHasSearchedVerses(false);
                    }}
                    className="absolute right-3 top-3.5 text-stone-400 hover:text-stone-700 p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            <button
                type="submit"
                disabled={isSearchingVerses || !verseSearchInput.trim()}
                className="px-6 py-3.5 bg-gradient-to-r from-teal-900 to-emerald-900 hover:from-teal-800 hover:to-emerald-800 text-white font-bold rounded-2xl text-sm transition-all shadow-md disabled:opacity-50 shrink-0"
              >
                {isSearchingVerses ? 'Recherche...' : 'Rechercher'}
              </button>
            </form>

            {/* Quick Suggestion Chips */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs">
              <span className="text-stone-500 font-bold">Recherches suggérées :</span>
              {[
                { label: 'Ayat al-Kursi (2:255)', query: '2:255' },
                { label: 'Sourate Yasin (36:1)', query: '36:1' },
                { label: 'Le Paradis', query: 'paradis' },
                { label: 'La Lumière', query: 'lumière' },
                { label: 'Le Pardon', query: 'pardon' },
                { label: 'La Prière', query: 'prière' },
                { label: 'الرحمة (Méricorde)', query: 'الرحمة' },
              ].map((chip) => (
                <button
                  key={chip.label}
                  onClick={() => handleExecuteVerseSearch(chip.query)}
                  className="px-3 py-1.5 bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-teal-950 border border-stone-200 hover:border-amber-300 rounded-xl font-medium transition-colors"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search Results Display Section */}
          {isSearchingVerses ? (
            <div className="py-20 text-center bg-white rounded-[2.5rem] border border-stone-200 space-y-3">
              <div className="w-10 h-10 border-3 border-teal-700 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-stone-700 font-serif font-bold text-base">
                Recherche dans l'ensemble des 6 236 versets du Coran...
              </p>
            </div>
          ) : hasSearchedVerses ? (
            verseSearchResults.length === 0 ? (
              <div className="py-16 text-center bg-white rounded-[2.5rem] border border-stone-200 p-8 space-y-3">
                <p className="text-xl font-serif font-bold text-stone-800">Aucun verset correspondant trouvé</p>
                <p className="text-sm text-stone-500 max-w-md mx-auto font-medium">
                  Essayez avec un autre mot-clé (ex: "paradis", "paix", "lumière", "pardon") ou une référence de verset comme <code className="bg-stone-100 px-1 py-0.5 rounded">2:255</code>.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-serif font-bold text-stone-600 px-2">
                  <span>{verseSearchResults.length} verset(s) trouvé(s)</span>
                  <span className="text-amber-800">Résultats ordonnés par pertinence</span>
                </div>

                <div className="space-y-4">
                  {verseSearchResults.map((match, idx) => (
                    <div
                      key={`search-${match.surahNumber}-${match.numberInSurah}-${idx}`}
                      className="p-6 sm:p-8 bg-white rounded-[2.5rem] border border-stone-200 shadow-sm hover:border-teal-600 transition-all space-y-4"
                    >
                      {/* Match Header */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
                        <div className="flex items-center gap-3">
                          <span className="px-3.5 py-1.5 rounded-2xl bg-teal-900 text-white font-serif font-bold text-xs">
                            Sourate {match.surahNameFrench} ({match.surahNumber}) • Verset {match.numberInSurah}
                          </span>
                          <span className="text-xs font-bold text-amber-800 bg-amber-50 px-3 py-1 rounded-xl border border-amber-200">
                            Page {match.page} (Juz {match.juz})
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setCurrentPage(match.page);
                              setActiveReadingMode('pages');
                            }}
                            className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-teal-950 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>Aller à la Page {match.page}</span>
                          </button>

                          <button
                            onClick={() => {
                              setSelectedSurahNumber(match.surahNumber);
                              setActiveReadingMode('surahs');
                            }}
                            className="px-3.5 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                          >
                            <span>Voir Sourate</span>
                          </button>
                        </div>
                      </div>

                      {/* Arabic Text */}
                      {match.arabicText && (
                        <div className="text-right dir-rtl py-2">
                          <p className={`font-arabic text-teal-950 font-bold ${getArabicFontSizeClass()}`}>
                            {match.arabicText} ﴿{match.numberInSurah}﴾
                          </p>
                        </div>
                      )}

                      {/* French Translation */}
                      {match.frenchTranslation && (
                        <p className="text-stone-800 text-sm sm:text-base leading-relaxed font-sans border-t border-stone-100 pt-3">
                          {match.frenchTranslation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )
          ) : null}
        </div>
      )}

      {/* MODE 4: DEDICATED STUDIO AUDIO CORANIQUE */}
      {activeReadingMode === 'audio' && (
        <div className="space-y-6">
          {/* Audio Header & Cheikh Selector Bar */}
          <div className="bg-gradient-to-r from-stone-900 via-teal-950 to-stone-900 text-white p-6 sm:p-8 rounded-[2.5rem] border border-stone-800 shadow-xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-stone-800 pb-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-amber-400/20 text-amber-300 border border-amber-400/40 text-xs font-bold rounded-full flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                    <span>Studio Audio Indépendant</span>
                  </span>
                  <span className="text-xs text-stone-400 font-medium">114 Sourates Audio HQ</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white flex items-center gap-3 pt-1">
                  <span>Écoute Récitations des Cheikhs</span>
                </h2>
                <p className="text-xs sm:text-sm text-stone-300 font-medium max-w-2xl">
                  Sélectionnez votre Cheikh récitateur préféré et écoutez les sourates du Coran en version audio complète ou par versets.
                </p>
              </div>

              {/* Active Reciter Chip + Change Button */}
              <div className="bg-stone-800/90 border border-stone-700 p-4 rounded-3xl flex items-center justify-between gap-4 shrink-0 shadow-md">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 to-amber-500 text-teal-950 flex items-center justify-center font-bold text-xl shadow-sm">
                    🎙️
                  </div>
                  <div>
                    <div className="text-xs text-stone-400 font-medium">Récitateur actif :</div>
                    <div className="font-serif font-bold text-white text-sm">{selectedReciter.nameFr}</div>
                    <div className="font-arabic text-amber-300 text-xs">{selectedReciter.nameAr}</div>
                  </div>
                </div>

                <button
                  onClick={() => setShowReciterModal(true)}
                  className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-teal-950 font-bold rounded-2xl text-xs transition-all shadow-sm flex items-center gap-1.5"
                >
                  <Users className="w-4 h-4" />
                  <span>Changer récitateur</span>
                </button>
              </div>
            </div>

            {/* Featured Main Audio Player Card */}
            <div className="bg-stone-900/90 border border-amber-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden">
              <div className="absolute right-0 top-0 transform translate-x-12 -translate-y-12 w-48 h-48 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />

              <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
                {/* Artwork */}
                <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 text-teal-950 flex flex-col items-center justify-center p-4 text-center shadow-lg border-2 border-amber-300/60 shrink-0">
                  <span className="font-arabic font-bold text-2xl sm:text-3xl drop-shadow-xs">القرآن الكريم</span>
                  <span className="text-xs font-serif font-bold text-teal-950 mt-1">Sourate {audioSurahInfo.number}</span>
                </div>

                {/* Track Details & Timeline */}
                <div className="flex-1 w-full space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-800 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-lg bg-teal-900/80 text-teal-200 text-xs font-bold border border-teal-700/60">
                          N° {audioSurahInfo.number}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-lg bg-stone-800 text-stone-300 text-xs font-medium border border-stone-700">
                          {audioSurahInfo.revelationType === 'Meccan' ? '🕋 Mecquoise' : '🕌 Médinoise'} • {audioSurahInfo.versesCount} versets
                        </span>
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white mt-1">
                        Sourate {audioSurahInfo.nameFrench} <span className="font-arabic text-amber-300 text-2xl sm:text-3xl font-normal ml-2">({audioSurahInfo.nameArabic})</span>
                      </h3>
                    </div>

                    <a
                      href={`https://cdn.islamic.network/quran/audio-surah/128/${selectedReciter.identifier}/${audioSurahInfo.number}.mp3`}
                      download={`Sourate_${audioSurahInfo.number}_${audioSurahInfo.nameFrench}.mp3`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white rounded-xl text-xs font-semibold border border-stone-700 transition-colors flex items-center gap-1.5"
                      title="Télécharger le fichier MP3 de cette sourate"
                    >
                      <Download className="w-4 h-4 text-amber-400" />
                      <span className="hidden sm:inline">Télécharger MP3</span>
                    </a>
                  </div>

                  {/* Seek Bar Slider */}
                  <div className="space-y-1.5">
                    <input
                      type="range"
                      min="0"
                      max={duration || 100}
                      step="0.1"
                      value={currentTime || 0}
                      onChange={handleSeekAudioTime}
                      className="w-full h-2 bg-stone-800 rounded-lg appearance-none cursor-pointer accent-amber-400 focus:outline-none"
                    />
                    <div className="flex justify-between text-xs font-mono font-medium text-stone-400">
                      <span>{formatAudioTime(currentTime)}</span>
                      <span>{formatAudioTime(duration)}</span>
                    </div>
                  </div>

                  {/* Playback Controls Row */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => playFullSurah(Math.max(1, audioSurahNumber - 1))}
                        disabled={audioSurahNumber === 1}
                        className="p-3 rounded-2xl bg-stone-800 hover:bg-stone-700 text-stone-300 disabled:opacity-30 border border-stone-700 transition-colors"
                        title="Sourate précédente"
                      >
                        <SkipBack className="w-5 h-5" />
                      </button>

                      <button
                        onClick={() => {
                          if (isFullSurahPlaying) {
                            togglePlayPause();
                          } else {
                            playFullSurah(audioSurahNumber);
                          }
                        }}
                        className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-teal-950 font-serif font-bold text-base shadow-lg transition-all scale-[1.02] active:scale-95 flex items-center gap-2"
                      >
                        {isPlaying && isFullSurahPlaying ? (
                          <>
                            <Pause className="w-6 h-6 fill-current" />
                            <span>Pause</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-6 h-6 fill-current" />
                            <span>Écouter Sourate {audioSurahInfo.number}</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => playFullSurah(Math.min(114, audioSurahNumber + 1))}
                        disabled={audioSurahNumber === 114}
                        className="p-3 rounded-2xl bg-stone-800 hover:bg-stone-700 text-stone-300 disabled:opacity-30 border border-stone-700 transition-colors"
                        title="Sourate suivante"
                      >
                        <SkipForward className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Speed & Repeat Options */}
                    <div className="flex items-center gap-3 text-xs">
                      {/* Repeat Mode Toggle */}
                      <button
                        onClick={() => {
                          if (audioRepeatMode === 'none') setAudioRepeatMode('one');
                          else if (audioRepeatMode === 'one') setAudioRepeatMode('all');
                          else setAudioRepeatMode('none');
                        }}
                        className={`px-3 py-2 rounded-xl font-bold border flex items-center gap-1.5 transition-colors ${
                          audioRepeatMode !== 'none'
                            ? 'bg-amber-400/20 text-amber-300 border-amber-400/50'
                            : 'bg-stone-800 text-stone-400 border-stone-700 hover:text-stone-200'
                        }`}
                        title="Mode de répétition audio"
                      >
                        <span>Répétition : {audioRepeatMode === 'none' ? 'Désactivée' : audioRepeatMode === 'one' ? 'Cette sourate' : 'Tout enchaîner'}</span>
                      </button>

                      {/* Speed Selector */}
                      <select
                        value={playbackSpeed}
                        onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                        className="bg-stone-800 text-stone-300 border border-stone-700 rounded-xl px-2.5 py-2 font-bold focus:outline-none text-xs"
                      >
                        <option value={0.75}>0.75x</option>
                        <option value={1.0}>1.0x (Normal)</option>
                        <option value={1.25}>1.25x</option>
                        <option value={1.5}>1.5x</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Audio Catalog & Directory for all 114 Surahs */}
          <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-stone-200 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-4">
              <div>
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 flex items-center gap-2">
                  <Radio className="w-5 h-5 text-amber-500" />
                  <span>Catalogue Audio des 114 Sourates</span>
                </h3>
                <p className="text-xs text-stone-500 font-medium">
                  Cliquez sur n'importe quelle sourate pour lancer l'écoute instantanée avec Cheikh {selectedReciter.nameFr}
                </p>
              </div>

              {/* Audio Directory Search Bar */}
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  placeholder="Rechercher une sourate à écouter..."
                  value={audioSearchInput}
                  onChange={(e) => setAudioSearchInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 text-xs font-semibold focus:outline-none focus:border-teal-700"
                />
                {audioSearchInput && (
                  <button
                    onClick={() => setAudioSearchInput('')}
                    className="absolute right-3 top-3 text-stone-400 hover:text-stone-700 p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Filter Category Tabs */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {[
                { id: 'all', label: 'Toutes les 114 Sourates' },
                { id: 'favorites', label: `❤️ Mes Favoris (${bookmarkedSurahs.length})` },
                { id: 'Meccan', label: '🕋 Sourates Mecquoises' },
                { id: 'Medinan', label: '🕌 Sourates Médinoises' },
                { id: 'juz_amma', label: '✨ Juz \'Amma (78-114)' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setAudioFilter(tab.id as any)}
                  className={`px-4 py-2 rounded-xl font-bold transition-all ${
                    audioFilter === tab.id
                      ? 'bg-teal-900 text-white shadow-sm'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200 hover:text-stone-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* 114 Audio Surah Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredAudioSurahs.map((surah) => {
                const isCurrent = audioSurahNumber === surah.number && isFullSurahPlaying;
                const isFav = bookmarkedSurahs.includes(surah.number);

                return (
                  <div
                    key={`audio-surah-${surah.number}`}
                    className={`p-5 rounded-3xl border transition-all space-y-3 flex flex-col justify-between ${
                      isCurrent
                        ? 'bg-amber-500/10 border-amber-400/80 shadow-md ring-2 ring-amber-400/40'
                        : 'bg-stone-50/70 hover:bg-white border-stone-200/90 hover:border-amber-300 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-teal-950 text-amber-400 flex items-center justify-center font-serif font-bold text-sm shrink-0 border border-teal-800">
                          {surah.number}
                        </div>
                        <div>
                          <h4 className="font-serif font-bold text-stone-900 text-sm">
                            {surah.nameFrench}
                          </h4>
                          <span className="text-[11px] text-stone-500 font-medium">
                            {surah.revelationType === 'Meccan' ? 'Mecquoise' : 'Médinoise'} • {surah.versesCount} v.
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={(e) => toggleSurahBookmark(surah.number, e)}
                        className={`p-1.5 rounded-xl text-stone-400 hover:text-red-500 transition-colors ${
                          isFav ? 'text-red-500' : ''
                        }`}
                        title="Ajouter aux favoris"
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-current text-red-500' : ''}`} />
                      </button>
                    </div>

                    <div className="text-right dir-rtl">
                      <span className="font-arabic font-bold text-xl text-teal-950">
                        {surah.nameArabic}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-stone-200/70 flex items-center justify-between gap-2">
                      <button
                        onClick={() => {
                          setAudioSurahNumber(surah.number);
                          playFullSurah(surah.number);
                        }}
                        className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                          isCurrent && isPlaying
                            ? 'bg-amber-400 text-teal-950 shadow-xs'
                            : 'bg-teal-900 hover:bg-teal-800 text-white'
                        }`}
                      >
                        {isCurrent && isPlaying ? (
                          <>
                            <Pause className="w-3.5 h-3.5 fill-current" />
                            <span>En cours d'écoute...</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Écouter la Sourate</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Persistent Audio Sticky Player Bar */}
      {(currentPlayingIndex !== null || isFullSurahPlaying) && (
        <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-8 md:w-[540px] bg-stone-900 text-white p-4 sm:p-5 rounded-[2rem] shadow-2xl border border-stone-700 z-50 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 to-amber-500 text-teal-950 flex items-center justify-center font-bold text-xl shrink-0 shadow-sm">
                🎙️
              </div>
              <div className="truncate">
                <div className="text-xs text-amber-300 font-bold truncate flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse shrink-0" />
                  <span className="truncate">
                    {isFullSurahPlaying
                      ? `Sourate ${audioSurahInfo.nameFrench} (${audioSurahInfo.nameArabic})`
                      : activeReadingMode === 'pages'
                      ? `Page ${currentPage}`
                      : selectedSurahInfo?.nameFrench}
                  </span>
                </div>
                <div className="text-[11px] text-stone-300 font-medium truncate">
                  Cheikh {selectedReciter.nameFr}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => {
                  if (isFullSurahPlaying) {
                    playFullSurah(Math.max(1, audioSurahNumber - 1));
                  } else if (currentPlayingIndex !== null) {
                    playVerseAtIndex(currentPlayingIndex - 1);
                  }
                }}
                disabled={isFullSurahPlaying ? audioSurahNumber === 1 : currentPlayingIndex === 0}
                className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 disabled:opacity-30"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              <button
                onClick={togglePlayPause}
                className="p-3 rounded-2xl bg-amber-400 text-teal-950 hover:bg-amber-300 font-bold shadow-sm"
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
              </button>

              <button
                onClick={() => {
                  if (isFullSurahPlaying) {
                    playFullSurah(Math.min(114, audioSurahNumber + 1));
                  } else if (currentPlayingIndex !== null) {
                    playVerseAtIndex(currentPlayingIndex + 1);
                  }
                }}
                disabled={isFullSurahPlaying ? audioSurahNumber === 114 : false}
                className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300"
              >
                <SkipForward className="w-4 h-4" />
              </button>

              <button
                onClick={() => setActiveReadingMode('audio')}
                className="px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs transition-colors flex items-center gap-1 ml-1"
                title="Ouvrir le Studio Audio"
              >
                <Radio className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Studio</span>
              </button>

              <button
                onClick={stopAudio}
                className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-stone-100 ml-1"
                title="Fermer le lecteur"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mini progress line & seek timer */}
          {duration > 0 && (
            <div className="space-y-1 pt-1 border-t border-stone-800">
              <input
                type="range"
                min="0"
                max={duration}
                step="0.1"
                value={currentTime || 0}
                onChange={handleSeekAudioTime}
                className="w-full h-1.5 bg-stone-800 rounded-lg appearance-none cursor-pointer accent-amber-400 focus:outline-none"
              />
              <div className="flex justify-between text-[10px] font-mono text-stone-400">
                <span>{formatAudioTime(currentTime)}</span>
                <span>{formatAudioTime(duration)}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Reciter Selection Modal */}
      {showReciterModal && (
        <div className="fixed inset-0 bg-stone-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-6 sm:p-8 max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl border border-stone-200 space-y-6">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div>
                <h3 className="font-serif font-bold text-stone-900 text-xl flex items-center gap-2">
                  <Users className="w-5 h-5 text-teal-700" />
                  Choisir un Cheikh Récitateur
                </h3>
                <p className="text-xs text-stone-500 font-medium mt-0.5">
                  {RECITERS_LIST.length} grands récitateurs du Saint Coran
                </p>
              </div>
              <button
                onClick={() => setShowReciterModal(false)}
                className="p-2 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-4 top-3.5" />
              <input
                type="text"
                placeholder="Rechercher un Cheikh (ex: Sudais, Alafasy, Maher...)"
                value={reciterSearchQuery}
                onChange={(e) => setReciterSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl text-stone-900 text-sm focus:outline-none focus:border-teal-600 font-medium"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredReciters.map((reciter) => {
                const isSelected = reciter.id === selectedReciterId;
                return (
                  <button
                    key={reciter.id}
                    onClick={() => handleSelectReciter(reciter.id)}
                    className={`p-4 rounded-3xl border text-left transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-teal-900 border-teal-800 text-white shadow-md'
                        : 'bg-stone-50 border-stone-200/90 hover:border-teal-600 text-stone-900'
                    }`}
                  >
                    <div>
                      <div className="font-serif font-bold text-sm">{reciter.nameFr}</div>
                      <div className={`font-arabic text-sm mt-0.5 ${isSelected ? 'text-amber-300' : 'text-teal-900 font-bold'}`}>
                        {reciter.nameAr}
                      </div>
                      {reciter.subtext && (
                        <div className={`text-[11px] mt-1 ${isSelected ? 'text-teal-200' : 'text-stone-500'}`}>
                          {reciter.subtext}
                        </div>
                      )}
                    </div>
                    {isSelected && (
                      <div className="w-8 h-8 rounded-full bg-amber-400 text-teal-950 flex items-center justify-center font-bold">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};  
