# Thiết kế thang trả lời

## Thang dùng trong knowledge base

| Giá trị | Mã | Nhãn |
|---:|---|---|
| 0 | `NEVER` | Không bao giờ |
| 1 | `RARELY` | Hiếm khi |
| 2 | `SOMETIMES` | Thỉnh thoảng |
| 3 | `OFTEN` | Khá thường xuyên |
| 4 | `VERY_OFTEN` | Rất thường xuyên |

Hướng dẫn hiển thị: **“Trong 2 tuần gần đây...”**. Cả 10 câu dùng cùng thang `frequency_5` và kỳ hồi tưởng 14 ngày. Mỗi lựa chọn tương ứng với một giá trị nguyên từ 0 đến 4.

## Lý do thiết kế

- Một thang tần suất thống nhất giúp câu hỏi về trải nghiệm khó khăn và trải nghiệm tích cực dễ đọc liền mạch trong trò chơi.
- Năm mức là lựa chọn thiết kế cho knowledge base, không phải tuyên bố tương đương với thang nghiên cứu khác.
- WHO-5 sử dụng sáu mức đáp ứng; PSS gốc dùng các lựa chọn tần suất với kỳ hồi tưởng một tháng. Khác biệt này được giữ rõ trong metadata, không nội suy điểm số từ các công cụ đó.
- Kỳ 14 ngày được dùng thống nhất trong bản thiết kế này; điều đó không chứng minh độ tin cậy hoặc giá trị đo lường của bộ câu hỏi.

## Chiều câu hỏi và ánh xạ

`NEGATIVE` mô tả trải nghiệm khó khăn; `POSITIVE` mô tả trải nghiệm tích cực. Giá trị là tần suất tự báo cáo của chính câu hỏi, không đảo chiều theo chiều câu. Ví dụ, giá trị 4 ở câu tiêu cực vẫn ánh xạ trực tiếp đến hoa có `answerValue: 4`; nó không bị chuyển thành điểm sức khỏe thấp/cao.

Không có tổng điểm, trọng số, phân loại người chơi hay ngưỡng diễn giải. Thang chỉ là đầu vào tra cứu hoa trong bộ dữ liệu nghiên cứu. Gameplay hiện tại vẫn dùng năm câu hỏi và 25 hoa riêng.
