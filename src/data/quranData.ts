import { QuranVerse, QuranPageVerse, SurahInfo, Reciter, JuzInfo, QuranSearchMatch } from '../types';

export const RECITERS_LIST: Reciter[] = [
  { id: 'alafasy', nameFr: 'Mishary Rashid Alafasy', nameAr: 'مشاري راشد العفاسي', identifier: 'ar.alafasy', subtext: 'Koweït' },
  { id: 'sudais', nameFr: 'Abdul Rahman Al-Sudais', nameAr: 'عبد الرحمن السديس', identifier: 'ar.abdurrahmaansudais', subtext: 'Imam Haram Makkah' },
  { id: 'maher', nameFr: 'Maher Al-Muaiqly', nameAr: 'ماهر المعيقلي', identifier: 'ar.mahermuaiqly', subtext: 'Imam Haram Makkah' },
  { id: 'ghamdi', nameFr: 'Saad Al-Ghamdi', nameAr: 'سعد الغامدي', identifier: 'ar.ghamadi', subtext: 'Arabie Saoudite' },
  { id: 'shatri', nameFr: 'Abu Bakr Al-Shatri', nameAr: 'أبو بكر الشاطري', identifier: 'ar.shaatree', subtext: 'Jeddah' },
  { id: 'dosari', nameFr: 'Yasser Al-Dosari', nameAr: 'ياسر الدوسري', identifier: 'ar.yasserdussary', subtext: 'Imam Haram Makkah' },
  { id: 'shuraim', nameFr: 'Saud Al-Shuraim', nameAr: 'سعود الشريم', identifier: 'ar.saoodshuraym', subtext: 'Imam Makkah' },
  { id: 'husary', nameFr: 'Mahmoud Khalil Al-Husary (Murattal)', nameAr: 'محمود خليل الحصري (مرتل)', identifier: 'ar.husary', subtext: 'Égypte' },
  { id: 'husary_mujawwad', nameFr: 'Mahmoud Khalil Al-Husary (Mujawwad)', nameAr: 'محمود خليل الحصري (مجود)', identifier: 'ar.husarymujawwad', subtext: 'Égypte' },
  { id: 'abdulbasit_murattal', nameFr: 'Abdul Samad (Murattal)', nameAr: 'عبد الباسط عبد الصمد (مرتل)', identifier: 'ar.abdulbasitmurattal', subtext: 'Égypte' },
  { id: 'abdulbasit_mujawwad', nameFr: 'Abdul Samad (Mujawwad)', nameAr: 'عبد الباسط عبد الصمد (مجود)', identifier: 'ar.abdulbasitmujawwad', subtext: 'Égypte' },
  { id: 'minshawi', nameFr: 'Mohamed Siddiq El-Minshawi (Murattal)', nameAr: 'محمد صديق المنشاوي (مرتل)', identifier: 'ar.minshawi', subtext: 'Égypte' },
  { id: 'minshawi_mujawwad', nameFr: 'Mohamed Siddiq El-Minshawi (Mujawwad)', nameAr: 'محمد صديق المنشاوي (مجود)', identifier: 'ar.minshawimujawwad', subtext: 'Égypte' },
  { id: 'ajamy', nameFr: 'Ahmed Al-Ajamy', nameAr: 'أحمد بن علي العجمي', identifier: 'ar.ahmedajamy', subtext: 'Arabie Saoudite' },
  { id: 'hudhaify', nameFr: 'Ali Al-Hudhaify', nameAr: 'علي الحذيفي', identifier: 'ar.hudhaify', subtext: 'Imam Médine' },
  { id: 'qatami', nameFr: 'Nasser Al-Qatami', nameAr: 'ناصر القطامي', identifier: 'ar.nasserqatami', subtext: 'Riyadh' },
  { id: 'rifai', nameFr: 'Hani Ar-Rifai', nameAr: 'هاني الرفاعي', identifier: 'ar.hanirifai', subtext: 'Jeddah' },
  { id: 'fares_abbad', nameFr: 'Fares Abbad', nameAr: 'فارس عباد', identifier: 'ar.faresabbad', subtext: 'Yémen' },
  { id: 'khalifa_tunaiji', nameFr: 'Khalifa Al-Tunaiji', nameAr: 'خليفة التنوجي', identifier: 'ar.khalfaaltunaiji', subtext: 'Émirats Arabes Unis' },
  { id: 'abdullah_basfar', nameFr: 'Abdullah Basfar', nameAr: 'عبد الله بصفر', identifier: 'ar.abdullahbasfar', subtext: 'Jeddah' },
  { id: 'ibrahim_akhdar', nameFr: 'Ibrahim Al-Akhdar', nameAr: 'إبراهيم الأخضر', identifier: 'ar.ibrahimakhdar', subtext: 'Médine' },
  { id: 'muhammad_ayyub', nameFr: 'Muhammad Ayyub', nameAr: 'محمد أيوب', identifier: 'ar.muhammadayyoub', subtext: 'Imam Médine' },
  { id: 'muhammad_jibreel', nameFr: 'Muhammad Jibreel', nameAr: 'محمد جبريل', identifier: 'ar.muhammadjibreel', subtext: 'Égypte' },
  { id: 'parhizgar', nameFr: 'Shahriar Parhizgar', nameAr: 'شهريار پرهيزكار', identifier: 'ar.parhizgar', subtext: 'Iran' },
  { id: 'luhaidan', nameFr: 'Muhammad Al-Luhaidan', nameAr: 'محمد اللحيدان', identifier: 'ar.muhammadalluhaidan', subtext: 'Riyadh' },
];

export const JUZ_LIST: JuzInfo[] = [
  { juzNumber: 1, nameArabic: 'الجزء الأول', nameFrench: 'Juz 1 (Page 1)', startPage: 1 },
  { juzNumber: 2, nameArabic: 'الجزء الثاني', nameFrench: 'Juz 2 (Page 22)', startPage: 22 },
  { juzNumber: 3, nameArabic: 'الجزء الثالث', nameFrench: 'Juz 3 (Page 42)', startPage: 42 },
  { juzNumber: 4, nameArabic: 'الجزء الرابع', nameFrench: 'Juz 4 (Page 62)', startPage: 62 },
  { juzNumber: 5, nameArabic: 'الجزء الخامس', nameFrench: 'Juz 5 (Page 82)', startPage: 82 },
  { juzNumber: 6, nameArabic: 'الجزء السادس', nameFrench: 'Juz 6 (Page 102)', startPage: 102 },
  { juzNumber: 7, nameArabic: 'الجزء السابع', nameFrench: 'Juz 7 (Page 122)', startPage: 122 },
  { juzNumber: 8, nameArabic: 'الجزء الثامن', nameFrench: 'Juz 8 (Page 142)', startPage: 142 },
  { juzNumber: 9, nameArabic: 'الجزء التاسع', nameFrench: 'Juz 9 (Page 162)', startPage: 162 },
  { juzNumber: 10, nameArabic: 'الجزء العاشر', nameFrench: 'Juz 10 (Page 182)', startPage: 182 },
  { juzNumber: 11, nameArabic: 'الجزء الحادي عشر', nameFrench: 'Juz 11 (Page 202)', startPage: 202 },
  { juzNumber: 12, nameArabic: 'الجزء الثاني عشر', nameFrench: 'Juz 12 (Page 222)', startPage: 222 },
  { juzNumber: 13, nameArabic: 'الجزء الثالث عشر', nameFrench: 'Juz 13 (Page 242)', startPage: 242 },
  { juzNumber: 14, nameArabic: 'الجزء الرابع عشر', nameFrench: 'Juz 14 (Page 262)', startPage: 262 },
  { juzNumber: 15, nameArabic: 'الجزء الخامس عشر', nameFrench: 'Juz 15 (Page 282)', startPage: 282 },
  { juzNumber: 16, nameArabic: 'الجزء السادس عشر', nameFrench: 'Juz 16 (Page 302)', startPage: 302 },
  { juzNumber: 17, nameArabic: 'الجزء السابع عشر', nameFrench: 'Juz 17 (Page 322)', startPage: 322 },
  { juzNumber: 18, nameArabic: 'الجزء الثامن عشر', nameFrench: 'Juz 18 (Page 342)', startPage: 342 },
  { juzNumber: 19, nameArabic: 'الجزء التاسع عشر', nameFrench: 'Juz 19 (Page 362)', startPage: 362 },
  { juzNumber: 20, nameArabic: 'الجزء العشرون', nameFrench: 'Juz 20 (Page 382)', startPage: 382 },
  { juzNumber: 21, nameArabic: 'الجزء الحادي والعشرون', nameFrench: 'Juz 21 (Page 402)', startPage: 402 },
  { juzNumber: 22, nameArabic: 'الجزء الثاني والعشرون', nameFrench: 'Juz 22 (Page 422)', startPage: 422 },
  { juzNumber: 23, nameArabic: 'الجزء الثالث والعشرون', nameFrench: 'Juz 23 (Page 442)', startPage: 442 },
  { juzNumber: 24, nameArabic: 'الجزء الرابع والعشرون', nameFrench: 'Juz 24 (Page 462)', startPage: 462 },
  { juzNumber: 25, nameArabic: 'الجزء الخامس والعشرون', nameFrench: 'Juz 25 (Page 482)', startPage: 482 },
  { juzNumber: 26, nameArabic: 'الجزء السادس والعشرون', nameFrench: 'Juz 26 (Page 502)', startPage: 502 },
  { juzNumber: 27, nameArabic: 'الجزء السابع والعشرون', nameFrench: 'Juz 27 (Page 522)', startPage: 522 },
  { juzNumber: 28, nameArabic: 'الجزء الثامن والعشرون', nameFrench: 'Juz 28 (Page 542)', startPage: 542 },
  { juzNumber: 29, nameArabic: 'الجزء التاسع والعشرون', nameFrench: 'Juz 29 (Page 562)', startPage: 562 },
  { juzNumber: 30, nameArabic: 'الجزء الثلاثون', nameFrench: 'Juz 30 (Page 582)', startPage: 582 },
];

export const SURAHS_LIST: SurahInfo[] = [
  { number: 1, nameArabic: 'الفاتحة', nameEnglish: 'Al-Fatiha', nameFrench: 'L\'Ouverture', versesCount: 7, revelationType: 'Meccan', startPage: 1 },
  { number: 2, nameArabic: 'البقرة', nameEnglish: 'Al-Baqarah', nameFrench: 'La Vache', versesCount: 286, revelationType: 'Medinan', startPage: 2 },
  { number: 3, nameArabic: 'آل عمران', nameEnglish: 'Ali \'Imran', nameFrench: 'La Famille d\'Imran', versesCount: 200, revelationType: 'Medinan', startPage: 50 },
  { number: 4, nameArabic: 'النساء', nameEnglish: 'An-Nisa', nameFrench: 'Les Femmes', versesCount: 176, revelationType: 'Medinan', startPage: 77 },
  { number: 5, nameArabic: 'المائدة', nameEnglish: 'Al-Ma\'idah', nameFrench: 'La Table Servie', versesCount: 120, revelationType: 'Medinan', startPage: 106 },
  { number: 6, nameArabic: 'الأنعام', nameEnglish: 'Al-An\'am', nameFrench: 'Les Bestiaux', versesCount: 165, revelationType: 'Meccan', startPage: 128 },
  { number: 7, nameArabic: 'الأعراف', nameEnglish: 'Al-A\'raf', nameFrench: 'Les Murailles', versesCount: 206, revelationType: 'Meccan', startPage: 151 },
  { number: 8, nameArabic: 'الأنفال', nameEnglish: 'Al-Anfal', nameFrench: 'Le Dépouille', versesCount: 75, revelationType: 'Medinan', startPage: 177 },
  { number: 9, nameArabic: 'التوبة', nameEnglish: 'At-Tawbah', nameFrench: 'Le Repentir', versesCount: 129, revelationType: 'Medinan', startPage: 187 },
  { number: 10, nameArabic: 'يونس', nameEnglish: 'Yunus', nameFrench: 'Jonas', versesCount: 109, revelationType: 'Meccan', startPage: 208 },
  { number: 11, nameArabic: 'هود', nameEnglish: 'Hud', nameFrench: 'Hud', versesCount: 123, revelationType: 'Meccan', startPage: 221 },
  { number: 12, nameArabic: 'يوسف', nameEnglish: 'Yusuf', nameFrench: 'Joseph', versesCount: 111, revelationType: 'Meccan', startPage: 235 },
  { number: 13, nameArabic: 'الرعد', nameEnglish: 'Ar-Ra\'d', nameFrench: 'Le Tonnerre', versesCount: 43, revelationType: 'Medinan', startPage: 249 },
  { number: 14, nameArabic: 'إبراهيم', nameEnglish: 'Ibrahim', nameFrench: 'Abraham', versesCount: 52, revelationType: 'Meccan', startPage: 255 },
  { number: 15, nameArabic: 'الحجر', nameEnglish: 'Al-Hijr', nameFrench: 'Al-Hijr', versesCount: 99, revelationType: 'Meccan', startPage: 262 },
  { number: 16, nameArabic: 'النحل', nameEnglish: 'An-Nahl', nameFrench: 'Les Abeilles', versesCount: 128, revelationType: 'Meccan', startPage: 267 },
  { number: 17, nameArabic: 'الإسراء', nameEnglish: 'Al-Isra', nameFrench: 'Le Voyage Nocturne', versesCount: 111, revelationType: 'Meccan', startPage: 282 },
  { number: 18, nameArabic: 'الكهف', nameEnglish: 'Al-Kahf', nameFrench: 'La Caverne', versesCount: 110, revelationType: 'Meccan', startPage: 293 },
  { number: 19, nameArabic: 'مريم', nameEnglish: 'Maryam', nameFrench: 'Marie', versesCount: 98, revelationType: 'Meccan', startPage: 305 },
  { number: 20, nameArabic: 'طه', nameEnglish: 'Ta-Ha', nameFrench: 'Ta-Ha', versesCount: 135, revelationType: 'Meccan', startPage: 312 },
  { number: 21, nameArabic: 'الأنبياء', nameEnglish: 'Al-Anbiya', nameFrench: 'Les Prophètes', versesCount: 112, revelationType: 'Meccan', startPage: 322 },
  { number: 22, nameArabic: 'الحج', nameEnglish: 'Al-Hajj', nameFrench: 'Le Pèlerinage', versesCount: 78, revelationType: 'Medinan', startPage: 332 },
  { number: 23, nameArabic: 'المؤمنون', nameEnglish: 'Al-Mu\'minun', nameFrench: 'Les Croyants', versesCount: 118, revelationType: 'Meccan', startPage: 342 },
  { number: 24, nameArabic: 'النور', nameEnglish: 'An-Nur', nameFrench: 'La Lumière', versesCount: 64, revelationType: 'Medinan', startPage: 350 },
  { number: 25, nameArabic: 'الفرقان', nameEnglish: 'Al-Furqan', nameFrench: 'Le Discernement', versesCount: 77, revelationType: 'Meccan', startPage: 359 },
  { number: 26, nameArabic: 'الشعراء', nameEnglish: 'Ash-Shu\'ara', nameFrench: 'Les Poètes', versesCount: 227, revelationType: 'Meccan', startPage: 367 },
  { number: 27, nameArabic: 'النمل', nameEnglish: 'An-Naml', nameFrench: 'Les Fourmis', versesCount: 93, revelationType: 'Meccan', startPage: 377 },
  { number: 28, nameArabic: 'القصص', nameEnglish: 'Al-Qasas', nameFrench: 'Le Récit', versesCount: 88, revelationType: 'Meccan', startPage: 385 },
  { number: 29, nameArabic: 'العنكبوت', nameEnglish: 'Al-\'Ankabut', nameFrench: 'L\'Araignée', versesCount: 69, revelationType: 'Meccan', startPage: 396 },
  { number: 30, nameArabic: 'الروم', nameEnglish: 'Ar-Rum', nameFrench: 'Les Romains', versesCount: 60, revelationType: 'Meccan', startPage: 404 },
  { number: 31, nameArabic: 'لقمان', nameEnglish: 'Luqman', nameFrench: 'Luqman', versesCount: 34, revelationType: 'Meccan', startPage: 411 },
  { number: 32, nameArabic: 'السجدة', nameEnglish: 'As-Sajdah', nameFrench: 'La Prosternation', versesCount: 30, revelationType: 'Meccan', startPage: 415 },
  { number: 33, nameArabic: 'الأحزاب', nameEnglish: 'Al-Ahzab', nameFrench: 'Les Coalisés', versesCount: 73, revelationType: 'Medinan', startPage: 418 },
  { number: 34, nameArabic: 'سبأ', nameEnglish: 'Saba', nameFrench: 'Saba', versesCount: 54, revelationType: 'Meccan', startPage: 428 },
  { number: 35, nameArabic: 'فاطر', nameEnglish: 'Fatir', nameFrench: 'Le Créateur', versesCount: 45, revelationType: 'Meccan', startPage: 434 },
  { number: 36, nameArabic: 'يس', nameEnglish: 'Ya-Sin', nameFrench: 'Ya-Sin', versesCount: 83, revelationType: 'Meccan', startPage: 440 },
  { number: 37, nameArabic: 'الصافات', nameEnglish: 'As-Saffat', nameFrench: 'Les Rangés', versesCount: 182, revelationType: 'Meccan', startPage: 446 },
  { number: 38, nameArabic: 'ص', nameEnglish: 'Sad', nameFrench: 'Sad', versesCount: 88, revelationType: 'Meccan', startPage: 453 },
  { number: 39, nameArabic: 'الزمر', nameEnglish: 'Az-Zumar', nameFrench: 'Les Groupes', versesCount: 75, revelationType: 'Meccan', startPage: 458 },
  { number: 40, nameArabic: 'غافر', nameEnglish: 'Ghafir', nameFrench: 'Le Pardonneur', versesCount: 85, revelationType: 'Meccan', startPage: 467 },
  { number: 41, nameArabic: 'فصلت', nameEnglish: 'Fussilat', nameFrench: 'Les Versets Détaillés', versesCount: 54, revelationType: 'Meccan', startPage: 477 },
  { number: 42, nameArabic: 'الشورى', nameEnglish: 'Ash-Shura', nameFrench: 'La Concertation', versesCount: 53, revelationType: 'Meccan', startPage: 483 },
  { number: 43, nameArabic: 'الزخرف', nameEnglish: 'Az-Zukhruf', nameFrench: 'L\'Ornement', versesCount: 89, revelationType: 'Meccan', startPage: 489 },
  { number: 44, nameArabic: 'الدخان', nameEnglish: 'Ad-Dukhan', nameFrench: 'La Fumée', versesCount: 59, revelationType: 'Meccan', startPage: 496 },
  { number: 45, nameArabic: 'الجاثية', nameEnglish: 'Al-Jathiyah', nameFrench: 'L\'Genouillée', versesCount: 37, revelationType: 'Meccan', startPage: 499 },
  { number: 46, nameArabic: 'الأحقاف', nameEnglish: 'Al-Ahqaf', nameFrench: 'Les Dunes', versesCount: 35, revelationType: 'Meccan', startPage: 502 },
  { number: 47, nameArabic: 'محمد', nameEnglish: 'Muhammad', nameFrench: 'Muhammad', versesCount: 38, revelationType: 'Medinan', startPage: 507 },
  { number: 48, nameArabic: 'الفتح', nameEnglish: 'Al-Fath', nameFrench: 'La Victoire Éclatante', versesCount: 29, revelationType: 'Medinan', startPage: 511 },
  { number: 49, nameArabic: 'الحجرات', nameEnglish: 'Al-Hujurat', nameFrench: 'Les Appartements', versesCount: 18, revelationType: 'Medinan', startPage: 515 },
  { number: 50, nameArabic: 'ق', nameEnglish: 'Qaf', nameFrench: 'Qaf', versesCount: 45, revelationType: 'Meccan', startPage: 518 },
  { number: 51, nameArabic: 'الذاريات', nameEnglish: 'Adh-Dhariyat', nameFrench: 'Qui Éparpillent', versesCount: 60, revelationType: 'Meccan', startPage: 520 },
  { number: 52, nameArabic: 'الطور', nameEnglish: 'At-Tur', nameFrench: 'Le Mont', versesCount: 49, revelationType: 'Meccan', startPage: 523 },
  { number: 53, nameArabic: 'النجم', nameEnglish: 'An-Najm', nameFrench: 'L\'Étoile', versesCount: 62, revelationType: 'Meccan', startPage: 526 },
  { number: 54, nameArabic: 'القمر', nameEnglish: 'Al-Qamar', nameFrench: 'La Lune', versesCount: 55, revelationType: 'Meccan', startPage: 528 },
  { number: 55, nameArabic: 'الرحمن', nameEnglish: 'Ar-Rahman', nameFrench: 'Le Tout Miséricordieux', versesCount: 78, revelationType: 'Medinan', startPage: 531 },
  { number: 56, nameArabic: 'الواقعة', nameEnglish: 'Al-Waqi\'ah', nameFrench: 'L\'Événement', versesCount: 96, revelationType: 'Meccan', startPage: 534 },
  { number: 57, nameArabic: 'الحديد', nameEnglish: 'Al-Hadid', nameFrench: 'Le Fer', versesCount: 29, revelationType: 'Medinan', startPage: 537 },
  { number: 58, nameArabic: 'المجادلة', nameEnglish: 'Al-Mujadila', nameFrench: 'La Discussion', versesCount: 22, revelationType: 'Medinan', startPage: 542 },
  { number: 59, nameArabic: 'الحشر', nameEnglish: 'Al-Hashr', nameFrench: 'L\'Exode', versesCount: 24, revelationType: 'Medinan', startPage: 545 },
  { number: 60, nameArabic: 'الممتحنة', nameEnglish: 'Al-Mumtahanah', nameFrench: 'L\'Éprouvée', versesCount: 13, revelationType: 'Medinan', startPage: 549 },
  { number: 61, nameArabic: 'الصف', nameEnglish: 'As-Saff', nameFrench: 'Le Rang', versesCount: 14, revelationType: 'Medinan', startPage: 551 },
  { number: 62, nameArabic: 'الجمعة', nameEnglish: 'Al-Jumu\'ah', nameFrench: 'Le Vendredi', versesCount: 11, revelationType: 'Medinan', startPage: 553 },
  { number: 63, nameArabic: 'المنافقون', nameEnglish: 'Al-Munafiqun', nameFrench: 'Les Hypocrites', versesCount: 11, revelationType: 'Medinan', startPage: 554 },
  { number: 64, nameArabic: 'التغابن', nameEnglish: 'At-Taghabun', nameFrench: 'La Grande Perte', versesCount: 18, revelationType: 'Medinan', startPage: 556 },
  { number: 65, nameArabic: 'الطلاق', nameEnglish: 'At-Talaq', nameFrench: 'Le Divorce', versesCount: 12, revelationType: 'Medinan', startPage: 558 },
  { number: 66, nameArabic: 'التحريم', nameEnglish: 'At-Tahrim', nameFrench: 'L\'Interdiction', versesCount: 12, revelationType: 'Medinan', startPage: 560 },
  { number: 67, nameArabic: 'الملك', nameEnglish: 'Al-Mulk', nameFrench: 'La Royauté', versesCount: 30, revelationType: 'Meccan', startPage: 562 },
  { number: 68, nameArabic: 'القلم', nameEnglish: 'Al-Qalam', nameFrench: 'La Plume', versesCount: 52, revelationType: 'Meccan', startPage: 564 },
  { number: 69, nameArabic: 'الحاقة', nameEnglish: 'Al-Haqqah', nameFrench: 'L\'Inévitable', versesCount: 52, revelationType: 'Meccan', startPage: 566 },
  { number: 70, nameArabic: 'المعارج', nameEnglish: 'Al-Ma\'arij', nameFrench: 'Les Voies d\'Ascension', versesCount: 44, revelationType: 'Meccan', startPage: 568 },
  { number: 71, nameArabic: 'نوح', nameEnglish: 'Nuh', nameFrench: 'Noé', versesCount: 28, revelationType: 'Meccan', startPage: 570 },
  { number: 72, nameArabic: 'الجن', nameEnglish: 'Al-Jinn', nameFrench: 'Les Djinns', versesCount: 28, revelationType: 'Meccan', startPage: 572 },
  { number: 73, nameArabic: 'المزمل', nameEnglish: 'Al-Muzzammil', nameFrench: 'L\'Enveloppé', versesCount: 20, revelationType: 'Meccan', startPage: 574 },
  { number: 74, nameArabic: 'المدثر', nameEnglish: 'Al-Muddaththir', nameFrench: 'Le Revêtu d\'un Manteau', versesCount: 56, revelationType: 'Meccan', startPage: 575 },
  { number: 75, nameArabic: 'القيامة', nameEnglish: 'Al-Qiyamah', nameFrench: 'La Résurrection', versesCount: 40, revelationType: 'Meccan', startPage: 577 },
  { number: 76, nameArabic: 'الإنسان', nameEnglish: 'Al-Insan', nameFrench: 'L\'Homme', versesCount: 31, revelationType: 'Medinan', startPage: 578 },
  { number: 77, nameArabic: 'المرسلات', nameEnglish: 'Al-Mursalat', nameFrench: 'Les Envoyés', versesCount: 50, revelationType: 'Meccan', startPage: 580 },
  { number: 78, nameArabic: 'النبأ', nameEnglish: 'An-Naba', nameFrench: 'La Nouvelle', versesCount: 40, revelationType: 'Meccan', startPage: 582 },
  { number: 79, nameArabic: 'النازعات', nameEnglish: 'An-Nazi\'at', nameFrench: 'Les Anges qui Arrachent', versesCount: 46, revelationType: 'Meccan', startPage: 583 },
  { number: 80, nameArabic: 'عبس', nameEnglish: '\'Abasa', nameFrench: 'Il s\'est Renfrogné', versesCount: 42, revelationType: 'Meccan', startPage: 585 },
  { number: 81, nameArabic: 'التكوير', nameEnglish: 'At-Takwir', nameFrench: 'L\'Obscurcissement', versesCount: 29, revelationType: 'Meccan', startPage: 586 },
  { number: 82, nameArabic: 'الانفطار', nameEnglish: 'Al-Infitar', nameFrench: 'La Rupture', versesCount: 19, revelationType: 'Meccan', startPage: 587 },
  { number: 83, nameArabic: 'المطففين', nameEnglish: 'Al-Mutaffifin', nameFrench: 'Les Fraudeurs', versesCount: 36, revelationType: 'Meccan', startPage: 587 },
  { number: 84, nameArabic: 'الانشقاق', nameEnglish: 'Al-Inshiqaq', nameFrench: 'La Fente', versesCount: 25, revelationType: 'Meccan', startPage: 589 },
  { number: 85, nameArabic: 'البروج', nameEnglish: 'Al-Buruj', nameFrench: 'Les Constellations', versesCount: 22, revelationType: 'Meccan', startPage: 590 },
  { number: 86, nameArabic: 'الطارق', nameEnglish: 'At-Tariq', nameFrench: 'L\'Astre Nocturne', versesCount: 17, revelationType: 'Meccan', startPage: 591 },
  { number: 87, nameArabic: 'الأعلى', nameEnglish: 'Al-A\'la', nameFrench: 'Le Très-Haut', versesCount: 19, revelationType: 'Meccan', startPage: 591 },
  { number: 88, nameArabic: 'الغاشية', nameEnglish: 'Al-Ghashiyah', nameFrench: 'L\'Enveloppante', versesCount: 26, revelationType: 'Meccan', startPage: 592 },
  { number: 89, nameArabic: 'الفجر', nameEnglish: 'Al-Fajr', nameFrench: 'L\'Aube', versesCount: 30, revelationType: 'Meccan', startPage: 593 },
  { number: 90, nameArabic: 'البلد', nameEnglish: 'Al-Balad', nameFrench: 'La Cité', versesCount: 20, revelationType: 'Meccan', startPage: 594 },
  { number: 91, nameArabic: 'الشمس', nameEnglish: 'Ash-Shams', nameFrench: 'Le Soleil', versesCount: 15, revelationType: 'Meccan', startPage: 595 },
  { number: 92, nameArabic: 'الليل', nameEnglish: 'Al-Layl', nameFrench: 'La Nuit', versesCount: 21, revelationType: 'Meccan', startPage: 595 },
  { number: 93, nameArabic: 'الضحى', nameEnglish: 'Ad-Duha', nameFrench: 'Le Jour Montant', versesCount: 11, revelationType: 'Meccan', startPage: 596 },
  { number: 94, nameArabic: 'الشرح', nameEnglish: 'Ash-Sharh', nameFrench: 'L\'Ouverture', versesCount: 8, revelationType: 'Meccan', startPage: 596 },
  { number: 95, nameArabic: 'التين', nameEnglish: 'At-Tin', nameFrench: 'Le Figuier', versesCount: 8, revelationType: 'Meccan', startPage: 597 },
  { number: 96, nameArabic: 'العلق', nameEnglish: 'Al-\'Alaq', nameFrench: 'L\'Adhérence', versesCount: 19, revelationType: 'Meccan', startPage: 597 },
  { number: 97, nameArabic: 'القدر', nameEnglish: 'Al-Qadr', nameFrench: 'Le Destin', versesCount: 5, revelationType: 'Meccan', startPage: 598 },
  { number: 98, nameArabic: 'البينة', nameEnglish: 'Al-Bayyinah', nameFrench: 'La Preuve', versesCount: 8, revelationType: 'Medinan', startPage: 598 },
  { number: 99, nameArabic: 'الزلزلة', nameEnglish: 'Az-Zalzalah', nameFrench: 'Le Séisme', versesCount: 8, revelationType: 'Medinan', startPage: 599 },
  { number: 100, nameArabic: 'العاديات', nameEnglish: 'Al-\'Adiyat', nameFrench: 'Les Coursiers', versesCount: 11, revelationType: 'Meccan', startPage: 599 },
  { number: 101, nameArabic: 'القارعة', nameEnglish: 'Al-Qari\'ah', nameFrench: 'Le Fracas', versesCount: 11, revelationType: 'Meccan', startPage: 600 },
  { number: 102, nameArabic: 'التكاثر', nameEnglish: 'At-Takathur', nameFrench: 'La Course aux Richesses', versesCount: 8, revelationType: 'Meccan', startPage: 600 },
  { number: 103, nameArabic: 'العصر', nameEnglish: 'Al-\'Asr', nameFrench: 'Le Temps', versesCount: 3, revelationType: 'Meccan', startPage: 601 },
  { number: 104, nameArabic: 'الهمزة', nameEnglish: 'Al-Humazah', nameFrench: 'Les Calomniateurs', versesCount: 9, revelationType: 'Meccan', startPage: 601 },
  { number: 105, nameArabic: 'الفيل', nameEnglish: 'Al-Fil', nameFrench: 'L\'Éléphant', versesCount: 5, revelationType: 'Meccan', startPage: 601 },
  { number: 106, nameArabic: 'قريش', nameEnglish: 'Quraysh', nameFrench: 'Quraish', versesCount: 4, revelationType: 'Meccan', startPage: 602 },
  { number: 107, nameArabic: 'الماعون', nameEnglish: 'Al-Ma\'un', nameFrench: 'L\'Ustensile', versesCount: 7, revelationType: 'Meccan', startPage: 602 },
  { number: 108, nameArabic: 'الكوثر', nameEnglish: 'Al-Kawthar', nameFrench: 'L\'Abondance', versesCount: 3, revelationType: 'Meccan', startPage: 602 },
  { number: 109, nameArabic: 'الكافرون', nameEnglish: 'Al-Kafirun', nameFrench: 'Les Infidèles', versesCount: 6, revelationType: 'Meccan', startPage: 603 },
  { number: 110, nameArabic: 'النصر', nameEnglish: 'An-Nasr', nameFrench: 'Le Secours', versesCount: 3, revelationType: 'Medinan', startPage: 603 },
  { number: 111, nameArabic: 'المسد', nameEnglish: 'Al-Masad', nameFrench: 'Les Fibres', versesCount: 5, revelationType: 'Meccan', startPage: 603 },
  { number: 112, nameArabic: 'الإخلاص', nameEnglish: 'Al-Ikhlas', nameFrench: 'Le Monothéisme Pur', versesCount: 4, revelationType: 'Meccan', startPage: 604 },
  { number: 113, nameArabic: 'الفلق', nameEnglish: 'Al-Falaq', nameFrench: 'L\'Aube Naissante', versesCount: 5, revelationType: 'Meccan', startPage: 604 },
  { number: 114, nameArabic: 'الناس', nameEnglish: 'An-Nas', nameFrench: 'Les Hommes', versesCount: 6, revelationType: 'Meccan', startPage: 604 },
];

// Helper to determine which Juz a page belongs to (1-30)
export function getJuzForPage(page: number): JuzInfo {
  let matched = JUZ_LIST[0];
  for (const juz of JUZ_LIST) {
    if (page >= juz.startPage) {
      matched = juz;
    } else {
      break;
    }
  }
  return matched;
}

// Helper to find the main surah(s) for a given page number
export function getSurahsForPage(page: number): SurahInfo[] {
  const surahsOnPage: SurahInfo[] = [];
  for (let i = 0; i < SURAHS_LIST.length; i++) {
    const s = SURAHS_LIST[i];
    const nextS = SURAHS_LIST[i + 1];
    if (page >= s.startPage && (!nextS || page <= nextS.startPage)) {
      surahsOnPage.push(s);
    }
  }
  return surahsOnPage.length > 0 ? surahsOnPage : [SURAHS_LIST[0]];
}

// Cache maps
const versesCache = new Map<string, QuranVerse[]>();
const pageCache = new Map<string, QuranPageVerse[]>();

const fetchWithTimeout = async (url: string, timeoutMs = 7000) => {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
};

/**
 * Fetch all verses belonging to a specific Page (1-604) in Madani Mushaf layout
 */
export async function fetchPageVerses(pageNumber: number, reciterIdentifier: string = 'ar.alafasy'): Promise<QuranPageVerse[]> {
  const safePage = Math.max(1, Math.min(604, pageNumber));
  const cacheKey = `page_${safePage}_${reciterIdentifier}`;
  
  if (pageCache.has(cacheKey)) {
    return pageCache.get(cacheKey)!;
  }

  try {
    const data = await fetchWithTimeout(
      `https://api.alquran.cloud/v1/page/${safePage}/editions/quran-uthmani,fr.hamidullah,en.transliteration`,
      7000
    );

    if (data && data.code === 200 && Array.isArray(data.data) && data.data.length >= 1) {
      const arabicAyahs = data.data[0]?.ayahs || [];
      const frenchAyahs = data.data[1]?.ayahs || [];
      const transliterationAyahs = data.data[2]?.ayahs || [];

      if (arabicAyahs.length > 0) {
        const result: QuranPageVerse[] = arabicAyahs.map((v: any, idx: number) => {
          const surahNumber = v.surah?.number || 1;
          const surahInfo = SURAHS_LIST.find((s) => s.number === surahNumber) || SURAHS_LIST[0];
          return {
            numberInSurah: v.numberInSurah,
            numberInQuran: v.number,
            arabicText: v.text,
            frenchTranslation: frenchAyahs[idx]?.text || '',
            transliteration: transliterationAyahs[idx]?.text || '',
            juz: v.juz || 1,
            hizbQuarter: v.hizbQuarter,
            page: safePage,
            surahNumber: surahNumber,
            surahNameArabic: v.surah?.name || surahInfo.nameArabic,
            surahNameFrench: surahInfo.nameFrench,
            audioUrl: `https://cdn.islamic.network/quran/audio/128/${reciterIdentifier}/${v.number}.mp3`,
          };
        });

        pageCache.set(cacheKey, result);
        return result;
      }
    }
  } catch (err) {
    console.warn(`Error fetching page ${safePage}:`, err);
  }

  // Fallback single edition
  try {
    const fallbackData = await fetchWithTimeout(`https://api.alquran.cloud/v1/page/${safePage}/quran-uthmani`, 7000);
    if (fallbackData && fallbackData.code === 200 && fallbackData.data?.ayahs) {
      const result: QuranPageVerse[] = fallbackData.data.ayahs.map((v: any) => {
        const surahNumber = v.surah?.number || 1;
        const surahInfo = SURAHS_LIST.find((s) => s.number === surahNumber) || SURAHS_LIST[0];
        return {
          numberInSurah: v.numberInSurah,
          numberInQuran: v.number,
          arabicText: v.text,
          frenchTranslation: '',
          transliteration: '',
          juz: v.juz || 1,
          hizbQuarter: v.hizbQuarter,
          page: safePage,
          surahNumber: surahNumber,
          surahNameArabic: v.surah?.name || surahInfo.nameArabic,
          surahNameFrench: surahInfo.nameFrench,
          audioUrl: `https://cdn.islamic.network/quran/audio/128/${reciterIdentifier}/${v.number}.mp3`,
        };
      });

      pageCache.set(cacheKey, result);
      return result;
    }
  } catch (fallbackErr) {
    console.warn(`Fallback page fetch error page ${safePage}:`, fallbackErr);
  }

  // Offline default fallback
  return [
    {
      numberInSurah: 1,
      numberInQuran: 1,
      arabicText: safePage === 1 ? 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ' : 'الم',
      frenchTranslation: `Page ${safePage} du Coran. Veuillez vérifier votre connexion Internet.`,
      transliteration: 'Page ' + safePage,
      page: safePage,
      juz: getJuzForPage(safePage).juzNumber,
      surahNumber: 1,
      surahNameArabic: 'الفاتحة',
      surahNameFrench: 'L\'Ouverture',
    },
  ];
}

/**
 * Fetch all verses for any Surah (1-114) from AlQuran API with chosen reciter audio
 */
export async function fetchSurahVerses(surahNumber: number, reciterIdentifier: string = 'ar.alafasy'): Promise<QuranVerse[]> {
  const cacheKey = `${surahNumber}_${reciterIdentifier}`;
  if (versesCache.has(cacheKey)) {
    return versesCache.get(cacheKey)!;
  }

  // Primary attempt: alquran.cloud multi-edition
  try {
    const data = await fetchWithTimeout(
      `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,fr.hamidullah,en.transliteration`,
      7000
    );
    
    if (data && data.code === 200 && Array.isArray(data.data) && data.data.length >= 1) {
      const arabicVerses = data.data[0]?.ayahs || [];
      const frenchVerses = data.data[1]?.ayahs || [];
      const transliterationVerses = data.data[2]?.ayahs || [];

      if (arabicVerses.length > 0) {
        const result: QuranVerse[] = arabicVerses.map((v: any, idx: number) => ({
          numberInSurah: v.numberInSurah,
          numberInQuran: v.number,
          arabicText: v.text,
          frenchTranslation: frenchVerses[idx]?.text || '',
          transliteration: transliterationVerses[idx]?.text || '',
          juz: v.juz,
          audioUrl: `https://cdn.islamic.network/quran/audio/128/${reciterIdentifier}/${v.number}.mp3`,
        }));

        versesCache.set(cacheKey, result);
        return result;
      }
    }
  } catch (err) {
    console.warn(`Primary fetch notice for surah ${surahNumber}:`, err);
  }

  // Fallback 1: alquran.cloud single edition
  try {
    const fallbackData = await fetchWithTimeout(`https://api.alquran.cloud/v1/surah/${surahNumber}/quran-uthmani`, 7000);

    if (fallbackData && fallbackData.code === 200 && fallbackData.data?.ayahs) {
      const arabicAyahs = fallbackData.data.ayahs;
      const result: QuranVerse[] = arabicAyahs.map((v: any) => ({
        numberInSurah: v.numberInSurah,
        numberInQuran: v.number,
        arabicText: v.text,
        frenchTranslation: '',
        transliteration: '',
        juz: v.juz,
        audioUrl: `https://cdn.islamic.network/quran/audio/128/${reciterIdentifier}/${v.number}.mp3`,
      }));

      versesCache.set(cacheKey, result);
      return result;
    }
  } catch (fallbackErr) {
    console.warn(`Fallback 1 notice for surah ${surahNumber}:`, fallbackErr);
  }

  // Fallback 2: fawazahmed0 CDN (Fast GitHub CDN)
  try {
    const [araData, fraData] = await Promise.all([
      fetchWithTimeout(`https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/ara-quranuthmani/${surahNumber}.json`, 5000),
      fetchWithTimeout(`https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/fra-muhammadhamidul/${surahNumber}.json`, 5000),
    ]);

    if (araData && araData.verses && Array.isArray(araData.verses)) {
      let cumulativeStart = 1;
      for (const s of SURAHS_LIST) {
        if (s.number < surahNumber) {
          cumulativeStart += s.versesCount;
        } else {
          break;
        }
      }

      const fraVerses = fraData?.verses || [];
      const result: QuranVerse[] = araData.verses.map((v: any, idx: number) => {
        const verseNum = idx + 1;
        const numberInQuran = cumulativeStart + idx;
        return {
          numberInSurah: verseNum,
          numberInQuran: numberInQuran,
          arabicText: v.text,
          frenchTranslation: fraVerses[idx]?.text || '',
          transliteration: '',
          juz: 1,
          audioUrl: `https://cdn.islamic.network/quran/audio/128/${reciterIdentifier}/${numberInQuran}.mp3`,
        };
      });

      if (result.length > 0) {
        versesCache.set(cacheKey, result);
        return result;
      }
    }
  } catch (cdnErr) {
    console.warn(`Fallback 2 notice for surah ${surahNumber}:`, cdnErr);
  }

  // Final Offline Fallback
  return [
    {
      numberInSurah: 1,
      numberInQuran: 1,
      arabicText: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
      frenchTranslation: 'Veuillez vérifier votre connexion Internet pour charger la totalité des versets.',
      transliteration: 'Bismillahir Rahmanir Rahim',
    },
  ];
}

/**
 * Cleanly separates Bismillah (بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ) from the first verse text of a surah.
 * Note: Surah 1 (Al-Fatiha) verse 1 IS Bismillah. Surah 9 (At-Tawbah) has no Bismillah.
 * For all other surahs (2 to 114 except 9), Bismillah prepended to Ayah 1 is stripped so it can be displayed cleanly in the surah header.
 */
export function stripBismillahFromVerse(arabicText: string, surahNumber: number, numberInSurah: number): string {
  if (numberInSurah !== 1 || surahNumber === 1 || surahNumber === 9) {
    return arabicText;
  }

  // Regex matching various forms of Bismillah at the start of Uthmani script
  const bismillahRegexes = [
    /^بِسْمِ\s+[ٱا]للَّهِ\s+[ٱا]لرَّحْمَٰنِ\s+[ٱا]لرَّحِيمِ\s*/u,
    /^بِسْمِ\s+اللَّهِ\s+الرَّحْمَٰنِ\s+الرَّحِيمِ\s*/u,
    /^بِسمِ\s+اللهِ\s+الرَّحمٰنِ\s+الرَّحيمِ\s*/u,
  ];

  let cleaned = arabicText;
  for (const regex of bismillahRegexes) {
    if (regex.test(cleaned)) {
      cleaned = cleaned.replace(regex, '').trim();
      break;
    }
  }

  // Fallback word check if exact regex didn't catch due to diacritics differences
  if (cleaned === arabicText) {
    const words = cleaned.split(/\s+/);
    if (words.length >= 5 && words[0].includes('بِسْمِ')) {
      if (words[1].includes('للَّهِ') || words[1].includes('لَّهِ') || words[1].includes('الله') || words[1].includes('للّهِ')) {
        cleaned = words.slice(4).join(' ').trim();
      }
    }
  }

  return cleaned || arabicText;
}

/**
 * Search all Quran verses by keyword (French or Arabic) or reference (e.g., "2:255" or "36:1")
 */
export async function searchQuranVerses(query: string): Promise<QuranSearchMatch[]> {
  const q = query.trim();
  if (!q) return [];

  // 1. Check if user typed reference like "2:255" or "36:1" or "2-255"
  const refMatch = q.match(/^(\d{1,3})[:\-\s](\d{1,3})$/);
  if (refMatch) {
    const sNum = parseInt(refMatch[1], 10);
    const vNum = parseInt(refMatch[2], 10);
    const surahInfo = SURAHS_LIST.find((s) => s.number === sNum);
    if (surahInfo && vNum >= 1 && vNum <= surahInfo.versesCount) {
      try {
        const verses = await fetchSurahVerses(sNum);
        const verse = verses.find((v) => v.numberInSurah === vNum) || verses[vNum - 1];
        if (verse) {
          const approxPage = surahInfo.startPage + Math.floor((vNum - 1) / 10);
          return [
            {
              surahNumber: sNum,
              surahNameArabic: surahInfo.nameArabic,
              surahNameFrench: surahInfo.nameFrench,
              numberInSurah: verse.numberInSurah,
              numberInQuran: verse.numberInQuran || 1,
              arabicText: stripBismillahFromVerse(verse.arabicText, sNum, verse.numberInSurah),
              frenchTranslation: verse.frenchTranslation,
              page: Math.min(604, Math.max(1, approxPage)),
              juz: verse.juz || getJuzForPage(surahInfo.startPage).juzNumber,
            },
          ];
        }
      } catch (err) {
        console.warn('Error fetching ref search:', err);
      }
    }
  }

  // 2. Query AlQuran API search endpoints (French first, then fallback/combine)
  try {
    const isArabicQuery = /[\u0600-\u06FF]/.test(q);
    const edition = isArabicQuery ? 'quran-uthmani' : 'fr.hamidullah';
    const searchUrl = `https://api.alquran.cloud/v1/search/${encodeURIComponent(q)}/all/${edition}`;
    const searchData = await fetchWithTimeout(searchUrl, 8000);

    if (searchData && searchData.code === 200 && searchData.data?.matches && Array.isArray(searchData.data.matches)) {
      const rawMatches = searchData.data.matches.slice(0, 40);
      
      const formattedMatches: QuranSearchMatch[] = rawMatches.map((m: any) => {
        const sNum = m.surah?.number || 1;
        const surahInfo = SURAHS_LIST.find((s) => s.number === sNum) || SURAHS_LIST[0];
        const numberInSurah = m.numberInSurah || 1;
        const pageNum = m.page || Math.min(604, Math.max(1, surahInfo.startPage + Math.floor((numberInSurah - 1) / 10)));
        
        return {
          surahNumber: sNum,
          surahNameArabic: m.surah?.name || surahInfo.nameArabic,
          surahNameFrench: surahInfo.nameFrench,
          numberInSurah: numberInSurah,
          numberInQuran: m.number || 1,
          arabicText: isArabicQuery ? stripBismillahFromVerse(m.text, sNum, numberInSurah) : '',
          frenchTranslation: !isArabicQuery ? m.text : '',
          page: pageNum,
          juz: m.juz || getJuzForPage(pageNum).juzNumber,
        };
      });

      if (!isArabicQuery && formattedMatches.length > 0) {
        const topMatches = formattedMatches.slice(0, 15);
        await Promise.all(
          topMatches.map(async (match) => {
            try {
              const surahVerses = await fetchSurahVerses(match.surahNumber);
              const foundV = surahVerses.find((v) => v.numberInSurah === match.numberInSurah);
              if (foundV) {
                match.arabicText = stripBismillahFromVerse(foundV.arabicText, match.surahNumber, match.numberInSurah);
              }
            } catch {
              // ignore
            }
          })
        );
      }

      return formattedMatches;
    }
  } catch (err) {
    console.warn('Verse search API error:', err);
  }

  return [];
}
