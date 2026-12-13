# Thiết kế thông điệp

Knowledge base lưu 50 thông điệp tiếng Việt độc lập, mỗi thông điệp thuộc đúng một hoa, một câu hỏi, một mức trả lời và một nhóm tự sự. Đây là lời nhắn hỗ trợ tinh thần do dự án soạn, không phải phản hồi được cá nhân hóa về sức khỏe.

## Nhóm tự sự

| Nhóm | Câu hỏi | Vai trò |
|---|---|---|
| `ACKNOWLEDGEMENT` | Q01–Q02 | Ghi nhận áp lực và trải nghiệm tâm trí do người chơi tự báo cáo. |
| `RECOVERY` | Q03–Q04, Q08 | Gợi suy ngẫm về nghỉ ngơi, năng lượng và thời gian riêng. |
| `CONNECTION` | Q05, Q10 | Nhắc đến kết nối có ý nghĩa và sự hỗ trợ tinh thần. |
| `PERSPECTIVE` | Q06–Q07 | Mở ra góc nhìn dịu dàng về bất định và lòng tử tế với bản thân. |
| `ENCOURAGEMENT` | Q09 | Kết thúc bằng lời động viên nhẹ nhàng. |

## Nguyên tắc biên tập

- Mỗi mục đứng độc lập và dùng giọng điệu gần gũi, không phán xét.
- Thông điệp xưng hô với người đọc là “bạn”; không thêm lời chào lặp lại hoặc đoạn kết dùng chung.
- Nội dung không chẩn đoán, không hứa hẹn chữa khỏi, không đưa khuyến nghị điều trị và không khẳng định hoa có tác dụng sức khỏe.
- Hình ảnh hoa chỉ là chủ đề văn chương. Thông điệp không suy ra tính cách, hoàn cảnh hay quan hệ của người chơi từ đáp án.

## Kiểm tra dữ liệu

Validator kiểm tra mỗi hoa có đúng một thông điệp liên kết, ID/hoa/câu/mức trả lời khớp nhau, locale `vi-VN`, nhóm tự sự hợp lệ và các cụm tuyên bố điều trị/chẩn đoán không được hỗ trợ. Các thông điệp chuẩn nằm trong `knowledge-base/v2/messages.json`; không được ghép vào API hay luồng gameplay trong bước này.
