# Thiết kế thông điệp hỗ trợ

## Mục tiêu và nền tảng

50 thông điệp là nội dung gốc do nhóm dự án biên tập, không phải phản hồi lâm sàng. R09 là hướng dẫn WHO về ứng phó căng thẳng; R14 là hướng dẫn phổ thông. Các nguồn này chỉ cung cấp bối cảnh, không chứng minh rằng thư trong trò chơi có hiệu quả trị liệu. Các chiến lược cụ thể dựa trên R03/R06/R07/R09 vẫn có nguồn đang chờ xác minh toàn văn.

## Chiến lược hỗ trợ

| ID | Chiến lược | Mục tiêu biên tập | Giới hạn |
|---|---|---|---|
| S01 | Acknowledgement | Ghi nhận mà không phán xét | Không gắn nhãn bệnh lý |
| S02 | Grounding | Gợi ý chú ý đến hiện tại nếu người chơi muốn | Không phải bài tập điều trị đã kiểm định |
| S03 | Mental detachment | Tạm rời suy nghĩ trách nhiệm khi nghỉ | Không yêu cầu ngăn chặn suy nghĩ |
| S04 | Rest | Tôn trọng nhịp nghỉ do người chơi chọn | Không đưa khuyến nghị y khoa |
| S05 | Self-kindness | Khuyến khích tự đối thoại dịu dàng | Không phải thang đo self-compassion |
| S06 | Connection | Gợi ý kết nối an toàn, có ranh giới | Không giả định mọi quan hệ đều an toàn |
| S07 | Values-based action | Gợi ý một bước nhỏ tự lựa chọn | Không áp đặt mục tiêu sống |
| S08 | Positive experience | Ghi nhận trải nghiệm tích cực nếu có | Không yêu cầu phải vui |
| S09 | Maintain positive resource | Nhận diện nguồn lực chủ quan | Không đại diện sức khỏe tổng thể |
| S10 | Seek support | Nhắc đến hỗ trợ thích hợp khi cần | Không thay thế chuyên gia |

`supportive-strategies.json` ghi IDs, nguồn nền, phân loại quyết định thiết kế và trạng thái xác minh nguồn; `response-interpretations.json` liên kết từng mức với một hoặc nhiều chiến lược.

## Kiểm tra biên tập 50 thông điệp

Đã rà soát liên kết từng message với câu, polarity, mức trả lời và mục tiêu hỗ trợ:

- Q05 dùng ngôn ngữ về kết nối chủ quan, không phán xét mạng lưới bạn bè.
- Q06 giữ trọng tâm ở bước tiếp theo, không gọi là mục đích sống.
- Q07 hỗ trợ tự tử tế mà không mặc định người chơi mắc lỗi.
- Q08 khuyến khích hoạt động thư giãn do người chơi lựa chọn.
- Q03/Q04/Q09/Q10 không tự mâu thuẫn khi người chơi đồng thời báo cáo khó khăn và nguồn lực tích cực.
- Mọi câu trả lời giữ đủ 10 message contribution; composer sắp theo năm nhóm ổn định, không tạo nhãn tổng thể.

Văn phong là sáng tác hỗ trợ, không được xem là hiệu quả đã kiểm chứng. Validator kiểm tra quan hệ, ngôn từ tiếng Việt, nội dung điều trị/chẩn đoán bị cấm và strategy links; kiểm tra tự động không thay thế biên tập con người.
