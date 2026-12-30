# Shadowing

Trang luyện shadowing tiếng Anh với video YouTube. Dán link và lời thoại, bấm từng câu để nghe, ghi âm, so sánh và xem điểm.

Thư viện, bản ghi âm và điểm chỉ nằm trong trình duyệt của người dùng. Để chấm điểm, trang dùng tính năng nhận dạng giọng nói của trình duyệt; tính năng này có thể gửi giọng nói tới nhà cung cấp trình duyệt.

Sửa file trong `src/`, rồi chạy `python3 build.py` để tạo lại `index.html`.

## Cách luyện

Mỗi đoạn dài 3 đến 5 câu và đi qua 5 bước: nghe hiểu, nói thầm, nói theo khi còn chữ, sửa câu khó, nói đuổi khi che chữ. Cụm đã lưu được ôn ngắt quãng sau 1, 3, 7, 16 và 35 ngày.

Trình tự dựa trên Kadota & Tamai (2004), Shiki và cộng sự (2010, khoảng 5 lượt thì chững lại) và bài tổng quan của Hamada (2018, https://doi.org/10.1177/0033688218771380).

## Kiểm tra

`tests/page.js`, `tests/phrases.js`, `tests/path.js` và `tests/gaps.js` dùng YouTube, micro và nhận dạng giọng nói giả.

## Dịch và ghi chú

Khi người dùng chọn chữ, phần chữ đó và câu chứa nó được gửi tới MyMemory để dịch; từ khó được tra ở dictionaryapi.dev. Khi MyMemory hết lượt trong ngày, trang dùng bộ dịch có sẵn của Chrome nếu có. Ghi chú chỉ lưu trong trình duyệt. `tests/notes.js` kiểm tra phần này với máy chủ dịch giả.

## Cả video và gạch nối cụm

Cách luyện "Cả video" cho nói song song từ đầu tới cuối qua ba vòng: đủ chữ, còn chữ đầu mỗi cụm, che hết chữ. `src/chunks.js` chia câu thành cụm bằng quy tắc nên đôi khi chia lệch. `tests/whole.js` kiểm tra phần này.

## Giao diện

Nhãn dùng tiếng Anh ngắn, tiếng Việt chỉ dành cho phần nghĩa. Lộ trình chính là Passages (Listen, Whisper, Shadow, Fix, Blind) rồi Full video (Script, Cues, Blind); Sentence, Dictation và Fill in là bài luyện thêm.
