/**
 * Verified Foundational English & TOEIC Reference Data
 * Verified against Cambridge Dictionary, British Council LearnEnglish/TeachingEnglish, and ETS TOEIC Guidelines (access 2026-12-13 / 2026-12-28).
 */

export interface AlphabetEntry {
  letter: string;
  ipa: string;
  viHint: string;
  exampleWord: string;
  exampleIpa: string;
  note?: string;
}

export const ALPHABET_26: AlphabetEntry[] = [
  { letter: 'A', ipa: '/eɪ/', viHint: 'ây', exampleWord: 'agenda', exampleIpa: '/əˈdʒendə/' },
  { letter: 'B', ipa: '/biː/', viHint: 'bi (kéo dài)', exampleWord: 'budget', exampleIpa: '/ˈbʌdʒɪt/' },
  { letter: 'C', ipa: '/siː/', viHint: 'xi (âm gió s)', exampleWord: 'client', exampleIpa: '/ˈklaɪənt/' },
  { letter: 'D', ipa: '/diː/', viHint: 'đi', exampleWord: 'deadline', exampleIpa: '/ˈdedlaɪn/' },
  { letter: 'E', ipa: '/iː/', viHint: 'i (căng miệng)', exampleWord: 'email', exampleIpa: '/ˈiːmeɪl/' },
  { letter: 'F', ipa: '/ef/', viHint: 'ép (răng chạm môi dưới)', exampleWord: 'factory', exampleIpa: '/ˈfæktəri/' },
  { letter: 'G', ipa: '/dʒiː/', viHint: 'gi (tròn môi nhẹ)', exampleWord: 'guide', exampleIpa: '/ɡaɪd/' },
  { letter: 'H', ipa: '/eɪtʃ/', viHint: 'ây-ch', exampleWord: 'headquarters', exampleIpa: '/ˈhedkwɔːrtərz/' },
  { letter: 'I', ipa: '/aɪ/', viHint: 'ai', exampleWord: 'invoice', exampleIpa: '/ˈɪnvɔɪs/' },
  { letter: 'J', ipa: '/dʒeɪ/', viHint: 'giây (không đọc dờ)', exampleWord: 'job', exampleIpa: '/dʒɒb/ (UK) · /dʒɑːb/ (US)' },
  { letter: 'K', ipa: '/keɪ/', viHint: 'khây (bật hơi nhẹ)', exampleWord: 'keynote', exampleIpa: '/ˈkiːnoʊt/' },
  { letter: 'L', ipa: '/el/', viHint: 'eo (đầu lưỡi chạm nướu trên)', exampleWord: 'logistics', exampleIpa: '/ləˈdʒɪstɪks/' },
  { letter: 'M', ipa: '/em/', viHint: 'em (ngậm môi cuối)', exampleWord: 'meeting', exampleIpa: '/ˈmiːtɪŋ/' },
  { letter: 'N', ipa: '/en/', viHint: 'en', exampleWord: 'notice', exampleIpa: '/ˈnoʊtɪs/' },
  { letter: 'O', ipa: '/əʊ/ (UK) · /oʊ/ (US)', viHint: 'âu / ôu', exampleWord: 'order', exampleIpa: '/ˈɔːrdər/' },
  { letter: 'P', ipa: '/piː/', viHint: 'pi (mím môi bật hơi mạnh)', exampleWord: 'project', exampleIpa: '/ˈprɒdʒekt/ (UK) · /ˈprɑːdʒekt/ (US)', note: 'Không nhầm P /p/ với B /b/ khi nghe đánh vần tên & mã đơn!' },
  { letter: 'Q', ipa: '/kjuː/', viHint: 'kiu', exampleWord: 'quarter', exampleIpa: '/ˈkwɔːrtər/' },
  { letter: 'R', ipa: '/ɑː(r)/ (UK) · /ɑːr/ (US)', viHint: 'a-r (cong lưỡi ở Mỹ)', exampleWord: 'report', exampleIpa: '/rɪˈpɔːrt/' },
  { letter: 'S', ipa: '/es/', viHint: 'ét-xì nhẹ', exampleWord: 'schedule', exampleIpa: '/ˈskedʒuːl/ (US) · /ˈʃedjuːl/ (UK)' },
  { letter: 'T', ipa: '/tiː/', viHint: 'ti (đặt lưỡi sau răng trên)', exampleWord: 'target', exampleIpa: '/ˈtɑːrɡɪt/' },
  { letter: 'U', ipa: '/juː/', viHint: 'iu', exampleWord: 'update', exampleIpa: '/ˌʌpˈdeɪt/' },
  { letter: 'V', ipa: '/viː/', viHint: 'vi (rung cổ, răng chạm môi dưới)', exampleWord: 'vendor', exampleIpa: '/ˈvendər/' },
  { letter: 'W', ipa: '/ˈdʌb.əl.juː/', viHint: 'đắp-bồ-iu', exampleWord: 'warehouse', exampleIpa: '/ˈwerhaʊs/' },
  { letter: 'X', ipa: '/eks/', viHint: 'ếch-x', exampleWord: 'export', exampleIpa: '/ˈekspɔːrt/' },
  { letter: 'Y', ipa: '/waɪ/', viHint: 'oai', exampleWord: 'yearly', exampleIpa: '/ˈjɪrli/' },
  { letter: 'Z', ipa: '/ziː/ (US) · /zed/ (UK)', viHint: 'di (Mỹ) · dét (Anh)', exampleWord: 'zone', exampleIpa: '/zoʊn/ (US) · /zəʊn/ (UK)', note: 'Part 2–4 rất hay gặp cả hai cách đọc khi đánh vần mã bưu chính.' },
];

export interface IpaPhoneme {
  symbol: string;
  usVariant?: string;
  group: 'short_vowel' | 'long_vowel' | 'diphthong' | 'consonant_voiceless' | 'consonant_voiced' | 'consonant_other';
  groupLabel: string;
  example: string;
  exampleIpa: string;
  exampleVi: string;
  mouthTip: string;
  minimalPair?: { w1: string; ipa1: string; vi1: string; w2: string; ipa2: string; vi2: string };
}

export const IPA_44_SOUNDS: IpaPhoneme[] = [
  // 7 Short Vowels (Monophthongs)
  { symbol: '/ɪ/', group: 'short_vowel', groupLabel: 'Nguyên âm đơn ngắn (7)', example: 'ship', exampleIpa: '/ʃɪp/', exampleVi: 'con tàu; vận chuyển',
    mouthTip: 'Môi thả lỏng, phát âm ngắn gọn giữa i và ê tiếng Việt (~0.2 giây).',
    minimalPair: { w1: 'ship', ipa1: '/ʃɪp/', vi1: 'tàu / gửi hàng', w2: 'sheep', ipa2: '/ʃiːp/', vi2: 'con cừu' } },
  { symbol: '/e/', usVariant: '/ɛ/', group: 'short_vowel', groupLabel: 'Nguyên âm đơn ngắn (7)', example: 'check', exampleIpa: '/tʃek/', exampleVi: 'kiểm tra; tấm séc',
    mouthTip: 'Mở miệng vừa như âm "e" ngắn gọn, dứt khoát.',
    minimalPair: { w1: 'men', ipa1: '/men/', vi1: 'đàn ông (số nhiều)', w2: 'man', ipa2: '/mæn/', vi2: 'người đàn ông' } },
  { symbol: '/æ/', group: 'short_vowel', groupLabel: 'Nguyên âm đơn ngắn (7)', example: 'staff', exampleIpa: '/stæf/ (US) · /stɑːf/ (UK)', exampleVi: 'nhân viên',
    mouthTip: 'Âm "a-e" bẹt: hạ hàm thấp như chuẩn bị nói "a" nhưng kéo khóe miệng sang ngang như "e".',
    minimalPair: { w1: 'staff', ipa1: '/stæf/', vi1: 'nhân viên', w2: 'stuff', ipa2: '/stʌf/', vi2: 'đồ đạc' } },
  { symbol: '/ʌ/', group: 'short_vowel', groupLabel: 'Nguyên âm đơn ngắn (7)', example: 'budget', exampleIpa: '/ˈbʌdʒɪt/', exampleVi: 'ngân sách',
    mouthTip: 'Ngắn gọn giống âm "ă/â" nhẹ phát từ giữa miệng, không tròn môi.',
    minimalPair: { w1: 'cut', ipa1: '/kʌt/', vi1: 'cắt giảm', w2: 'cat', ipa2: '/kæt/', vi2: 'con mèo' } },
  { symbol: '/ɒ/', usVariant: '/ɑː/', group: 'short_vowel', groupLabel: 'Nguyên âm đơn ngắn (7)', example: 'office', exampleIpa: '/ˈɒfɪs/ (UK) · /ˈɔːfɪs/ (US)', exampleVi: 'văn phòng',
    mouthTip: 'Anh-Anh: tròn môi nhẹ đọc "o" ngắn. Anh-Mỹ thường mở thành /ɑː/ hoặc /ɔː/.',
    minimalPair: { w1: 'cost', ipa1: '/kɒst/ (UK) · /kɔːst/ (US)', vi1: 'chi phí', w2: 'coat', ipa2: '/kəʊt/', vi2: 'áo khoác' } },
  { symbol: '/ʊ/', group: 'short_vowel', groupLabel: 'Nguyên âm đơn ngắn (7)', example: 'book', exampleIpa: '/bʊk/', exampleVi: 'quyển sách; đặt chỗ',
    mouthTip: 'Môi hơi chu nhẹ và thả lỏng, phát âm giữa "u" và "ư" thật ngắn.',
    minimalPair: { w1: 'pull', ipa1: '/pʊl/', vi1: 'kéo', w2: 'pool', ipa2: '/puːl/', vi2: 'hồ bơi / quỹ chung' } },
  { symbol: '/ə/', usVariant: '/ɚ/ (nếu có r)', group: 'short_vowel', groupLabel: 'Nguyên âm đơn ngắn (7)', example: 'support', exampleIpa: '/səˈpɔːrt/', exampleVi: 'hỗ trợ (âm schwa ở tiết 1)',
    mouthTip: 'Âm Schwa — âm phổ biến NHẤT tiếng Anh! Chỉ xuất hiện ở âm tiết KHÔNG nhấn trọng âm; lưỡi & môi thả lỏng hoàn toàn như tiếng "ơ" rất nhẹ.',
    minimalPair: { w1: 'about', ipa1: '/əˈbaʊt/', vi1: 'về, khoảng', w2: 'contain', ipa2: '/kənˈteɪn/', vi2: 'chứa đựng' } },

  // 5 Long Vowels
  { symbol: '/iː/', group: 'long_vowel', groupLabel: 'Nguyên âm đơn dài (5)', example: 'seat', exampleIpa: '/siːt/', exampleVi: 'chỗ ngồi',
    mouthTip: 'Kéo khóe miệng sang hai bên như đang cười, phát âm /i/ kéo dài rõ (dấu ː).',
    minimalPair: { w1: 'seat', ipa1: '/siːt/', vi1: 'chỗ ngồi', w2: 'sit', ipa2: '/sɪt/', vi2: 'ngồi' } },
  { symbol: '/ɑː/', group: 'long_vowel', groupLabel: 'Nguyên âm đơn dài (5)', example: 'start', exampleIpa: '/stɑːrt/ (US) · /stɑːt/ (UK)', exampleVi: 'bắt đầu',
    mouthTip: 'Mở rộng miệng hạ sâu lưỡi; nếu có chữ r theo sau thì Anh-Mỹ cong lưỡi nhẹ âm /r/.',
    minimalPair: { w1: 'cart', ipa1: '/kɑːrt/', vi1: 'xe đẩy', w2: 'cut', ipa2: '/kʌt/', vi2: 'cắt' } },
  { symbol: '/ɔː/', group: 'long_vowel', groupLabel: 'Nguyên âm đơn dài (5)', example: 'order', exampleIpa: '/ˈɔːrdər/', exampleVi: 'đặt hàng; đơn hàng',
    mouthTip: 'Tròn môi vừa phải, kéo dài âm "o" trầm.',
    minimalPair: { w1: 'walk', ipa1: '/wɔːk/', vi1: 'đi bộ', w2: 'work', ipa2: '/wɜːrk/', vi2: 'làm việc' } },
  { symbol: '/uː/', group: 'long_vowel', groupLabel: 'Nguyên âm đơn dài (5)', example: 'room', exampleIpa: '/ruːm/', exampleVi: 'phòng',
    mouthTip: 'Chu tròn môi nhỏ về phía trước, giữ hơi ổn định kéo dài.',
    minimalPair: { w1: 'full', ipa1: '/fʊl/', vi1: 'đầy', w2: 'fool', ipa2: '/fuːl/', vi2: 'lừa gạt' } },
  { symbol: '/ɜː/', usVariant: '/ɜːr/ (ɝː)', group: 'long_vowel', groupLabel: 'Nguyên âm đơn dài (5)', example: 'work', exampleIpa: '/wɜːrk/ (US) · /wɜːk/ (UK)', exampleVi: 'làm việc',
    mouthTip: 'Âm "ơ" kéo dài phát ở giữa miệng; trong Anh-Mỹ cuộn nhẹ đầu lưỡi lên (nhưng không chạm vòm miệng). Rất hay gặp với chữ ir/ur/er/wor.',
    minimalPair: { w1: 'work', ipa1: '/wɜːrk/', vi1: 'làm việc', w2: 'walk', ipa2: '/wɔːk/', vi2: 'đi bộ' } },

  // 8 Diphthongs
  { symbol: '/eɪ/', group: 'diphthong', groupLabel: 'Nguyên âm đôi (8)', example: 'pay', exampleIpa: '/peɪ/', exampleVi: 'thanh toán',
    mouthTip: 'Lướt mượt từ /e/ sang /ɪ/ (âm "ây", không ngắt thành 2 tiếng rời).',
    minimalPair: { w1: 'wait', ipa1: '/weɪt/', vi1: 'chờ đợi', w2: 'wet', ipa2: '/wet/', vi2: 'ẩm ướt' } },
  { symbol: '/aɪ/', group: 'diphthong', groupLabel: 'Nguyên âm đôi (8)', example: 'sign', exampleIpa: '/saɪn/', exampleVi: 'ký tên; biển báo',
    mouthTip: 'Lướt từ /a/ mở rộng sang /ɪ/ nhẹ.',
    minimalPair: { w1: 'price', ipa1: '/praɪs/', vi1: 'giá cả', w2: 'prize', ipa2: '/praɪz/', vi2: 'giải thưởng' } },
  { symbol: '/ɔɪ/', group: 'diphthong', groupLabel: 'Nguyên âm đôi (8)', example: 'invoice', exampleIpa: '/ˈɪnvɔɪs/', exampleVi: 'hóa đơn',
    mouthTip: 'Tròn môi từ /ɔː/ lướt nhẹ sang /ɪ/.' },
  { symbol: '/əʊ/', usVariant: '/oʊ/', group: 'diphthong', groupLabel: 'Nguyên âm đôi (8)', example: 'close', exampleIpa: '/kləʊz/ (UK) · /kloʊz/ (US)', exampleVi: 'đóng lại',
    mouthTip: 'Anh-Anh bắt đầu bằng /ə/ trung tính; Anh-Mỹ bắt đầu bằng /o/ tròn môi hơn, cả hai đều kết thúc bằng thu môi /ʊ/.' },
  { symbol: '/aʊ/', group: 'diphthong', groupLabel: 'Nguyên âm đôi (8)', example: 'account', exampleIpa: '/əˈkaʊnt/', exampleVi: 'tài khoản',
    mouthTip: 'Mở miệng từ /a/ rồi thu tròn môi dần về /ʊ/.' },
  { symbol: '/ɪə/', usVariant: '/ɪr/', group: 'diphthong', groupLabel: 'Nguyên âm đôi (8)', example: 'clear', exampleIpa: '/klɪə(r)/ (UK) · /klɪr/ (US)', exampleVi: 'rõ ràng',
    mouthTip: 'Anh-Anh lướt /ɪ/ về /ə/; Anh-Mỹ kết thúc bằng âm /r/ cong lưỡi.' },
  { symbol: '/eə/', usVariant: '/er/', group: 'diphthong', groupLabel: 'Nguyên âm đôi (8)', example: 'repair', exampleIpa: '/rɪˈpeə(r)/ (UK) · /rɪˈper/ (US)', exampleVi: 'sửa chữa',
    mouthTip: 'Lướt từ /e/ về /ə/ (Anh) hoặc /r/ (Mỹ).' },
  { symbol: '/ʊə/', usVariant: '/ʊr/', group: 'diphthong', groupLabel: 'Nguyên âm đôi (8)', example: 'tour', exampleIpa: '/tʊə(r)/ (UK) · /tʊr/ (US)', exampleVi: 'chuyến tham quan',
    mouthTip: 'Lướt từ /ʊ/ về /ə/ (nhiều từ hiện đại như sure, tour thường đọc gần /ɔːr/).' },

  // 24 Consonants: Voiceless & Voiced Pairs + Others
  { symbol: '/p/', group: 'consonant_voiceless', groupLabel: 'Phụ âm Vô thanh (Không rung cổ)', example: 'pay / stop', exampleIpa: '/peɪ/', exampleVi: 'thanh toán',
    mouthTip: 'Cặp của /b/: mím chặt 2 môi rồi bật luồng hơi ra mạnh, cổ họng KHÔNG rung.',
    minimalPair: { w1: 'pack', ipa1: '/pæk/', vi1: 'đóng gói', w2: 'back', ipa2: '/bæk/', vi2: 'quay lại / phía sau' } },
  { symbol: '/b/', group: 'consonant_voiced', groupLabel: 'Phụ âm Hữu thanh (Rung cổ họng)', example: 'buy / job', exampleIpa: '/baɪ/', exampleVi: 'mua',
    mouthTip: 'Cặp của /p/: khẩu hình y hệt /p/ nhưng dây thanh quản RUNG rõ khi đặt tay lên cổ.' },
  { symbol: '/t/', group: 'consonant_voiceless', groupLabel: 'Phụ âm Vô thanh (Không rung cổ)', example: 'team / write', exampleIpa: '/tiːm/', exampleVi: 'đội nhóm',
    mouthTip: 'Đầu lưỡi chạm nướu răng trên, bật hơi dứt khoát (khác "t" tiếng Việt ít hơi). Ở Mỹ giữa 2 nguyên âm (water, meeting) hay đọc lướt nhẹ gần như "đ" (flap t).' },
  { symbol: '/d/', group: 'consonant_voiced', groupLabel: 'Phụ âm Hữu thanh (Rung cổ họng)', example: 'send / need', exampleIpa: '/send/', exampleVi: 'gửi đi',
    mouthTip: 'Khẩu hình giống /t/ nhưng dây thanh quản rung rõ. Đừng bỏ âm /d/ cuối từ!' },
  { symbol: '/k/', group: 'consonant_voiceless', groupLabel: 'Phụ âm Vô thanh (Không rung cổ)', example: 'call / check', exampleIpa: '/kɔːl/', exampleVi: 'gọi điện',
    mouthTip: 'Cuống lưỡi nâng chạm ngạc mềm sau họng rồi bật hơi mạnh (k, c, ck, qu).' },
  { symbol: '/g/', group: 'consonant_voiced', groupLabel: 'Phụ âm Hữu thanh (Rung cổ họng)', example: 'goal / bag', exampleIpa: '/ɡoʊl/', exampleVi: 'mục tiêu',
    mouthTip: 'Khẩu hình giống /k/ nhưng rung dây thanh quản.' },
  { symbol: '/tʃ/', group: 'consonant_voiceless', groupLabel: 'Phụ âm Vô thanh (Không rung cổ)', example: 'check / launch', exampleIpa: '/tʃek/', exampleVi: 'kiểm tra; ra mắt',
    mouthTip: 'Chu môi tròn, ghép nhanh /t/ + /ʃ/ bật hơi mạnh (ch, tch, tu- trong century).' },
  { symbol: '/dʒ/', group: 'consonant_voiced', groupLabel: 'Phụ âm Hữu thanh (Rung cổ họng)', example: 'manager / job', exampleIpa: '/ˈmænɪdʒər/', exampleVi: 'quản lý',
    mouthTip: 'Chu môi giống /tʃ/ nhưng rung họng rõ — người Việt hay nhầm thành âm "d/gi" bẹt.' },
  { symbol: '/f/', group: 'consonant_voiceless', groupLabel: 'Phụ âm Vô thanh (Không rung cổ)', example: 'office / staff', exampleIpa: '/stæf/', exampleVi: 'nhân viên',
    mouthTip: 'Răng hàm trên chạm nhẹ môi dưới, thổi luồng gió không rung cổ (f, ph, gh).' },
  { symbol: '/v/', group: 'consonant_voiced', groupLabel: 'Phụ âm Hữu thanh (Rung cổ họng)', example: 'confirm / visit', exampleIpa: '/ˈvɪzɪt/', exampleVi: 'ghé thăm',
    mouthTip: 'Răng trên chạm môi dưới giống /f/, nhưng rung cổ họng tạo âm "v".' },
  { symbol: '/θ/', group: 'consonant_voiceless', groupLabel: 'Phụ âm Vô thanh (Không rung cổ)', example: 'thank / month', exampleIpa: '/θæŋk/', exampleVi: 'cảm ơn; tháng',
    mouthTip: 'Đặt nhẹ đầu lưỡi giữa hai hàm răng rồi thổi gió ra (KHÔNG đọc thành "thờ" hay "xờ"!).',
    minimalPair: { w1: 'thank', ipa1: '/θæŋk/', vi1: 'cảm ơn', w2: 'tank', ipa2: '/tæŋk/', vi2: 'bồn chứa' } },
  { symbol: '/ð/', group: 'consonant_voiced', groupLabel: 'Phụ âm Hữu thanh (Rung cổ họng)', example: 'this / that / they', exampleIpa: '/ðɪs/', exampleVi: 'này / kia / họ',
    mouthTip: 'Đặt đầu lưỡi giữa hai răng giống /θ/ nhưng rung cổ họng — đừng đọc thành "đờ"!' },
  { symbol: '/s/', group: 'consonant_voiceless', groupLabel: 'Phụ âm Vô thanh (Không rung cổ)', example: 'sign / price', exampleIpa: '/praɪs/', exampleVi: 'giá cả',
    mouthTip: 'Đầu lưỡi gần lợi trên, thổi luồng gió sắc "xì" không rung cổ (cực kỳ quan trọng cho số nhiều & ngôi thứ 3!).' },
  { symbol: '/z/', group: 'consonant_voiced', groupLabel: 'Phụ âm Hữu thanh (Rung cổ họng)', example: 'prize / close (v)', exampleIpa: '/praɪz/', exampleVi: 'giải thưởng; đóng',
    mouthTip: 'Giống /s/ nhưng dây thanh quản rung ù như tiếng ong bay.',
    minimalPair: { w1: 'bus', ipa1: '/bʌs/', vi1: 'xe buýt', w2: 'buzz', ipa2: '/bʌz/', vi2: 'tiếng vo ve' } },
  { symbol: '/ʃ/', group: 'consonant_voiceless', groupLabel: 'Phụ âm Vô thanh (Không rung cổ)', example: 'ship / schedule', exampleIpa: '/ʃɪp/', exampleVi: 'tàu; vận chuyển',
    mouthTip: 'Chu môi tròn như ra dấu "suỵt" giữ trật tự (sh, -tion, -sion, -cial).' },
  { symbol: '/ʒ/', group: 'consonant_voiced', groupLabel: 'Phụ âm Hữu thanh (Rung cổ họng)', example: 'decision / measure', exampleIpa: '/dɪˈsɪʒən/', exampleVi: 'quyết định',
    mouthTip: 'Chu môi giống /ʃ/ nhưng rung cổ họng (xuất hiện trong -sion, -sure như television, revision).' },
  { symbol: '/h/', group: 'consonant_voiceless', groupLabel: 'Phụ âm Vô thanh (Không rung cổ)', example: 'help / hire', exampleIpa: '/help/', exampleVi: 'giúp đỡ; tuyển dụng',
    mouthTip: 'Thở nhẹ luồng hơi từ cổ họng ra (chú ý chữ h câm trong hour /aʊər/, honor /ˈɒnər/).' },

  // Nasal & Approximants (7 sounds)
  { symbol: '/m/', group: 'consonant_other', groupLabel: 'Âm Mũi & Lướt (7)', example: 'meet / time', exampleIpa: '/taɪm/', exampleVi: 'thời gian',
    mouthTip: 'Ngậm hai môi lại, đẩy âm vang qua mũi — luôn ngậm môi ở cuối từ (ti-me -> không bỏ /m/ cuối!).' },
  { symbol: '/n/', group: 'consonant_other', groupLabel: 'Âm Mũi & Lướt (7)', example: 'plan / sign', exampleIpa: '/plæn/', exampleVi: 'kế hoạch',
    mouthTip: 'Đầu lưỡi chạm lợi răng trên, âm vang qua mũi (g chữ cái đứng trước n hay câm như sign /saɪn/).' },
  { symbol: '/ŋ/', group: 'consonant_other', groupLabel: 'Âm Mũi & Lướt (7)', example: 'meeting / bank', exampleIpa: '/ˈmiːtɪŋ/', exampleVi: 'cuộc họp; ngân hàng',
    mouthTip: 'Cuống lưỡi nâng chặn ngạc mềm giống "ng" cuối (working, planning).' },
  { symbol: '/l/', group: 'consonant_other', groupLabel: 'Âm Mũi & Lướt (7)', example: 'list / email', exampleIpa: '/ˈiːmeɪl/', exampleVi: 'thư điện tử',
    mouthTip: 'Light L đầu từ (list): đầu lưỡi chạm lợi trên bật ra. Dark L cuối từ (email, call): giữ đầu lưỡi chạm lợi trên tạo âm ồ nhẹ.' },
  { symbol: '/r/', group: 'consonant_other', groupLabel: 'Âm Mũi & Lướt (7)', example: 'report / arrive', exampleIpa: '/rɪˈpɔːrt/', exampleVi: 'báo cáo; đến nơi',
    mouthTip: 'Uốn cong đầu lưỡi về sau KHÔNG chạm vòm miệng, môi hơi chu nhẹ (khác "r" rung lưỡi tiếng Việt!).' },
  { symbol: '/j/', group: 'consonant_other', groupLabel: 'Âm Mũi & Lướt (7)', example: 'year / yes / review', exampleIpa: '/jɪr/', exampleVi: 'năm; vâng',
    mouthTip: 'Nâng giữa lưỡi sát ngạc cứng lướt nhanh như âm "dờ/i" (KHÔNG phải chữ J!).' },
  { symbol: '/w/', group: 'consonant_other', groupLabel: 'Âm Mũi & Lướt (7)', example: 'work / week', exampleIpa: '/wɜːrk/', exampleVi: 'làm việc; tuần',
    mouthTip: 'Chu tròn môi nhỏ như chuẩn bị huýt sáo rồi mở nhanh ra âm sau.' },
];

export const PRONUNCIATION_RULES = [
  {
    id: 'end-s',
    title: '1. Quy tắc phát âm đuôi -s / -es (Danh từ số nhiều & Động từ ngôi 3 số ít)',
    source: 'Cambridge Dictionary Grammar',
    rows: [
      { case: '/s/ (Vô thanh)', rule: 'Khi âm cuối gốc từ là âm VÔ THANH: /p/, /t/, /k/, /f/, /θ/', examples: ['stops /stɒps/', 'reports /rɪˈpɔːrts/', 'works /wɜːrks/', 'laughs /læfs/', 'months /mʌnθs/'] },
      { case: '/ɪz/ (Thêm 1 âm tiết)', rule: 'Khi âm cuối gốc từ là âm RÍT (Sibilants): /s/, /z/, /ʃ/, /ʒ/, /tʃ/, /dʒ/ (-s, -ss, -x, -ch, -sh, -ce, -ge)', examples: ['buses /ˈbʌsɪz/', 'boxes /ˈbɒksɪz/', 'watches /ˈwɒtʃɪz/', 'manages /ˈmænɪdʒɪz/', 'prices /ˈpraɪsɪz/'] },
      { case: '/z/ (Hữu thanh)', rule: 'Các âm cuối HỮU THANH còn lại (/b, d, g, v, ð, m, n, ŋ, l, r/) hoặc mọi nguyên âm', examples: ['needs /niːdz/', 'calls /kɔːlz/', 'plans /plænz/', 'pays /peɪz/', 'employees /ɪmˈplɔɪiːz/'] },
    ],
  },
  {
    id: 'end-ed',
    title: '2. Quy tắc phát âm đuôi -ed (Quá khứ đơn V2 & Quá khứ phân từ V3/Tính từ)',
    source: 'Cambridge Dictionary & British Council',
    rows: [
      { case: '/ɪd/ (Thêm 1 âm tiết)', rule: 'CHỈ khi âm cuối gốc động từ là /t/ hoặc /d/', examples: ['wanted /ˈwɒntɪd/', 'needed /ˈniːdɪd/', 'updated /ˌʌpˈdeɪtɪd/', 'decided /dɪˈsaɪdɪd/'] },
      { case: '/t/ (Vô thanh, KHÔNG thêm tiết)', rule: 'Khi âm cuối gốc từ là âm VÔ THANH: /p/, /k/, /f/, /θ/, /s/, /ʃ/, /tʃ/', examples: ['worked /wɜːrkt/', 'stopped /stɒpt/', 'checked /tʃekt/', 'shipped /ʃɪpt/', 'finished /ˈfɪnɪʃt/'] },
      { case: '/d/ (Hữu thanh, KHÔNG thêm tiết)', rule: 'Mọi âm cuối HỮU THANH còn lại (/b, g, v, ð, z, ʒ, dʒ, m, n, ŋ, l, r/) và mọi nguyên âm', examples: ['cleaned /kliːnd/', 'confirmed /kənˈfɜːrmd/', 'delayed /dɪˈleɪd/', 'approved /əˈpruːvd/'] },
    ],
  },
  {
    id: 'stress',
    title: '3. Quy tắc Trọng âm từ (Word Stress) giúp nghe đúng & phân biệt Từ loại',
    source: 'British Council TeachingEnglish',
    rows: [
      { case: 'Danh từ / Tính từ 2 âm tiết', rule: 'Đa số nhấn âm tiết THỨ 1 (TA-ble, OF-fice, DOC-tor, PRE-sent)', examples: ['REcord (n: hồ sơ)', 'PREsent (n/adj)', 'PROject (n: dự án)', 'EXport (n: hàng xuất)'] },
      { case: 'Động từ 2 âm tiết', rule: 'Đa số nhấn âm tiết THỨ 2 (be-GIN, con-FIRM, ar-RIVE, re-QUEST)', examples: ['reCORD (v: ghi âm)', 'preSENT (v: trình bày)', 'proJECT (v: dự báo)', 'exPORT (v: xuất khẩu)'] },
      { case: 'Hậu tố -tion / -sion / -ic / -ity', rule: 'Trọng âm rơi ngay vào âm tiết ĐỨNG TRƯỚC các hậu tố này!', examples: ['inforMAtion', 'deCIsion', 'ecoNOMic', 'responsiBILity'] },
    ],
  },
  {
    id: 'connected',
    title: '4. Hiện tượng Nối âm & Lướt âm trong TOEIC Listening (Connected Speech)',
    source: 'BBC Learning English Pronunciation',
    rows: [
      { case: 'Phụ âm cuối + Nguyên âm đầu (C + V)', rule: 'Âm cuối từ trước tự động nối mượt sang đầu từ sau', examples: ['check in -> che-ckin', 'pick it up -> pi-ki-tup', 'turn it off -> tur-ni-toff', 'work at -> wor-kat'] },
      { case: 'Nhược hóa từ chức năng (Weak Forms)', rule: 'to, for, of, and, can, from đọc lướt nhanh dùng âm schwa /ə/', examples: ['want to -> wanna', 'going to -> gonna', 'for you -> fər-yu', 'a cup of tea -> a cu-pə tea'] },
    ],
  },
];

export interface SuffixRule {
  pos: 'Noun (Danh từ)' | 'Adjective (Tính từ)' | 'Adverb (Trạng từ)' | 'Verb (Động từ)';
  suffix: string;
  meaningOrUsage: string;
  examples: string[];
  toeicTrap?: string;
}

export const WORD_FORMATION_SUFFIXES: SuffixRule[] = [
  { pos: 'Noun (Danh từ)', suffix: '-tion / -sion / -ation', meaningOrUsage: 'Quá trình / Hành động / Kết quả (từ Động từ)', examples: ['inspect -> inspection', 'confirm -> confirmation', 'decide -> decision', 'approve -> approbation'], toeicTrap: 'Rất hay đứng sau a/an/the/tính từ sở hữu (his, our) trong Part 5.' },
  { pos: 'Noun (Danh từ)', suffix: '-ment', meaningOrUsage: 'Trạng thái / Kết quả / Tổ chức', examples: ['manage -> management', 'agree -> agreement', 'ship -> shipment', 'require -> requirement'] },
  { pos: 'Noun (Danh từ)', suffix: '-ness / -ity / -ance / -ence', meaningOrUsage: 'Tính chất danh từ hóa (từ Tính từ/Động từ)', examples: ['efficient -> efficiency', 'available -> availability', 'attend -> attendance', 'careful -> carefulness'] },
  { pos: 'Noun (Danh từ)', suffix: '-er / -or / -ant / -ist / -ee', meaningOrUsage: 'Danh từ CHỈ NGƯỜI (rất hay bẫy Người vs Vật ở Part 5!)', examples: ['apply -> applicant (người nộp đơn)', 'employ -> employer (chủ) vs employee (nhân viên)', 'supervise -> supervisor'] },
  { pos: 'Noun (Danh từ)', suffix: '-al (Dạng Bẫy Danh từ!)', meaningOrUsage: 'Hành động/Sự việc (từ một số Động từ cụ thể)', examples: ['approve -> approval', 'propose -> proposal', 'renew -> renewal', 'arrive -> arrival', 'refuse -> refusal'], toeicTrap: 'BẪY KINH ĐIỂN PART 5: Thấy đuôi -al cứ tưởng Tính từ nhưng approval/proposal/renewal/arrival là DANH TỪ!' },
  { pos: 'Adjective (Tính từ)', suffix: '-able / -ible / -ive / -ous / -ful / -less', meaningOrUsage: 'Miêu tả tính chất bổ nghĩa cho Danh từ hoặc sau Be/Seem/Remain', examples: ['reliably -> reliable', 'produce -> productive', 'compete -> competitive', 'care -> careful / careless'] },
  { pos: 'Adjective (Tính từ)', suffix: '-ly (Dạng Bẫy Tính từ!)', meaningOrUsage: 'Danh từ + -ly tạo TÍNH TỪ (chỉ thời gian/tính chất)', examples: ['timely (kịp thời)', 'costly (tốn kém)', 'friendly (thân thiện)', 'monthly / daily / quarterly'], toeicTrap: 'BẪY KINH ĐIỂN PART 5: "in a timely manner" (trong cụm a ___ manner cần Tính từ -> chọn timely, không nhầm là Trạng từ!).' },
  { pos: 'Adverb (Trạng từ)', suffix: '-ly (Adj + ly)', meaningOrUsage: 'Bổ nghĩa Động từ thường, Tính từ hoặc cả câu (trừ ngoại lệ trên)', examples: ['efficient -> efficiently', 'prompt -> promptly', 'significant -> significantly', 'previous -> previously'] },
  { pos: 'Verb (Động từ)', suffix: '-ize / -ify / -ate / -en', meaningOrUsage: 'Hành động ("làm cho thành...")', examples: ['modern -> modernize', 'simple -> simplify', 'update', 'wide -> widen', 'short -> shorten'] },
];

export interface IrregularVerb {
  v1: string;
  v2: string;
  v3: string;
  meaningVi: string;
  note?: string;
}

// Verified against Cambridge Dictionary Irregular Verbs reference
export const IRREGULAR_VERBS: IrregularVerb[] = [
  { v1: 'be', v2: 'was / were', v3: 'been', meaningVi: 'thì, là, ở' },
  { v1: 'become', v2: 'became', v3: 'become', meaningVi: 'trở nên' },
  { v1: 'begin', v2: 'began', v3: 'begun', meaningVi: 'bắt đầu' },
  { v1: 'break', v2: 'broke', v3: 'broken', meaningVi: 'làm hỏng, vỡ' },
  { v1: 'bring', v2: 'brought', v3: 'brought', meaningVi: 'mang theo' },
  { v1: 'build', v2: 'built', v3: 'built', meaningVi: 'xây dựng' },
  { v1: 'buy', v2: 'bought', v3: 'bought', meaningVi: 'mua' },
  { v1: 'catch', v2: 'caught', v3: 'caught', meaningVi: 'bắt kịp, đón (xe)' },
  { v1: 'choose', v2: 'chose', v3: 'chosen', meaningVi: 'lựa chọn' },
  { v1: 'come', v2: 'came', v3: 'come', meaningVi: 'đến' },
  { v1: 'cost', v2: 'cost', v3: 'cost', meaningVi: 'trị giá, tốn kém' },
  { v1: 'cut', v2: 'cut', v3: 'cut', meaningVi: 'cắt giảm' },
  { v1: 'deal', v2: 'dealt', v3: 'dealt', meaningVi: 'giải quyết, thỏa thuận' },
  { v1: 'do', v2: 'did', v3: 'done', meaningVi: 'làm' },
  { v1: 'draw', v2: 'drew', v3: 'drawn', meaningVi: 'vẽ, rút ra' },
  { v1: 'drive', v2: 'drove', v3: 'driven', meaningVi: 'lái xe' },
  { v1: 'eat', v2: 'ate', v3: 'eaten', meaningVi: 'ăn' },
  { v1: 'fall', v2: 'fell', v3: 'fallen', meaningVi: 'rơi, giảm xuống' },
  { v1: 'feel', v2: 'felt', v3: 'felt', meaningVi: 'cảm thấy' },
  { v1: 'find', v2: 'found', v3: 'found', meaningVi: 'tìm thấy' },
  { v1: 'fly', v2: 'flew', v3: 'flown', meaningVi: 'bay (chuyến bay)' },
  { v1: 'forget', v2: 'forgot', v3: 'forgotten', meaningVi: 'quên' },
  { v1: 'get', v2: 'got', v3: 'got / gotten (US)', meaningVi: 'nhận được, trở nên' },
  { v1: 'give', v2: 'gave', v3: 'given', meaningVi: 'đưa, trao cho' },
  { v1: 'go', v2: 'went', v3: 'gone', meaningVi: 'đi' },
  { v1: 'grow', v2: 'grew', v3: 'grown', meaningVi: 'tăng trưởng, phát triển' },
  { v1: 'have', v2: 'had', v3: 'had', meaningVi: 'có' },
  { v1: 'hear', v2: 'heard', v3: 'heard', meaningVi: 'nghe thấy' },
  { v1: 'hold', v2: 'held', v3: 'held', meaningVi: 'tổ chức (cuộc họp); cầm giữ' },
  { v1: 'keep', v2: 'kept', v3: 'kept', meaningVi: 'giữ, duy trì' },
  { v1: 'know', v2: 'knew', v3: 'known', meaningVi: 'biết' },
  { v1: 'lead', v2: 'led', v3: 'led', meaningVi: 'dẫn dắt, lãnh đạo' },
  { v1: 'leave', v2: 'left', v3: 'left', meaningVi: 'rời đi; để lại' },
  { v1: 'lend', v2: 'lent', v3: 'lent', meaningVi: 'cho mượn' },
  { v1: 'let', v2: 'let', v3: 'let', meaningVi: 'để cho' },
  { v1: 'lose', v2: 'lost', v3: 'lost', meaningVi: 'mất, thua' },
  { v1: 'make', v2: 'made', v3: 'made', meaningVi: 'làm, chế tạo' },
  { v1: 'mean', v2: 'meant', v3: 'meant', meaningVi: 'có nghĩa là' },
  { v1: 'meet', v2: 'met', v3: 'met', meaningVi: 'gặp gỡ; đáp ứng (hạn/yêu cầu)' },
  { v1: 'pay', v2: 'paid', v3: 'paid', meaningVi: 'thanh toán, trả tiền' },
  { v1: 'put', v2: 'put', v3: 'put', meaningVi: 'đặt, để' },
  { v1: 'read', v2: 'read (/red/)', v3: 'read (/red/)', meaningVi: 'đọc', note: 'Viết y hệt nhưng V2/V3 đọc là /red/ (giống màu đỏ)!' },
  { v1: 'ride', v2: 'rode', v3: 'ridden', meaningVi: 'đi xe (bus/train/bike)' },
  { v1: 'ring', v2: 'rang', v3: 'rung', meaningVi: 'rung chuông' },
  { v1: 'rise', v2: 'rose', v3: 'risen', meaningVi: 'tăng lên (nội động từ, không có O)', note: 'Khác với raise (raised-raised) là ngoại động từ cần Tân ngữ!' },
  { v1: 'run', v2: 'ran', v3: 'run', meaningVi: 'chạy; vận hành (công ty)' },
  { v1: 'say', v2: 'said', v3: 'said', meaningVi: 'nói rằng' },
  { v1: 'see', v2: 'saw', v3: 'seen', meaningVi: 'nhìn thấy, gặp' },
  { v1: 'sell', v2: 'sold', v3: 'sold', meaningVi: 'bán' },
  { v1: 'send', v2: 'sent', v3: 'sent', meaningVi: 'gửi đi' },
  { v1: 'set', v2: 'set', v3: 'set', meaningVi: 'đặt, thiết lập' },
  { v1: 'show', v2: 'showed', v3: 'shown', meaningVi: 'chỉ ra, trình bày' },
  { v1: 'shut', v2: 'shut', v3: 'shut', meaningVi: 'đóng cửa' },
  { v1: 'sit', v2: 'sat', v3: 'sat', meaningVi: 'ngồi' },
  { v1: 'speak', v2: 'spoke', v3: 'spoken', meaningVi: 'nói, phát biểu' },
  { v1: 'spend', v2: 'spent', v3: 'spent', meaningVi: 'chi tiêu; dành (thời gian)' },
  { v1: 'stand', v2: 'stood', v3: 'stood', meaningVi: 'đứng' },
  { v1: 'take', v2: 'took', v3: 'taken', meaningVi: 'lấy, mất (bao lâu)' },
  { v1: 'teach', v2: 'taught', v3: 'taught', meaningVi: 'giảng dạy' },
  { v1: 'tell', v2: 'told', v3: 'told', meaningVi: 'kể, bảo (ai đó)' },
  { v1: 'think', v2: 'thought', v3: 'thought', meaningVi: 'nghĩ' },
  { v1: 'understand', v2: 'understood', v3: 'understood', meaningVi: 'hiểu' },
  { v1: 'wear', v2: 'wore', v3: 'worn', meaningVi: 'mặc, đeo (Part 1 cực hay hỏi!)' },
  { v1: 'win', v2: 'won', v3: 'won', meaningVi: 'thắng (giải thưởng/hợp đồng)' },
  { v1: 'write', v2: 'wrote', v3: 'written', meaningVi: 'viết' },
];
