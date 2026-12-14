# Ma trận truy xuất nghiên cứu và triển khai

`knowledge-base/v2/research-traceability.json` là ma trận máy đọc được; ma trận này tóm tắt cách truy từ requirement qua data đến implementation/test. 145 entry bao gồm 10 câu, 50 diễn giải, 10 strategy, 50 visual specs, 12 daily-care mục, thang trả lời và 12 nhóm tính năng.

| Thành phần | Nguồn dữ liệu | Mã truy xuất | Implementation | Kiểm thử chính |
|---|---|---|---|---|
| Câu hỏi và polarity | `questions.json`, `research-metadata.json` | Q01–Q10 | Questionnaire UI | KB và frontend tests |
| Thang trả lời | `response-scales.json` | SCALE-frequency_5 | Questionnaire UI | KB/frontend tests |
| Diễn giải | `response-interpretations.json` | I001–I050 | Backend letter composer/data resolution | KB/backend tests |
| Chiến lược | `supportive-strategies.json` | S01–S10 | Interpretation/message data | KB/backend tests |
| Hoa và bằng chứng | `flowers.json`, `flower-evidence.json` | F001–F050 / E001–E050 | Flower catalog/journal | KB/frontend tests |
| Visual specs | `flower-visual-specifications.json` | VS001–VS050 | STEP 04 preparation only | KB tests; all remain pending |
| Daily care | `daily-care.json` | D01–D12 | Chưa nối vào runtime | Validator riêng |
| Gameplay, privacy, reward | `game-design-evidence.json` | BR01–BR12, feature IDs | App, storage, care, composer | Frontend/backend tests |

Mỗi entry ghi source IDs, evidence classification, business rules, implementation files, test references và source verification status. `pending_verification` được giữ nguyên khi nguồn sơ cấp chưa đọc hoặc khi hình thái chưa được đối chiếu. Không có entry nào làm biến nghiên cứu thành kết quả lâm sàng.
