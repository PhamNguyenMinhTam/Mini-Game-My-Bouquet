# Phương pháp dữ liệu daily care (chưa kích hoạt)

## Phạm vi

`knowledge-base/v2/daily-care.json` chuẩn bị 12 mục cho giai đoạn sau. Nó chưa được import vào runtime, chưa được nối vào UI, không điều khiển hoa, điểm, completion, notification, streak hoặc phần thưởng. Ba câu hỏi hiện hoạt vẫn là UI hiện hữu và không bị thay bằng bộ dữ liệu 12 mục.

## Domains và scale

12 domain gồm: trải nghiệm dễ chịu, cơ hội nghỉ, tự tử tế, kết nối, phục hồi sau ngủ, năng lượng, chú ý hiện tại, hoạt động do người chơi chọn, nhu cầu cơ thể, ăn uống, vận động phù hợp và khả năng tìm hỗ trợ.

Dataset có 5 loại thang:

- frequency 5 mức,
- perceived ease 5 mức,
- intensity 5 mức,
- support availability 5 mức,
- behavioral self-reflection 3 mức.

Tất cả là thứ bậc, không có điểm số hoặc giả định khoảng cách bằng nhau. “Bỏ qua” là trạng thái riêng (`value: null`), không phải mức 0. Mỗi đáp án chỉ ghi nhận cảm nhận và đi kèm phản hồi hỗ trợ không thay đổi phần thưởng.

## Căn cứ và giới hạn

R04/R14 cung cấp hướng dẫn đời sống phổ thông; R02 gợi ý trải nghiệm tích cực; R05/R07 gợi ý cô đơn/hỗ trợ; R09 là trang giới thiệu hướng dẫn stress; R13 là tài liệu EMA đang chờ xác minh. Các liên kết không chứng minh câu hỏi mới phù hợp lâm sàng. Bộ dữ liệu không phải EMA nghiên cứu: không có lịch lấy mẫu, thiết kế phân tích hay phê duyệt đạo đức.

## Điều kiện trước khi tích hợp

Kiểm tra trải nghiệm skip/stop, nội dung đa dạng về khả năng thể chất, ngôn ngữ không phán xét, truy cập bàn phím/screen reader, privacy review và kiểm thử không có phụ thuộc phần thưởng. Chỉ đưa vào runtime sau quyết định scope riêng; STEP 03.1 không kích hoạt tính năng này.
