# Thang trả lời và quy tắc diễn giải

## Thang tần suất

| Giá trị | Nhãn |
|---:|---|
| 0 | Không bao giờ |
| 1 | Hiếm khi |
| 2 | Thỉnh thoảng |
| 3 | Khá thường xuyên |
| 4 | Rất thường xuyên |

Hướng dẫn: **“Trong 2 tuần gần đây...”**. Các mục được viết mới bằng tiếng Việt. Khung 14 ngày tham khảo WHO-5; nhãn tần suất và khái niệm áp lực tham khảo R01. WHO-5 gốc có sáu mức; PSS gốc có khung một tháng. My Bouquet không sao chép các mục, không dùng điểm hoặc tuyên bố tương đương.

Đây là thang thứ bậc do dự án tự viết. Không giả định khoảng cách giữa mức bằng nhau; không cộng, đảo chiều, chuẩn hóa hoặc áp dụng ngưỡng. Không có giá trị mặc định hoặc “bỏ qua = 0”. Người chơi có thể hoãn; chỉ bộ câu hỏi đủ 10 câu mới tạo bó hoa, còn phần dở dang được giữ để tiếp tục.

## Quy tắc 50 diễn giải

`response-interpretations.json` ghi rõ mỗi câu/mức: construct, polarity, trải nghiệm tự báo cáo, diễn giải trung tính, mục tiêu hỗ trợ, strategy IDs, flower/message IDs, nguồn tham khảo và giới hạn.

- Với `NEGATIVE`, giá trị cao chỉ biểu thị tần suất tự báo cáo cao hơn ở mục cụ thể; không đo mức độ lâm sàng, nguyên nhân hay chẩn đoán.
- Với `POSITIVE`, giá trị thấp chỉ biểu thị tần suất trải nghiệm tích cực thấp hơn ở mục cụ thể; không chứng minh có rối loạn hoặc khó khăn lâm sàng.
- Không tạo “điểm sức khỏe”, hồ sơ người chơi, xếp hạng hoa hoặc tổng kết trạng thái cảm xúc.
- Đáp án giữ nguyên khi ánh xạ hoa; không đảo chiều theo polarity.

## Polarity và hiệu chỉnh câu hỏi

Q01–Q03, Q05–Q06 là mục khó khăn (`NEGATIVE`). Q04, Q07–Q10 là trải nghiệm tích cực (`POSITIVE`). Q05 không giả định người chơi đang ở cạnh người khác; Q07 không giả định đã mắc lỗi; Q08 đo thời gian cho hoạt động thư giãn do người chơi chọn, tách khỏi Q02 về suy nghĩ trách nhiệm còn vướng khi nghỉ.

Các diễn giải là quy tắc biên tập sản phẩm, không phải kết quả đã được kiểm chứng. Mục tiêu là ghi nhận, lựa chọn hỗ trợ dịu dàng và giữ quyền tự chủ; không khuyên dùng thay tư vấn chuyên môn.
