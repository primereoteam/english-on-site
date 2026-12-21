'use strict';
// The first option in each multiple-choice item is the key; the UI rotates options.
const BANK = [
{
 terms:[
 ['outstanding','còn chưa xong','Outstanding là tính từ: Two checks are still outstanding. Không phải “xuất sắc” trong ngữ cảnh tiến độ.'],
 ['awaiting approval','đang chờ phê duyệt','Awaiting đi thẳng với danh từ, không thêm for: awaiting approval.'],
 ['under review','đang được xem xét/QA','Under review là cụm cố định. The drawings are under review nói về trạng thái hiện tại.'],
 ['issue an update','phát hành bản cập nhật','Issue ở đây là động từ “phát hành”; an update là danh từ đếm được số ít.'],
 ['running behind','đang chậm so với kế hoạch','We’re running behind dùng hiện tại tiếp diễn cho việc đang bị chậm.'],
 ['flag a delay','báo trước một nguy cơ trễ','Flag là báo để người khác chú ý, chưa có nghĩa là đã xác nhận bị trễ.']
 ],
 listen:[
 ['The bottom steel is ready for review, but the top steel still needs checking.','Phần dưới đã sẵn sàng QA; phần trên vẫn cần kiểm.','Các từ but và still đối chiếu hai trạng thái. Needs checking = needs to be checked.',['BTM sẵn sàng QA, TOP chưa kiểm xong.','TOP đã QA, BTM chưa kiểm.','Cả TOP và BTM đã được phát hành.']],
 ['We are waiting on the updated section before we can finish the schedule.','Cần mặt cắt cập nhật trước khi có thể hoàn tất SCH.','Waiting on = đang chờ nhận; before chỉ việc phải xảy ra trước.',['Đang chờ mặt cắt cập nhật.','Đang chờ giao thép.','SCH đã phát hành rồi.']],
 ['I sent the mark-up this morning and will issue the schedule after lunch.','Tôi gửi bản đánh dấu sáng nay và sẽ phát hành SCH sau bữa trưa.','Sent là quá khứ của send; will issue là việc sẽ làm.'],
 ['Two beam checks are still outstanding.','Còn hai mục kiểm tra dầm chưa xong.','Outstanding sau are nói về trạng thái chưa hoàn tất.'],
 ['We can issue the slab schedule today if the site team confirms the detail.','Có thể phát hành SCH sàn hôm nay nếu đội công trường xác nhận chi tiết.','If đặt điều kiện; sau if ở đây dùng confirms, không dùng will confirm.'],
 ['The revised drawing has arrived, so we can pick the check back up.','Bản vẽ sửa đã về nên mình có thể kiểm tiếp.','Has arrived nhấn mạnh đã nhận và dùng được lúc này; pick back up = tiếp tục lại.']
 ],
 read:[
 ['QA checked the beam bars this morning. The starters are still outstanding. Send the beam check now and wait for the starter review.','What can you send now?',['The beam check','The starter review','Both checks'],'Send the beam check now cho phép gửi phần dầm; still outstanding nghĩa là phần starter chưa xong.'],
 ['The first draft is ready for review. Do not send it to site until the reviewer signs off.','What needs to happen before it goes to site?',['The reviewer needs to sign off','Site needs to return a new drawing','The first draft needs to be deleted'],'Until đặt mốc phải chờ. Sign off = duyệt/chấp thuận.'],
 ['Nghia: I can issue the SCH this afternoon. Mia: The section just changed. Hold the issue, but keep working on the unaffected bars.','What should Nghia continue working on?',['The unaffected bars','The changed section only','The delivery booking'],'Hold the issue = chưa phát hành; keep working on = vẫn tiếp tục làm thanh không bị ảnh hưởng.'],
 ['The schedule is nearly complete. We have not measured the edge bars yet. I will let you know by 3 pm whether we can issue today.','What is promised by 3 pm?',['An update on whether it can be issued','The final schedule','The updated edge detail'],'By 3 pm đi với let you know: hứa báo tình trạng, không hứa phát hành SCH.'],
 ['The column schedule was issued yesterday. The QA snapshot was added this morning. No further mark-up is required.','What was added this morning?',['The QA snapshot','The column schedule','A further mark-up'],'Was added this morning chỉ ảnh QA; was issued yesterday chỉ SCH cột.']
 ],
 grammar:[
 ['mc','The site team ___ the section yesterday.',['sent','has sent','will send'],'Yesterday là mốc quá khứ đã kết thúc, dùng sent (quá khứ đơn).'],
 ['fix','Two checks is still outstanding.','Two checks are still outstanding.','Chủ ngữ two checks là số nhiều nên dùng are. Nghĩa: còn hai mục chưa xong.'],
 ['order',"We will send the schedule once QA is complete",'Once + hiện tại đơn (is) sau mệnh đề tương lai. Nghĩa: sẽ gửi SCH khi QA xong.'],
 ['mc','We ___ the starter check yet.',['haven’t finished','didn’t finishing','haven’t finish'],'Yet ở cuối câu phủ định thường đi với hiện tại hoàn thành; have + V3 finished.'],
 ['fix','The drawing is on review.','The drawing is under review.','Under review là cách nói “đang được xem xét”, không dùng on review.'],
 ['order',"The top steel still needs checking",'Still đứng trước needs để nói việc vẫn chưa xong. Needs checking = cần được kiểm.']
 ],
 write:[
 ['The starters are still ___, so I can’t close the QA check.','outstanding','Outstanding diễn tả việc chưa xong; still nhấn mạnh tình trạng đó vẫn còn.'],
 ['The RDP is ready ___ review.','for','Ready for + danh từ chỉ mục đích. Ready for review = sẵn sàng để QA.'],
 ['We are ___ approval before we issue the revision.','awaiting','Awaiting đi trực tiếp với approval, không cần thêm for.'],
 ['Soạn tin 2 câu: BTM đã xong; cần QA TOP; không hứa chắc giờ phát hành.','The bottom steel is complete, but the top steel still needs checking. I’ll confirm the issue time once QA is complete.','Check: có nêu hai trạng thái và nói bước tiếp theo mà không hứa giờ cố định?'],
 ['Báo với site rằng mặt cắt mới vẫn chưa tới và bạn sẽ cập nhật trước 3 giờ.','We’re still waiting on the revised section. I’ll give you an update by 3 pm.','Check: by 3 pm là giờ báo tiến độ, không phải giờ gửi SCH.']
 ],
 role:[
 ['Bạn chưa nhận mặt cắt mới. Báo phần đã làm được, phần đang chờ và giờ báo lại.','Can you give me a quick update on the slab schedule?','What can we issue before the section comes through?','The slab BTM check is complete. We’re still waiting on the revised section for TOP, so I’ll give you an update by three.'],
 ['Một bản QA gửi hôm qua đã bị thay thế. Báo bản đúng và kiểm người nghe hiểu chưa.','Is the QA mark-up you sent yesterday still current?','Which version should I pass on to site?','No, please use the mark-up I sent this morning. It replaces yesterday’s version.']
 ]
},
{
 terms:[
 ['no later than','không muộn hơn','No later than Thursday = vào hoặc trước thứ Năm.'],
 ['reschedule','đổi lịch','Reschedule the review = đổi lịch QA, không nói reschedule to the review.'],
 ['allow time for','chừa thời gian cho','Allow time for + danh từ: allow time for QA.'],
 ['booking','lịch đã đặt','A delivery booking là một lịch giao đã đặt; booked là dạng quá khứ/phân từ.'],
 ['meet the deadline','kịp hạn chót','Meet ở đây là đáp ứng, không phải gặp người.'],
 ['turnaround time','thời gian xử lý từ lúc nhận đến lúc trả','A two-day turnaround = thời gian xử lý hai ngày; two-day không thêm s trước danh từ.']
 ],
 listen:[
 ['The schedule is due by ten on Thursday, but delivery stays on Monday.','SCH hạn 10 giờ thứ Năm, lịch giao vẫn thứ Hai.','By ten = chậm nhất 10 giờ; stays chỉ mốc giao không đổi.',['SCH trước 10 giờ thứ Năm; giao thứ Hai.','SCH thứ Hai; giao thứ Năm.','Cả hai mốc đổi sang thứ Năm.']],
 ['If we get the mark-up by noon, we can review it this afternoon.','Nếu nhận mark-up trước hoặc vào trưa, có thể QA chiều nay.','If là điều kiện; this afternoon thuộc bước review.',['QA chiều nay nếu nhận mark-up kịp trưa.','QA hoàn tất trước trưa.','Mark-up sẽ được gửi vào thứ Hai.']],
 ['Please allow one working day for the check.','Vui lòng chừa một ngày làm việc để kiểm.','Allow time for + công việc cần thời gian; working day không phải ngày lịch bất kỳ.'],
 ['The truck is booked for Monday morning.','Xe giao hàng đã đặt lịch sáng thứ Hai.','Booked for + thời điểm đã đặt.'],
 ['Can we push the review back to Friday?','Có thể dời QA muộn sang thứ Sáu không?','Push back = dời muộn, ngược với bring forward.'],
 ['I can send the draft today, but the final issue will be tomorrow morning.','Tôi có thể gửi bản nháp hôm nay, bản chính thức sẽ phát hành sáng mai.','But đối chiếu draft và final issue; đừng gộp hai mốc.']
 ],
 read:[
 ['Review: Wednesday 2 pm. Final schedule due: Thursday 10 am. Delivery: Monday 7 am. Allow one working day for QA on any revised sheet.','When is the final schedule due?',['Thursday at 10 am','Wednesday at 2 pm','Monday at 7 am'],'Due đi với hạn nộp SCH; các giờ còn lại là QA và giao.'],
 ['The pour has moved from Friday to Monday. The delivery booking is unchanged.','What changed?',['The pour date','The delivery booking','The approved revision'],'Has moved from X to Y nói lịch đổ đổi; unchanged là không đổi.'],
 ['Please send the first draft by Tuesday. We will review it on Wednesday, and the final issue is due on Friday.','When will QA take place?',['Wednesday','Tuesday','Friday'],'On Wednesday bổ nghĩa cho review, còn by Tuesday là hạn bản draft.'],
 ['Supplier: The truck can come Monday morning or Tuesday afternoon. Site: We can only unload in the morning.','Which slot suits site?',['Monday morning','Tuesday afternoon','Either slot'],'Only unload in the morning là điều kiện loại ca chiều thứ Ba.'],
 ['We can bring QA forward to Wednesday if the latest plan arrives on Tuesday. Otherwise, keep the Thursday review.','What if the plan does not arrive on Tuesday?',['Keep the Thursday review','Change the delivery to Tuesday','Review on Wednesday anyway'],'Otherwise = nếu điều kiện trước đó không xảy ra.']
 ],
 grammar:[
 ['mc','Send the schedule ___ Friday at the latest.',['by','until','since'],'At the latest xác định hạn chót; dùng by + mốc hạn.'],
 ['fix','The truck is booked in Monday morning.','The truck is booked for Monday morning.','Booked for + khung giờ đã đặt; on Monday morning cũng dùng trong câu nói xe đến khi nào.'],
 ['order','Could we move the review to Wednesday','Move something to + mốc mới. Could we mở câu đề nghị.'],
 ['mc','I’ll be on site ___ 9 am to noon.',['from','by','on'],'From ... to ... chỉ khoảng từ 9 giờ đến trưa.'],
 ['fix','The review will starts at two.','The review will start at two.','Sau will dùng động từ nguyên mẫu start; at đứng với giờ cụ thể.'],
 ['order','The delivery is still booked for Monday','Still đứng sau is, nhấn mạnh lịch giao không đổi.']
 ],
 write:[
 ['Please send the draft ___ noon at the latest.','by','By noon = muộn nhất là trưa; at the latest làm rõ hạn.'],
 ['The truck is booked ___ Monday morning.','for','Booked for + mốc đã đặt.'],
 ['Could we ___ the QA check to Wednesday? Thursday is too late.','bring forward','Bring forward = dời sớm, đúng vì thứ Tư trước thứ Năm.',['move','reschedule']],
 ['Nhắc lại hai mốc: SCH thứ Năm 10 giờ, giao thứ Hai sáng.','Just to confirm, the schedule is due by 10 am on Thursday, and delivery is booked for Monday morning.','Check: có phân biệt by deadline và delivery đã đặt?'],
 ['Xin dời QA từ thứ Năm lên thứ Tư, không đổi lịch giao.','Could we bring the review forward to Wednesday? The delivery can stay as booked.','Check: nói mốc mới và việc giữ nguyên.']
 ],
 role:[
 ['Xác nhận riêng giờ nộp SCH và giờ xe giao. Đề nghị đưa QA lên sớm một ngày.','Can we still meet the deadline if we review it on Thursday?','Do we need to move the delivery as well?','Could we review it on Wednesday instead? That gives us time to issue by Thursday without changing Monday’s delivery.'],
 ['Bạn có hai lựa chọn giờ giao, nhưng site chỉ dỡ hàng buổi sáng. Đồng ý một khung giờ.','We can deliver Monday morning or Tuesday afternoon. Which works for you?','What time can we start unloading?','Monday morning works better. Could you confirm the exact arrival time?']
 ]
},
{
 terms:[
 ['top of concrete','mặt trên bê tông','Top of concrete có thể viết TOC nếu quy ước dự án định nghĩa như vậy.'],
 ['reduced level','cao độ quy về mốc chuẩn','Reduced level viết tắt RL; hỏi RL nào đang áp dụng.'],
 ['section cut','vị trí mặt cắt','Check where the section is cut = xem mặt cắt lấy tại vị trí nào.'],
 ['dimension line','đường kích thước','Dimension line là nét thể hiện kích thước, không phải mép bê tông.'],
 ['underside','mặt dưới','The underside of the slab = mặt dưới sàn; nghĩa gần với soffit trong tình huống này.'],
 ['point of reference','điểm dùng làm mốc','Cụm of reference bổ nghĩa cho point, chỉ mốc đo/đối chiếu.']
 ],
 listen:[
 ['Use the structural section, not the architectural elevation.','Dùng mặt cắt kết cấu, không dùng mặt đứng kiến trúc.','Not loại nguồn thứ hai; structural section và architectural elevation là hai loại bản vẽ khác.',['Dùng mặt cắt kết cấu.','Dùng mặt đứng kiến trúc.','Cả hai đều không dùng.']],
 ['The note refers to the face of the wall, not the centreline.','Ghi chú nói về mặt tường, không phải tim tường.','Refers to = đề cập đến; not nêu vị trí bị loại.',['Ghi chú chỉ mặt tường.','Ghi chú chỉ tim tường.','Ghi chú chỉ mép sàn.']],
 ['I didn’t catch the level. Could you repeat it?','Tôi nghe chưa rõ cao độ. Bạn nói lại được không?','Didn’t catch là cách nói tự nhiên khi nghe không rõ, không mang nghĩa “bắt lấy”.'],
 ['Can you confirm whether this level is for the top or the underside of the slab?','Giúp xác nhận cao độ chỉ mặt trên hay mặt dưới sàn?','Whether ... or ... nêu hai lựa chọn trong câu hỏi gián tiếp.'],
 ['The clouded detail is not the current one.','Chi tiết khoanh mây không phải bản hiện hành.','Clouded là đã khoanh mây; the current one thay cho the current detail.'],
 ['Please check the dimension from the face of the wall.','Hãy kiểm kích thước đo từ mặt tường.','From là điểm bắt đầu đo; face không phải centreline.']
 ],
 read:[
 ['Use sheet S12 Rev D for the stair. Sheet S12 Rev C is superseded. The level shown on S12 Rev D is the slab soffit.','Which drawing should you use?',['S12 Rev D','S12 Rev C','Either revision'],'Use chỉ nguồn phải dùng; superseded nghĩa là đã có bản thay thế.'],
 ['The dimension is taken from the face of the wall to the column centreline. It is not the clear distance between the elements.','Where does the dimension end?',['The column centreline','The column face','The wall centreline'],'From ... to ... chỉ điểm đầu và điểm cuối; to the column centreline là điểm cuối.'],
 ['The top of the landing is marked RL 10.600. The underside is RL 10.430. The review note asks for the underside level.','Which RL goes in the reply?',['10.430','10.600','10.170'],'Underside = mặt dưới; lấy trực tiếp RL tương ứng, không trộn với chiều dày.'],
 ['Site has confirmed the set-down at the lift lobby. The stair soffit is still unconfirmed.','Which item still needs confirmation?',['The stair soffit','The lift lobby set-down','Both items'],'Has confirmed là đã xác nhận; still unconfirmed là vẫn chưa.'],
 ['Drawing A17 marks TOC near the column. The engineer’s reply says TOC means top of concrete on that sheet.','What does TOC mean on A17?',['Top of concrete','Top of column','Top of cover'],'On that sheet giới hạn câu trả lời cho A17; không suy diễn cho mọi bản vẽ.']
 ],
 grammar:[
 ['mc','Could you confirm which section ___?',['we should use','should we use','do we use'],'Sau could you confirm dùng câu hỏi gián tiếp: chủ ngữ we đứng trước should.'],
 ['fix','Could you tell me where is the section cut?','Could you tell me where the section is cut?','Where the section is cut là trật tự câu gián tiếp, không đảo is lên trước section.'],
 ['order','Could you confirm whether this is the soffit','Whether mở lựa chọn có/không: whether this is the soffit.'],
 ['mc','Is this the top ___ concrete?',['of','for','on'],'Top of + vật/khối; of concrete nêu vật có bề mặt trên.'],
 ['fix','I didn’t caught the level.','I didn’t catch the level.','Sau didn’t dùng nguyên mẫu catch, không dùng caught.'],
 ['order','Please check the dimension from the wall face','From the wall face nêu mốc đo.']
 ],
 write:[
 ['Please confirm ___ you mean the soffit or the top of concrete.','whether','Whether ... or ... nêu hai lựa chọn rõ ràng.'],
 ['I didn’t ___ the RL. Could you repeat it?','catch','Catch ở đây là nghe rõ; sau didn’t dùng nguyên mẫu.'],
 ['Is this dimension taken ___ the face of the wall?','from','Taken from + mốc bắt đầu đo.'],
 ['Hỏi lịch sự RL 10.600 là mặt trên hay mặt dưới của landing.','Could you confirm whether RL 10.600 refers to the top or the underside of the landing?','Check: nêu đúng RL và cả hai mặt, không tự chọn.'],
 ['Viết lại để xác nhận bạn sẽ dùng Rev D cho Stair 3.','Just to confirm, I’ll use Revision D for the Stair 3 check.','Check: nói rõ bản sửa và stair nào.']
 ],
 role:[
 ['Bạn nghe nhầm mặt cắt với mặt đứng. Hỏi lại và nhắc tên sheet.','Use the drawing detail we discussed earlier.','Can you read back the sheet and revision?','Could you confirm whether you mean the structural section? I have S12 Revision D open.'],
 ['Một kích thước chưa rõ đo từ mép hay tim tường. Xin nguồn và xác nhận mốc.','Please check the dimension next to the stair.','What reference point are you starting from?','Could you confirm whether I should measure from the wall face or the centreline?']
 ]
},
{
 terms:[
 ['variance','mức chênh lệch','A variance of 50 mm = chênh 50 mm, không nói a variance is 50 mm nếu đang bổ nghĩa danh từ.'],
 ['quantity','số lượng','Quantity of bars là số thanh; length là chiều dài.'],
 ['bar size','cỡ thép','Bar size dùng để nêu cỡ như N12 và N16.'],
 ['flag for review','đánh dấu để kiểm tra','Flag for review là đưa vấn đề đi kiểm, không có nghĩa được duyệt.'],
 ['omit','bỏ sót hoặc chủ động không đưa vào','The bar was omitted = thanh đã không được đưa vào; cần ngữ cảnh để biết có chủ ý không.'],
 ['reconcile','đối chiếu và làm khớp','Reconcile quantities with the drawing = đối chiếu lại số lượng với bản vẽ.']
 ],
 listen:[
 ['The schedule shows N12, whereas the current detail calls for N16.','SCH ghi N12, chi tiết hiện hành yêu cầu N16.','Whereas đối chiếu hai nguồn; calls for = yêu cầu.',['Sai khác là cỡ thép N12/N16.','Sai khác là ngày giao hàng.','Hai nguồn đều ghi N16.']],
 ['The count is correct, but the spacing is shown as two fifty instead of two hundred.','Số lượng đúng nhưng spacing ghi 250 thay vì 200.','Instead of phân biệt số đang ghi (250) với số cần (200).',['Qty đúng, spacing khác.','Spacing đúng, Qty khác.','Cả Qty và spacing đều đúng.']],
 ['Do not change the bar size until the engineer replies.','Không đổi cỡ thép trước khi kỹ sư phản hồi.','Do not + động từ là yêu cầu không làm; until nêu mốc chờ.'],
 ['I found a missing starter bar at the east wall.','Tôi thấy thiếu một starter ở tường phía đông.','Found là quá khứ của find; missing bổ nghĩa starter bar.'],
 ['We have flagged the item for review and left the other rows unchanged.','Đã đánh dấu mục cần kiểm và giữ nguyên các dòng còn lại.','Have + flagged/left nối hai hành động đã làm, còn liên quan hiện tại.'],
 ['Only bar mark T seven is affected by this change.','Chỉ barmark T7 bị ảnh hưởng bởi thay đổi này.','Only giới hạn phạm vi, không tự suy sang các mark khác.']
 ],
 read:[
 ['Drawing: 7 N16. Schedule: 7 N12. The spacing note is the same in both documents.','What differs?',['The bar size','The number of bars','The spacing note'],'Cả hai có 7 thanh; N16 và N12 khác cỡ thép.'],
 ['Rev B: 14 bars. Rev C: 12 bars. Current issue register: Rev C. The working schedule still lists 14.','Which quantity is on the current drawing?',['12','14','26'],'Issue register chỉ Rev C hiện hành; bản làm việc vẫn mang số cũ.'],
 ['Mark B12 is on hold. Marks B13 and B14 are unchanged and can be issued.','Which marks can be issued?',['B13 and B14','B12 only','All three marks'],'On hold loại B12; unchanged and can be issued cho phép B13/B14.'],
 ['The schedule is 50 mm shorter than the marked dimension. Check the end points before making a correction.','What should be checked first?',['The measurement end points','The delivery booking','The spelling of the bar mark'],'Before making a correction chỉ thứ tự: xác nhận điểm đo trước.'],
 ['The drawing shows N12 at 200 centres. The schedule lists N12 at 250 centres. Qty is not yet checked.','What is confirmed so far?',['A spacing discrepancy','A quantity discrepancy','A bar-size discrepancy'],'200/250 là khoảng cách; cùng N12, Qty chưa kiểm.']
 ],
 grammar:[
 ['mc','The plan ___ seven bars, but the SCH lists six.',['shows','show','showing'],'The plan số ít, động từ hiện tại đơn thêm -s.'],
 ['fix','There are a discrepancy in the quantity.','There is a discrepancy in the quantity.','A discrepancy là số ít nên dùng there is.'],
 ['order','The drawing shows N16 whereas the schedule lists N12','Whereas nối hai mệnh đề hoàn chỉnh để đối chiếu.'],
 ['mc','Please hold the line ___ the engineer confirms it.',['until','by','during'],'Until nối với sự kiện kết thúc khoảng chờ.'],
 ['fix','Two bars is missing from the schedule.','Two bars are missing from the schedule.','Two bars số nhiều nên dùng are.'],
 ['order','The scheduled bar is shorter than the marked length','Shorter than so sánh hai chiều dài.']
 ],
 write:[
 ['There is a ___ between the plan and the schedule.','discrepancy','A discrepancy between A and B = sai khác giữa hai nguồn.'],
 ['The plan shows N16, ___ the schedule lists N12.','whereas','Whereas chỉ sự đối chiếu; but cũng đúng ngữ pháp.',['but','while']],
 ['Please ___ the current revision before changing the quantity.','confirm','After please dùng nguyên mẫu. Confirm là xác nhận nguồn hiện hành.',['check','verify']],
 ['Báo Qty khớp nhưng Product N12/N16 khác nhau, xin xác nhận Rev C.','The quantities match, but the schedule lists N12 and the drawing shows N16. Could you confirm that Rev C is current?','Check: nêu rõ nguồn nào ghi gì, không suy ra ngay phải sửa.'],
 ['Chỉ HOLD T7, nhắc các mark khác vẫn phát hành được.','Please hold T7 until the detail is confirmed. The other marks can be issued as planned.','Check: nêu ranh giới HOLD và điều kiện bỏ HOLD.']
 ],
 role:[
 ['QA thấy 12 thay vì 11, khách muốn sửa ngay. Báo điểm khác và hỏi đúng revision.','Can you change the quantity to twelve now?','Why do we need to wait before issuing?','The schedule lists eleven and the plan shows twelve. Could you confirm the current revision before I change it?'],
 ['Hai tài liệu cùng Qty nhưng spacing 200/250. Báo khách và xác nhận chính xác phạm vi.','Does the whole schedule need revision?','Which bar mark is affected?','Only T7 is affected. The quantity matches, but the spacing does not.']
 ]
},
{
 terms:[
 ['sign off','duyệt chính thức','Sign off on the detail = duyệt chi tiết; sign-off (có gạch nối) là danh từ.'],
 ['take ownership','nhận trách nhiệm xử lý','Take ownership of the update = nhận trách nhiệm làm bản cập nhật.'],
 ['send a recap','gửi bản tóm tắt','Recap là tóm tắt ngắn; a recap of the call là tóm tắt cuộc gọi.'],
 ['close out','xử lý xong và đóng mục','Close out the item nói mục đó đã hoàn tất, không chỉ đóng phần mềm.'],
 ['next step','bước tiếp theo','Our next step is to check the section: is to + động từ chỉ việc tiếp theo.'],
 ['keep me posted','báo mình khi có tiến triển','Keep me posted là cách nhờ cập nhật, không nhất thiết hứa gửi ngay.']
 ],
 listen:[
 ['I’ll send the recap; could you confirm the detail before noon?','Tôi gửi recap, bạn xác nhận chi tiết trước hoặc vào trưa.','I’ll là việc người nói nhận. Could you là việc nhờ người nghe.',['Người nói gửi recap; người nghe xác nhận.','Người nghe làm cả hai việc.','Không cần ai xác nhận.']],
 ['If we have no reply by two, I’ll follow up with site.','Nếu đến hai giờ chưa có phản hồi, tôi sẽ hỏi lại site.','Mệnh đề if đặt điều kiện; I’ll follow up là hành động tiếp theo.',['Chưa có phản hồi lúc 2 giờ thì hỏi lại site.','Chắc chắn phát hành lúc 2 giờ.','Site sẽ gửi bản sửa lúc 2 giờ.']],
 ['The schedule is on hold pending confirmation.','SCH đang được giữ lại trong lúc chờ xác nhận.','Pending confirmation là cụm nói điều kiện chưa được đáp ứng.'],
 ['I will issue the revision once you have signed off.','Tôi sẽ phát hành bản sửa khi bạn đã duyệt.','Once you have signed off nhấn mạnh phê duyệt phải xong trước.'],
 ['Could you send me a short recap of the call?','Bạn gửi tôi tóm tắt ngắn của cuộc gọi được không?','Could you + nguyên mẫu là lời nhờ lịch sự.'],
 ['Please keep me posted if the delivery date changes.','Hãy cập nhật cho tôi nếu ngày giao thay đổi.','If the delivery date changes: hiện tại đơn ở mệnh đề điều kiện.']
 ],
 read:[
 ['Mia will confirm the RL by noon. Nghia will revise the SCH once the RL is confirmed. The site team will review it tomorrow.','Who owns the RL confirmation?',['Mia','Nghia','The site team'],'Will confirm gắn với Mia; hai người/nhóm còn lại làm bước khác.'],
 ['The issue remains on hold until the engineer signs off. We can still prepare a draft in the meantime.','What can be done before sign-off?',['Prepare a draft','Issue the final revision','Close the item'],'In the meantime = trong lúc chờ; final issue vẫn on hold.'],
 ['The site team answered before two. No follow-up is needed. Send the revised schedule once it is checked.','What should happen before sending?',['The schedule should be checked','The site team should be chased','A new delivery should be booked'],'Once it is checked nêu điều kiện gửi; no follow-up loại việc nhắc lại.'],
 ['Action: Kim to send photos by 11 am. Lee to review the photos after lunch. No change to Friday’s delivery.','Which item is unchanged?',['Friday’s delivery','The photo deadline','The review owner'],'No change to Friday’s delivery nói lịch giao được giữ nguyên.'],
 ['If details are not confirmed today, send a status update at 3 pm. Do not send the unconfirmed final SCH.','What do you send at 3 pm if still waiting?',['A status update','The final SCH','Nothing'],'Status update là báo tình trạng; không thay cho bản SCH cuối.']
 ],
 grammar:[
 ['mc','I’ll issue the revision once you ___ it.',['confirm','will confirm','confirmed yesterday'],'Once + hiện tại đơn trong mệnh đề thời gian nói về tương lai.'],
 ['fix','Could you to send the recap?','Could you send the recap?','Sau could you dùng send nguyên mẫu, không thêm to.'],
 ['order','I will follow up if we have no reply','If + hiện tại đơn; will + nguyên mẫu cho bước sẽ làm.'],
 ['mc','The drawing is on hold ___ confirmation.',['pending','during to','after to'],'Pending + danh từ = trong khi chờ việc đó.'],
 ['fix','I will sends the revision after QA.','I will send the revision after QA.','Will + động từ nguyên mẫu send.'],
 ['order','Our next step is to confirm the level','Is to confirm diễn tả hành động cần thực hiện tiếp.']
 ],
 write:[
 ['I’ll send the revision ___ the detail is confirmed.','once','Once = ngay khi/sau khi. As soon as là cách khác hợp lệ.',['after','when','as soon as']],
 ['Could you confirm the detail ___ noon at the latest?','by','By noon = chậm nhất trưa.'],
 ['I’ll ___ with site if we haven’t heard back by two.','follow up','Follow up with someone = hỏi lại/theo dõi với ai.',['check in']],
 ['Viết recap: bạn sửa SCH, Mia xác nhận RL trước trưa, nếu trễ thì bạn nhắc.','I’ll revise the schedule once Mia confirms the RL. Mia, could you confirm it by noon? I’ll follow up if we haven’t heard back by then.','Check: đủ người, việc, hạn và điều kiện.'],
 ['Kết thúc cuộc gọi: HOLD bản chính thức, vẫn làm draft trước.','We’ll keep the final issue on hold until the detail is signed off. I’ll prepare the draft in the meantime.','Check: phân biệt bản nháp với bản phát hành.']
 ],
 role:[
 ['Nhắc lại 3 việc, ai phụ trách và khi nào. Xin xác nhận trước khi cúp máy.','Before we hang up, can you run through the next steps?','What will you do if I haven’t confirmed by noon?','I’ll prepare the draft. Could you confirm the level by noon? I’ll follow up if it’s still outstanding.'],
 ['Khách nói có thể gửi bản chính thức trước khi kỹ sư duyệt. Hãy chốt bản nào bạn sẽ gửi và khi nào.','Can you issue the final schedule before sign-off?','What can you send us while we wait?','I can send a draft for review, but I’ll hold the final issue until the engineer signs off.']
 ]
}
];

// Vietnamese meanings complement the explanations shown when an answer is missed.
const MEANINGS = [
 {
  grammar:['Đội công trường đã gửi mặt cắt hôm qua.','Còn hai mục kiểm tra chưa xong.','Chúng tôi sẽ gửi SCH khi QA hoàn tất.','Chúng tôi vẫn chưa kiểm xong thép chờ.','Bản vẽ đang được kiểm tra.','Thép TOP vẫn cần kiểm tra.'],
  write:['Thép chờ vẫn chưa xong nên tôi chưa thể đóng mục QA.','RDP đã sẵn sàng để QA.','Chúng tôi đang chờ duyệt trước khi phát hành bản sửa.']
 },
 {
  grammar:['Gửi SCH muộn nhất thứ Sáu.','Xe đã đặt lịch sáng thứ Hai.','Có thể chuyển buổi QA sang thứ Tư không?','Tôi sẽ ở công trường từ 9 giờ đến trưa.','Buổi QA sẽ bắt đầu lúc 2 giờ.','Lịch giao vẫn đặt vào thứ Hai.'],
  write:['Vui lòng gửi bản nháp chậm nhất vào trưa.','Xe giao hàng đã đặt lịch sáng thứ Hai.','Có thể đưa buổi QA lên thứ Tư không? Thứ Năm thì muộn quá.']
 },
 {
  grammar:['Bạn xác nhận giúp mình nên dùng mặt cắt nào được không?','Bạn cho mình biết mặt cắt lấy ở đâu được không?','Bạn xác nhận giúp đây có phải mặt dưới không?','Đây có phải mặt trên bê tông không?','Tôi nghe chưa rõ cao độ.','Vui lòng kiểm tra kích thước tính từ mặt tường.'],
  write:['Vui lòng xác nhận bạn nói mặt dưới sàn hay mặt trên bê tông.','Tôi nghe chưa rõ RL. Bạn nói lại được không?','Kích thước này đo từ mặt tường phải không?']
 },
 {
  grammar:['Mặt bằng thể hiện bảy thanh nhưng SCH ghi sáu.','Có sai khác về số lượng.','Bản vẽ thể hiện N16, còn SCH ghi N12.','Vui lòng giữ dòng đó lại cho tới khi kỹ sư xác nhận.','SCH còn thiếu hai thanh.','Thanh ghi trong SCH ngắn hơn chiều dài đã đánh dấu.'],
  write:['Có sai khác giữa mặt bằng và SCH.','Mặt bằng thể hiện N16, còn SCH ghi N12.','Vui lòng xác nhận revision hiện hành trước khi đổi số lượng.']
 },
 {
  grammar:['Tôi sẽ phát hành bản sửa khi bạn xác nhận.','Bạn gửi giúp bản tóm tắt được không?','Tôi sẽ hỏi lại nếu chưa có phản hồi.','Bản vẽ đang tạm giữ để chờ xác nhận.','Tôi sẽ gửi bản sửa sau khi QA xong.','Bước tiếp theo là xác nhận cao độ.'],
  write:['Tôi sẽ gửi bản sửa khi chi tiết được xác nhận.','Bạn xác nhận chi tiết chậm nhất vào trưa được không?','Tôi sẽ hỏi lại site nếu đến 2 giờ vẫn chưa có phản hồi.']
 }
];


BANK.push({
 terms:[
 ['pay by card','trả bằng thẻ','Dùng by card khi nói cách trả tiền; in cash = trả bằng tiền mặt.'],
 ['straight ahead','thẳng về phía trước','Go straight ahead = đi thẳng. Không cần thêm to nếu không nêu đích.'],
 ['get off','xuống xe hoặc tàu','Get off at + điểm dừng; get on = lên xe hoặc tàu.'],
 ['are you free','bạn có rảnh không','Dùng Are you free on Friday? để hỏi về lịch, không phải hỏi có mất phí không.'],
 ['works for me','phù hợp với lịch của tôi','Saturday works for me là cách xác nhận giờ hoặc ngày phù hợp.'],
 ['receipt','biên lai','A receipt = biên lai đã trả tiền; a bill = hoá đơn cần trả.']
 ],
 listen:[
 ["Could I get a small flat white to take away, please?",'Cho tôi một flat white cỡ nhỏ mang đi nhé.','Could I get…? là cách gọi món lịch sự. To take away nói mang đi.',['Một flat white nhỏ mang đi.','Một flat white lớn dùng tại chỗ.','Hai ly cà phê nhỏ.']],
 ["Get off at the next stop and turn left at the lights.",'Xuống ở trạm kế tiếp rồi rẽ trái chỗ đèn giao thông.','Next stop = trạm kế tiếp. At the lights = tại đèn giao thông.',['Xuống trạm kế tiếp rồi rẽ trái ở đèn giao thông.','Rẽ phải trước khi tới trạm.','Xuống ở trạm cuối rồi đi thẳng.']],
 ["I can't make it on Friday. How about Saturday instead?",'Tôi không đi được thứ Sáu. Đổi sang thứ Bảy nhé?','Make it = đến được hoặc tham gia được. Instead = thay vào đó.'],
 ["It's quicker if you change trains at Central.",'Sẽ nhanh hơn nếu bạn đổi tàu ở ga Central.','Change trains = đổi tàu. Quicker là so sánh hơn của quick.'],
 ["Could you email me the receipt, please?",'Bạn gửi biên lai qua email giúp tôi được không?','Email là động từ; email me the receipt = gửi biên lai cho tôi qua email.'],
 ["The chemist is across the road from the station.",'Nhà thuốc ở bên kia đường, đối diện nhà ga.','Trong tiếng Anh Úc, the chemist có thể chỉ nhà thuốc. Across the road from = đối diện bên kia đường.']
 ],
 read:[
 ["Kitchen closes at two. Coffee and cakes are available until three.","What can you still order at half past two?",["Coffee and cake","A hot lunch","Nothing"],"Bếp đóng lúc 2 giờ nhưng cà phê và bánh còn bán tới 3 giờ."],
 ["No trains between Central and Town Hall this weekend. Replacement buses leave from the station entrance.","How can you travel between the stations?",["Take a replacement bus","Take the usual train","Walk to the other entrance"],"Replacement bus = xe buýt chạy thay tàu."],
 ["Hi! I'm running ten minutes late. Feel free to grab a table and I'll meet you inside.","What does your friend suggest?",["Get a table and wait inside","Change the booking to tomorrow","Wait outside the café"],"Grab a table là chọn hoặc giữ bàn; I’ll meet you inside nói sẽ gặp bên trong."],
 ["Change of mind returns are accepted within 30 days with a receipt. Items must be unused.","What should you bring to return an unused item?",["The receipt","A new credit card","Your original booking"],"With a receipt = cần biên lai; unused = chưa sử dụng."],
 ["Your appointment is at 4:15 on Thursday. Please arrive ten minutes early.","When should you arrive?",["4:05 on Thursday","4:25 on Thursday","4:15 on Friday"],"Ten minutes early = đến trước 10 phút; 4:15 trừ 10 phút là 4:05."]
 ],
 grammar:[
 ['mc',"Could I ___ a small coffee, please?",['have','having','to have'],'Sau could dùng động từ nguyên mẫu không to: Could I have…?'],
 ['fix',"Are you free in Saturday?","Are you free on Saturday?",'Dùng on trước ngày trong tuần: on Saturday.'],
 ['order',"Which train should I take",'Câu hỏi trực tiếp: từ để hỏi + should + chủ ngữ + động từ.'],
 ['mc',"Let's meet ___ six at the station.",['at','on','in'],'Dùng at trước giờ cụ thể: at six.'],
 ['fix',"How about meet for coffee?","How about meeting for coffee?",'Sau how about có thể dùng động từ dạng -ing: meeting.'],
 ['order',"Could you tell me where the station is",'Câu hỏi gián tiếp giữ trật tự chủ ngữ + động từ: where the station is.']
 ],
 write:[
 ['Can I pay ___ card?','by','Dùng by để nói cách thanh toán: by card.'],
 ["Let's catch ___ this weekend.",'up','Catch up = gặp lại hỏi thăm. Dùng this weekend, không cần on.'],
 ['Get ___ at the next stop.','off','Get off = xuống xe; at chỉ điểm dừng.'],
 ['Nhắn bạn: thứ Sáu không đi được, đề xuất cà phê sáng thứ Bảy.',"I can't make it on Friday. How about coffee on Saturday morning?",'Nêu rõ không đến được và đề xuất mốc khác.'],
 ['Viết hai câu lịch sự: hỏi đường đến nhà ga và hỏi mất bao lâu nếu đi bộ.',"Could you tell me how to get to the station? How long does it take to walk there?",'How long does it take? hỏi mất bao lâu, không phải hỏi khoảng cách.']
 ],
 role:[
 ['Bạn cần đến ga nhưng không chắc đi bộ hay bắt xe. Hỏi đường và thời gian.','Hi there. Are you looking for something?','Would you rather walk or take the bus?',"I'm looking for the station. Could you tell me how to get there on foot?"],
 ['Bạn bận thứ Sáu, muốn rủ một người bạn đi cà phê vào sáng thứ Bảy.','Are you free to catch up on Friday?','What time works for you on Saturday?',"I can't make Friday, but Saturday morning works for me. How about ten?"]
 ]
});
MEANINGS.push({
 grammar:['Cho tôi một ly cà phê nhỏ nhé.','Bạn có rảnh thứ Bảy không?','Tôi nên đi chuyến tàu nào?','Gặp ở ga lúc sáu giờ nhé.','Gặp nhau uống cà phê nhé?','Bạn chỉ giúp nhà ga ở đâu được không?'],
 write:['Tôi trả bằng thẻ được không?','Cuối tuần này gặp nhau nhé.','Xuống ở trạm kế tiếp.']
});
