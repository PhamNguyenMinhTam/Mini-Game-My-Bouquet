# Phương pháp nghiên cứu và tổ chức dữ liệu

## Mục đích và phạm vi

Knowledge base `knowledge-base/v2/` là bộ dữ liệu nghiên cứu độc lập dành cho bước thiết kế tiếp theo của My Bouquet. Bản này mô tả 10 câu hỏi tự suy ngẫm, một thang tần suất năm mức, 50 ánh xạ hoa, 50 thông điệp và hồ sơ nguồn tương ứng.

Đây không phải công cụ sàng lọc, chẩn đoán hay đo lường đã được kiểm định. STEP 02 không nối bộ dữ liệu vào gameplay, không thay đổi API, không thay thế năm câu hỏi/25 hoa đang chạy và không tác động các thư hiện có.

## Cách xây dựng

1. Xác định các chủ đề tự suy ngẫm và tham khảo nguồn nghiên cứu hoặc hướng dẫn phù hợp để định nghĩa phạm vi; không sao chép câu hỏi, cấu trúc tính điểm hay nội dung được cấp phép của thang đo khác.
2. Viết câu hỏi mới bằng tiếng Việt, ghi rõ chiều câu hỏi, kỳ hồi tưởng, nhóm nội dung và nguồn khái niệm.
3. Dùng cùng một thang tần suất trong 14 ngày cho cả 10 câu. Giá trị đáp án giữ nguyên theo thứ tự lựa chọn; không tính tổng điểm hay đảo chiều thành điểm sức khỏe.
4. Ghép từng cặp câu hỏi/mức trả lời với đúng một hoa, một thông điệp và một hồ sơ bằng chứng. Ghi rõ đâu là biểu tượng được nguồn tham khảo ghi nhận, đâu là ẩn dụ thực vật, đâu là diễn giải biên tập của dự án.
5. Kiểm định tính đầy đủ, duy nhất và tham chiếu chéo bằng validator và bài kiểm thử Node.js.

## Quy ước bằng chứng

- `documented_symbolism`: một số liên hệ biểu tượng có nguồn văn hóa cụ thể (F01/F02). Các nguồn cho thấy ý nghĩa có thể thay đổi theo thời kỳ và danh sách; không xem biểu tượng là ý nghĩa phổ quát hay tác động tâm lý.
- `botanical_metaphor`: đặc điểm sinh trưởng thực vật được nguồn thực vật học xác nhận, dùng như ẩn dụ thiết kế riêng (B01).
- `project_interpretation`: liên tưởng sáng tác của My Bouquet, không yêu cầu nguồn chứng minh ý nghĩa của loài hoa.

Các bài báo không truy cập được toàn văn không được ghi nhận là đã đọc toàn văn. Đối với các nguồn đó, tài liệu chỉ nêu metadata đã đối chiếu hoặc giới hạn truy cập đã gặp.

## Tệp chuẩn

- `knowledge-base/v2/manifest.json`: phiên bản, locale, số lượng và tuyên bố không phải công cụ lâm sàng.
- `response-scales.json`, `questions.json`, `narrative-groups.json`: thang, câu hỏi và nhóm nội dung.
- `flowers.json`, `messages.json`, `flower-evidence.json`: ánh xạ, nội dung và căn cứ của từng mục.
- `research-sources.json`: metadata nguồn, cách áp dụng và giới hạn.
- `knowledge-base/index.js`: API chỉ đọc để tải, kiểm định và tra cứu dữ liệu.

Chạy kiểm định tự động từ thư mục `knowledge-base/`:

```bash
npm test
```

## Trạng thái

Đây là phiên bản nghiên cứu nội bộ, chưa được đánh giá với người dùng hoặc chuyên gia lâm sàng. Nội dung nguồn có thể được cập nhật trong các phiên bản sau; mọi thay đổi cần giữ rõ ranh giới giữa bằng chứng, ẩn dụ và sáng tác.
