# Khung nghiên cứu và kiểm toán dữ liệu

## Mục tiêu

STEP 03.1 kiểm tra mối liên hệ giữa tài liệu tham khảo, câu hỏi tự suy ngẫm, cách diễn giải, hoa, thông điệp và cơ chế trò chơi. Bộ dữ liệu `knowledge-base/v2/` là nội dung thiết kế của My Bouquet, không phải công cụ sàng lọc, chẩn đoán hoặc can thiệp đã được xác nhận.

## Bảy lớp truy xuất

| Lớp | Nội dung | Bằng chứng/đầu ra chuẩn |
|---|---|---|
| 1. Nguồn | Nghiên cứu, hướng dẫn sức khỏe, biểu tượng lịch sử và tài liệu thực vật | `research-sources.json`; trạng thái `verified` chỉ áp dụng cho finding trong phạm vi đã đọc |
| 2. Cấu trúc khái niệm | Áp lực cảm nhận, tách rời tâm trí, năng lượng, phục hồi, cô đơn, tự tử tế, niềm vui và hỗ trợ | `questions.json`, metadata nghiên cứu |
| 3. Câu hỏi và thang | 10 mục tự soạn; 5 mức tần suất; khung 14 ngày | `questions.json`, `response-scales.json` |
| 4. Diễn giải và hỗ trợ | 50 bản ghi theo câu/đáp án; 10 chiến lược biên tập | `response-interpretations.json`, `supportive-strategies.json` |
| 5. Hoa | 50 ánh xạ; biểu tượng có nguồn, ẩn dụ thực vật hoặc liên tưởng sáng tác | `flowers.json`, `flower-evidence.json` |
| 6. Nội dung và tự sự | 50 thông điệp tương ứng; 5 nhóm thư; composer tất định | `messages.json`, `narrative-groups.json`, `letterComposer.js` |
| 7. Sản phẩm và an toàn | Tự nguyện, quyền dừng, phần thưởng không phụ thuộc cảm xúc, quyền riêng tư và đánh giá | `game-design-evidence.json`, `research-traceability.json` |

## Quy ước bằng chứng

- `validated_instrument`, `peer_reviewed_research`, `official_health_guidance`, `historical_symbolism`, `botanical_reference` và `project_design_decision` là các loại bằng chứng khác nhau, không thể thay thế cho nhau.
- `documented_symbolism` chỉ ghi một liên hệ cụ thể trong tài liệu văn hóa; không hàm ý ý nghĩa phổ quát hay tác động tâm lý.
- `botanical_metaphor` là một phép liên tưởng của dự án dựa trên đặc điểm thực vật được nguồn nêu rõ.
- `project_interpretation` và `design_hypothesis` không được gọi là kết quả nghiên cứu.
- Nguồn không đọc được nội dung sơ cấp được đánh dấu `pending_verification`; ngày kiểm tra truy cập không được dùng thay cho ngày xác minh.

## Kiến trúc và phiên bản

- Knowledge Base API: `2.2.0`; nội dung/dataset: `3.2.0`; schema dữ liệu: `1`; save schema: `3`; composition: `2.2.0`.
- Các ID Q/F/M, base-5 10 câu/5 mức và quy tắc nhận dạng bó hoa được giữ nguyên. Save/letter `2.0.0` vẫn được đọc; không migrate ngầm dữ liệu cũ sang nội dung mới.
- `knowledge-base/runtime.js` chỉ đưa dữ liệu cần cho gameplay vào runtime. Nghiên cứu, ma trận, giải thích và visual specs chỉ được nạp trong index kiểm toán.
- Daily care mở rộng là dữ liệu `planned_not_activated`; không kết nối UI.
- Release manifest hiện khóa ở trạng thái `frozen_with_evidence_blockers`; chưa sẵn sàng cho STEP 04.

## Kiểm định

Từ thư mục `knowledge-base/`:

```bash
npm test
```

Validator kiểm tra số lượng, uniqueness, polarity, tham chiếu chéo, trạng thái nguồn, giới hạn phi lâm sàng, visual specs, daily care, traceability và release manifest. Kiểm định cấu trúc không chứng minh tính khoa học, chất lượng văn phong hay độ chính xác thực vật.
