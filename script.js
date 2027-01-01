/* ==========================================
   0. 全域變數與設定
========================================== */
let currentLang = 'zh';
let selectedDates = []; 

let GLOBAL_BLOCKED_DATA = { full: [], camping: [], starcraft: [], dt392: [], room: [], pkg_blocked: [] };

// 手動封鎖日期（格式 "YYYY-MM-DD"），這些日期所有類型都無法訂
const MANUAL_BLOCKED_DATES = [
  "2026-12-30", "2027-01-02"
];

const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwE4JzNMfmaLDF997ZphXIZklweAqwkKiij-jueG_AhQHGuiV1mAHaUG70zt2RLWpjo7g/exec";
const EASYCAMP_GAS_URL = "https://script.google.com/macros/s/AKfycbwvrV8anZ5kT0coC2MVoy-W8fpPJJACHhcMv-1e0cHoXHMt6mMeWXo-Enta0ECu61ubug/exec";
const API_TOKEN = "LtpCamp#2027!Dln";

// ==========================================
// 🛠️ 1. 系統優化工具函數 (Utility Functions)
// ==========================================
const hideElements = (ids) => ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
});

const showElements = (ids) => ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
});

let VISIT_TIME_ORIGINAL_OPTIONS = null;

function cacheVisitTimeOptions() {
  const sel = document.getElementById('visitTime');
  if (!sel || VISIT_TIME_ORIGINAL_OPTIONS) return;
  VISIT_TIME_ORIGINAL_OPTIONS = Array.from(sel.options).map(o => ({
    value: o.value, text: o.text
  }));
}

function restoreVisitTimeOptions() {
  const sel = document.getElementById('visitTime');
  if (!sel || !VISIT_TIME_ORIGINAL_OPTIONS) return;
  Array.from(sel.options).forEach(opt => {
    const found = VISIT_TIME_ORIGINAL_OPTIONS.find(x => x.value === opt.value);
    if (found) opt.text = found.text;
    opt.disabled = false; opt.hidden = false;
  });
}

function stripNightRushLabels() {
  const sel = document.getElementById('visitTime');
  if (!sel) return;
  const re = /\s*[\(\（]\s*(夜衝開始|夜衝結束|最晚入場|Night Rush Start|Night Rush End|Latest Entry|前泊開始|前泊終了)\s*[\)\）]\s*/g;
  Array.from(sel.options).forEach(opt => {
    opt.text = String(opt.text || '').replace(re, '');
  });
}

const TRANSLATIONS = {
  zh: {
    loading: "資料載入中...", calc_title: "🌲 露營/場地/周邊服務費用試算", basic_unit: "基本單位：4人 / 1車 / 1帳 / 1車邊帳or車尾帳",
    important_notice: "重要提醒：", checkin_time_val: "⏰ 紮營時間：下午 14:00 以後 (請勿提早)", checkin_time_val_room: "🏡 錄托邦住宿入住時間：下午 15:00 以後 (請勿提早，可以提早放置行李，請先告知)",
    dont_early: "(請勿提早)", eco_policy_label: "環保旅宿：", eco_policy_desc: "♻️ 環保旅宿：不提供一次性備品 (請自備毛巾、牙刷)", checkin_time_label: "入住時間：",
    label_type: "類型選擇：", select_placeholder: "請選擇類型...", label_unit_qty: "預訂數量 (帳/車/間)：",
    group_camping: "⛺ 露營模式", group_rental: "🚐 免裝備租賃/民宿", group_full: "🎉 包場住宿", group_venue: "🎪 場地活動租借", group_bike: "🚲 周邊服務",
    opt_tent: "自搭帳篷", opt_moto: "機車、單車露營", opt_solo: "單人小帳棚", opt_car: "車泊、車露", opt_camper: "自備露營車/拖車",
    opt_starcraft: "StarCraft 美式復古拖車", opt_dt392: "大馳 DT392 露營車", opt_room: "錄托邦民宿房間",
    opt_full_basic: "純場地包場", opt_full_vans: "包場+2台露營車", opt_full_all: "包場+2台露營車+房間", opt_venue_hourly: "場地租借 (按時數計費)", opt_bicycle: "單車租借", opt_bbq_grill: "🔥 代烤服務", opt_bbq_supply: "🥩 烤肉食材代購", inquiry_note: "💬 此服務費用依需求而定，送出詢問後店主將私訊報價，請於備註說明需求。", btn_travel_map: "🗺️ 東海岸旅遊地圖・行程規劃",
    label_date: "預約日期：", date_placeholder: "請點擊選擇日期...", label_time: "預計抵達/取車時間：", time_placeholder: "請選擇時間...",
    label_nights: "住宿晚數 (自動)：", label_rental_scheme: "租借時數方案：", label_bike_qty: "租借數量 (台)：", label_bike_scheme: "租借方案：",
    addon_title: "➕ 一般加購 (人/訪客)", label_extra_people: "加人 ($300/人/晚)", label_kid_free: "*小一以下免費", label_visitor: "訪客 ($100/人，23:00離場)：",
    cb_night_rush: "我要夜衝 (20:00-23:00入場)", cb_ac: "車用冷氣 (+100元/晚)", cb_pet: "攜帶寵物 (+100元/晚)",
    btn_calc: "更新費用", btn_reset: "重新填寫", result_title: "試算結果", res_base: "基本費用：", res_addon: "加購費用：", res_rush: "夜衝費用：", res_ac: "冷氣加價：", res_discount: "符合折扣：", res_total: "總計金額：",
    customer_info_title: "📝 預訂資料填寫", ph_name: "您的姓名 (必填)", ph_phone: "聯絡電話 (必填)", ph_note: "其他備註需求 (例如：露營相關、租單車者身高...)", btn_submit: "🚀 確認預訂並送出", alert_fill: "請務必填寫「姓名」與「電話」才能送出訂單喔！",
    confirm_room_policy: "🛑【訂位前請確認】\n\n1. 🏡 錄托邦住宿入住時間：下午 15:00 以後。\n   (請勿提早，可以提早放置行李，請先告知)\n\n2. ♻️ 環保旅宿：不提供一次性備品。\n   (請自備毛巾、牙刷)\n\n請問您是否接受並繼續訂位？",
    rule_title_basic: "🔷 收費標準與營區規定", rule_sub_price: "💰 營位計費標準", rule_li_unit: "基本單位：4人 / 1車 / 1帳 / 1炊事帳。", rule_li_add_person: "加人：多1人加 $300 (國小一年級以下免費)。", rule_li_add_car: "加車：多停一台車加收 $300 (拖車不在此限)。", rule_li_visitor: "訪客：每人 $100，需於 23:00 前離場。", rule_sub_tent: "⛺ 搭帳與冷氣規範", rule_li_big_tent: "大型帳篷：神殿、怪獸、5x8天幕等請訂2個營位。", rule_li_ac_fee: "車用冷氣：接電使用車輛冷氣，酌收 $100/晚。", rule_li_warning: "未告知搭設大帳者，現場將禁止搭設。", rule_sub_rush: "🌙 夜衝服務 (限自搭帳)", rule_li_rush_time: "時間：20:00 後入場，23:30 前搭完。", rule_li_rush_price: "費用：夜衝價格依各營位有所不同，請以系統試算為準。", rule_li_rush_rv: "🚐 自備露營車夜衝依金額打 8 折。",
    rule_noise_title: "🚫 噪音管制 (嚴格執行)", rule_noise_head: "⚠️ 晚間 10:30 過後<br>非常嚴厲禁止使用：", rule_noise_list: "❌ 卡啦OK唱歌<br>❌ 放音樂<br>❌ 大聲喧嘩", rule_noise_punish: "‼️ 違者將強制要求離場 ‼️<br>🚫 並且不會退費",
    rule_title_policy: "⚠️ 住宿取消政策與付款", rule_sub_refund: "📅 取消退費標準", ref_14: "14天前", ref_desc_14: "退 100% (扣手續費) 或改期", ref_10: "10-13天前", ref_desc_10: "退 70% (2日內補差額)", ref_7: "7-9天前", ref_desc_7: "退 50%", ref_4: "4-6天前", ref_desc_4: "退 25%", ref_1: "1-3天前", ref_desc_1: "不退費",
    pricing_title: "全區獨享包場方案", pricing_desc: "選擇適合您的規模，平日/假日/連假皆有不同優惠", plan_a_title: "方案 A：純場地自由配", plan_b_title: "方案 B：場地 + 露營車", plan_c_title: "方案 C：豪華全配版", btn_book_a: "預約方案 A", btn_book_b: "預約方案 B", btn_book_c: "預約方案 C",
    opt_inc_dt392: "(含 大馳 DT392)", opt_inc_starcraft: "(含 StarCraft 美式復古拖車)", opt_inc_room: "(含 錄托邦民宿房間)", opt_inc_both_rv: "(含 StarCraft + DT392)", opt_inc_room_starcraft: "(含 StarCraft + 民宿房間)", opt_inc_room_dt392: "(含 DT392 + 民宿房間)", opt_group_contact: "(團體請洽官方)",
    bar_title: " 附屬酒吧 🍹 吐煙怪獸水煙酒吧 (Toen Kaijyu Bar)",
    bar_desc: "當夜幕低垂，營區化身為都蘭最Chill的角落。<br>無論是微醺調酒還是滿天星空，我們都在這等你。",
    tribal_title: "<i class='fas fa-leaf'></i> 加值行程：部落慢活 3天2夜體驗包",
    tribal_subtitle: "包含：美式糯米酒釀 (1hr) ＋ 原民風好皂頭 (1hr)",
    tribal_btn_detail: "查看影片與詳情",
    tribal_add: "我要加購 ($1,200/人)",
    tribal_people_label: "人數：",
    tribal_min_warn: "(⚠️最低4人)",
    modal_subtitle: "部落慢活・三天兩夜露營體驗包",
    modal_badge: "都蘭深度之旅",
    modal_section_title: "部落文化體驗包內容",
    modal_per_person: "/ 人",
    modal_item1_title: "美式糯米酒釀 (1hr)",
    modal_item1_desc: "全國首家認證傳統酒釀，親手體驗部落微醺文化，品嚐最純粹の糯米香甜。",
    modal_item2_title: "原民風好皂頭 (1hr)",
    modal_item2_desc: "運用傳統植物元素製作抗菌手工皂，帶走屬於都蘭的天然香氣。",
    modal_footer_note: "⚠️ 4人以上才開團 | 需提前 7 天預約<br>台東縣都蘭營區・錄托邦部落慢活",
    modal_btn_book: "我了解了，前往加購"
  },
  en: {
    loading: "Loading...", calc_title: "🌲 Camping Fee Calculator", basic_unit: "Unit: 4 pax / 1 car / 1 tent / 1 canopy",
    important_notice: "Important Notice:", checkin_time_label: "Check-in:", checkin_time_val: "⏰ Campsite Check-in: After 14:00 (No early arrivals)", checkin_time_val_room: "🏡 B&B Check-in: After 15:00 (Early luggage drop allowed, please notify us)",
    dont_early: "(No early check-in)", eco_policy_label: "Eco Policy:", eco_policy_desc: "♻️ Eco-friendly: No disposable amenities (please bring your own towel & toothbrush)",
    label_type: "Type:", select_placeholder: "Select type...", label_unit_qty: "Quantity (tent/car/room):",
    group_camping: "⛺ Camping Mode", group_rental: "🚐 Equipment-Free Rental / B&B", group_full: "🎉 Full Venue Booking", group_venue: "🎪 Venue Hourly Rental", group_bike: "🚲 Services",
    opt_tent: "Self-pitched Tent", opt_moto: "Moto / Bike Camping", opt_solo: "Solo Tent", opt_car: "Car Camping / Hitch Trailer", opt_camper: "Self-propelled RV / Caravan",
    opt_starcraft: "Lutopia StarCraft Vintage RV", opt_dt392: "Lutopia DT392 Camping Trailer", opt_room: "Lutopia B&B Room",
    opt_full_basic: "Venue Only", opt_full_vans: "Venue + 2 RVs", opt_full_all: "Venue + 2 RVs + Room", opt_venue_hourly: "Venue Hourly Rental", opt_bicycle: "Bicycle Rental", opt_bbq_grill: "🔥 BBQ Grilling Service", opt_bbq_supply: "🥩 BBQ Ingredients Delivery", inquiry_note: "💬 Pricing varies by request. Submit an inquiry and we will DM you with a quote. Please describe your needs in the notes.", btn_travel_map: "🗺️ East Coast Village Map · Trip Planner",
    label_date: "Date:", date_placeholder: "Click to select dates...", label_time: "Estimated arrival / pick-up time:", time_placeholder: "Select time...",
    label_nights: "Nights (auto):", label_rental_scheme: "Rental Hours:", label_bike_qty: "Quantity:", label_bike_scheme: "Rental Plan:",
    addon_title: "➕ Add-ons (People / Visitors)", label_extra_people: "Extra Person (+$300/person)", label_visitor: "Visitor ($100/person, leave by 23:00):",
    cb_night_rush: "Night Arrival (20:00–23:00 check-in)", cb_ac: "AC Usage (+$100/night)", cb_pet: "Bring Pet (+$100/night)",
    btn_calc: "Calculate", btn_reset: "Reset", result_title: "Estimate",
    res_base: "Base Price:", res_addon: "Add-ons:", res_rush: "Night Rush:", res_ac: "AC Fee:", res_discount: "Discount:", res_total: "Total:",
    customer_info_title: "📝 Booking Details", ph_name: "Your Name (required)", ph_phone: "Phone Number (required)", ph_note: "Notes (e.g. camping info, cyclist height...)", btn_submit: "🚀 Confirm & Submit", alert_fill: "Please fill in your name and phone number.",
    confirm_room_policy: "🛑【Please Confirm Before Booking】\n\n1. 🏡 B&B Check-in: After 15:00\n   (Early luggage drop OK, please notify us)\n\n2. ♻️ Eco-friendly: No disposable amenities\n   (Please bring your own towel & toothbrush)\n\nDo you accept and wish to proceed?",
    rule_title_basic: "🔷 Pricing & Camp Rules", rule_sub_price: "💰 Site Pricing", rule_li_unit: "Basic Unit: 4 pax / 1 car / 1 tent / 1 canopy", rule_li_add_person: "Extra Person: +$300/person (Free for under Grade 1)", rule_li_add_car: "Extra Car: +$300/car (trailers excluded)", rule_li_visitor: "Visitor: $100/person, must leave by 23:00",
    rule_sub_tent: "⛺ Tent & AC Rules", rule_li_big_tent: "Large Tents: Please book 2 spots for large tents", rule_li_ac_fee: "AC Usage: +$100/night for in-car or in-tent AC", rule_li_warning: "Unannounced large tents will be refused setup on-site.",
    rule_sub_rush: "🌙 Night Arrival", rule_li_rush_time: "Time: Arrive after 20:00, set up by 23:30", rule_li_rush_price: "Fee: Varies by site type. Please use the calculator.", rule_li_rush_rv: "🚐 Self-driven RV night arrival: 20% discount",
    rule_noise_title: "🚫 Noise Policy (Strictly Enforced)", rule_noise_head: "⚠️ After 22:30 Strictly Prohibited:", rule_noise_list: "❌ Karaoke ❌ Playing Music ❌ Loud Noise", rule_noise_punish: "‼️ Violators will be asked to leave ‼️ No refund",
    rule_title_policy: "⚠️ Cancellation Policy & Payment", rule_sub_refund: "📅 Refund Policy", ref_14: "14+ days prior", ref_desc_14: "Full refund (less fee) or reschedule", ref_10: "10–13 days prior", ref_desc_10: "70% refund", ref_7: "7–9 days prior", ref_desc_7: "50% refund", ref_4: "4–6 days prior", ref_desc_4: "25% refund", ref_1: "1–3 days prior", ref_desc_1: "No refund",
    pricing_title: "Exclusive Full-Venue Packages", pricing_desc: "Choose your size — special rates for weekdays, weekends & holidays",
    plan_a_title: "Plan A: Venue Only", plan_b_title: "Plan B: Venue + RVs", plan_c_title: "Plan C: Luxury Full Package", btn_book_a: "Book Plan A", btn_book_b: "Book Plan B", btn_book_c: "Book Plan C",
    opt_inc_dt392: "(incl. DT392)", opt_inc_starcraft: "(incl. StarCraft Vintage RV)", opt_inc_room: "(incl. B&B Room)", opt_inc_both_rv: "(incl. StarCraft + DT392)", opt_inc_room_starcraft: "(incl. StarCraft + Room)", opt_inc_room_dt392: "(incl. DT392 + Room)", opt_group_contact: "(Groups: Contact Us)",
    confirm_submit: "⚠️ IMPORTANT: When arriving at the campsite, please DO NOT enter directly — call the owner first!\n\nConfirm your booking?",
    alert_success: "🎉 Booking submitted!\n\n【Please complete bank transfer to secure your spot】\n🏦 Taiwan Cooperative Bank (006)\n💰 Account: 5492988007780\n\n⚠️ LINE will open — please paste the account number or send a screenshot to the owner for confirmation!",
    alert_conflict: "⚠️ Sorry! The dates you selected were just booked by another customer.\n\nAvailable dates are reloading — please choose again.",
    alert_select_date: "⚠️ Please select your dates first!",
    alert_tribal_min: "⚠️ The Tribal Experience Package requires a minimum of 4 people.",
    alert_no_5hr: "5-hour plan unavailable on holidays. Switching to 3-hour plan.",
    alert_car_bed_id: "⚠️ Please enter your CarBed VIP member ID to enjoy the special rate.",
    alert_connection_error: "Connection error. Please try again later.",
    ls_applied: "🌊 Long Stay Plan Applied",
    ls_tier_7: "1-Week Plan", ls_tier_14: "2-Week Plan", ls_tier_21: "3-Week Plan", ls_tier_30: "Monthly Plan",
    ls_groups_prefix: " × NT$", ls_extra_text: ", plus ", ls_nights_text: " extra nights (weekday)",
    ls_title: "🌊 Digital Nomad / Long Stay Plan",
    ls_subtitle: "Bring your office to the beach! Perfect for remote work, work-stays & extended travel",
    ls_pricing_title: "Pricing Table",
    ls_col_type: "Type",
    ls_col_7: "1-Week Plan <span class='level-tag'>7 nights</span>",
    ls_col_14: "2-Week Plan <span class='level-tag'>14 nights</span>",
    ls_col_21: "3-Week Plan <span class='level-tag'>21 nights</span>",
    ls_col_30: "Monthly Plan <span class='level-tag'>30 nights</span>",
    ls_row_tent: "⛺ Tent / Car Camping", ls_row_camper: "🚐 Self-driven RV", ls_row_dt392: "🚐 DT392 Trailer", ls_row_starcraft: "🚐 StarCraft RV", ls_row_room: "🏡 B&B Room",
    ls_rules_title: "Long Stay Rules (agreed upon booking)",
    ls_rule_1: "<strong style='color: #d32f2f;'>⚠️ Plan Limit:</strong> <strong>Each plan is bookable up to one month. For longer stays, please contact us directly.</strong>",
    ls_rule_2: "<strong>👥 Guest Limit:</strong> Base occupancy is <strong>2 persons</strong>. Any mid-stay overnight guests or extra persons will be charged <strong>$500/night</strong>.",
    ls_rule_3: "<strong>🔌 Power Usage:</strong> Tent/car spots include basic utilities. <strong>High-draw appliances (AC, heaters) are strictly prohibited</strong>; violations incur +$100/night.",
    ls_rule_4: "<strong>🧹 Housekeeping:</strong> No daily cleaning. Free linen change and basic tidy every 7 nights. Additional cleaning upon request: <strong>$500/session</strong>.",
    ls_rule_5: "<strong>📅 Booking Restriction:</strong> This plan is not available during Lunar New Year. Orders spanning CNY will be charged at standard rates.",
    bar_title: " Affiliated Bar 🍹 Smoking Monster ShiSha Bar",
    bar_desc: "As night falls, the campsite transforms into Dulan's most chill corner.<br>Whether it's cocktails or a sky full of stars, we'll be here waiting for you.",
    tribal_title: "<i class='fas fa-leaf'></i> Add-on Tour: Tribal Slow Life 3D2N Experience Package",
    tribal_subtitle: "Includes: Glutinous Rice Millet Wine Brewing (1hr) + Indigenous Handmade Soap (1hr)",
    tribal_btn_detail: "Watch Video & Details",
    tribal_add: "Add to Order ($1,200/person)",
    tribal_people_label: "Persons:",
    tribal_min_warn: "(⚠️ Min. 4 people)",
    modal_subtitle: "Tribal Slow Life · 3 Days 2 Nights Camping Experience",
    modal_badge: "Dulan Deep Experience",
    modal_section_title: "Tribal Culture Experience Package",
    modal_per_person: "/ person",
    modal_item1_title: "Glutinous Rice Millet Wine Brewing (1hr)",
    modal_item1_desc: "Taiwan's first certified traditional rice wine brewing experience. Feel the tribe's culture firsthand and taste the purest sweetness of glutinous rice.",
    modal_item2_title: "Indigenous Handmade Soap (1hr)",
    modal_item2_desc: "Craft antibacterial handmade soap using traditional plant ingredients and take home the natural fragrance of Dulan.",
    modal_footer_note: "⚠️ Min. 4 people | Book at least 7 days in advance<br>Dulan, Taitung · Lutopia Tribal Slow Life",
    modal_btn_book: "Got it, Add to Order",
    guest_label_name: "Person {n} Name:", guest_label_type: "Person {n} Type:", guest_placeholder: "Name for unit {n}"
  },
  jp: {
    loading: "読み込み中...", calc_title: "🌲 キャンプ料金計算", basic_unit: "基本単位：4名 / 1台 / 1テント / 1タープ",
    important_notice: "重要なお知らせ：", checkin_time_label: "チェックイン：", checkin_time_val: "⏰ チェックイン：14:00以降（早着不可）", checkin_time_val_room: "🏡 チェックイン：15:00以降（早めの荷物預かりは要連絡）",
    dont_early: "（アーリーチェックイン不可）", eco_policy_label: "エコポリシー：", eco_policy_desc: "♻️ エコ宿泊：使い捨てアメニティなし（タオル・歯ブラシはご持参ください）",
    label_type: "タイプ：", select_placeholder: "タイプを選択...", label_unit_qty: "数量（テント/車/部屋）：",
    group_camping: "⛺ キャンプモード", group_rental: "🚐 装備なしレンタル / 民宿", group_full: "🎉 貸切宿泊", group_venue: "🎪 会場時間貸し", group_bike: "🚲 サービス",
    opt_tent: "自分のテント設営", opt_moto: "バイク・自転車キャンプ", opt_solo: "ソロテント", opt_car: "車中泊・ヒッチトレーラー", opt_camper: "マイキャンピングカー（自走式）",
    opt_starcraft: "錄托邦 StarCraft ビンテージRV", opt_dt392: "錄托邦 大馳 DT392 キャンピングカー", opt_room: "錄托邦 ゲストルーム",
    opt_full_basic: "会場のみ", opt_full_vans: "会場 + RV 2台", opt_full_all: "会場 + RV 2台 + 部屋", opt_venue_hourly: "会場時間貸しレンタル", opt_bicycle: "自転車レンタル", opt_bbq_grill: "🔥 バーベキュー代行サービス", opt_bbq_supply: "🥩 バーベキュー食材代行購入", inquiry_note: "💬 料金はご要望によって異なります。お問い合わせ送信後にDMにてご案内いたします。備考欄にご要望をご記入ください。", btn_travel_map: "🗺️ 東海岸観光マップ・旅程プランナー",
    label_date: "日付：", date_placeholder: "日付を選択してください...", label_time: "到着 / 受け取り予定時間：", time_placeholder: "時間を選択...",
    label_nights: "宿泊数（自動）：", label_rental_scheme: "レンタル時間プラン：", label_bike_qty: "台数：", label_bike_scheme: "レンタルプラン：",
    addon_title: "➕ 追加オプション（人数 / 訪問者）", label_extra_people: "追加人数（+$300/名）", label_visitor: "訪問者（$100/名、23:00前退場）：",
    cb_night_rush: "夜間到着（20:00〜23:00チェックイン）", cb_ac: "エアコン使用（+$100/泊）", cb_pet: "ペット同伴（+$100/泊）",
    btn_calc: "計算する", btn_reset: "リセット", result_title: "料金見積もり",
    res_base: "基本料金：", res_addon: "追加料金：", res_rush: "夜間到着料金：", res_ac: "エアコン料金：", res_discount: "割引：", res_total: "合計金額：",
    customer_info_title: "📝 予約情報", ph_name: "お名前（必須）", ph_phone: "電話番号（必須）", ph_note: "その他ご要望", btn_submit: "🚀 予約を確定する", alert_fill: "お名前と電話番号をご入力ください。",
    confirm_room_policy: "🛑【ご予約前にご確認ください】\n\n1. 🏡 チェックイン：15:00以降\n   （早めの荷物預かり可、事前にご連絡ください）\n\n2. ♻️ エコポリシー：使い捨てアメニティなし\n   （タオル・歯ブラシはご持参ください）\n\n同意して予約を続行しますか？",
    rule_title_basic: "🔷 料金・キャンプ規則", rule_sub_price: "💰 サイト料金", rule_li_unit: "基本単位：4名 / 1台 / 1テント / 1タープ", rule_li_add_person: "追加人数：1名 +$300（小1以下無料）", rule_li_add_car: "追加車両：1台 +$300（トレーラー除く）", rule_li_visitor: "訪問者：$100/名、23:00前退場",
    rule_sub_tent: "⛺ テント・エアコン規則", rule_li_big_tent: "大型テント：大型は2サイト予約してください", rule_li_ac_fee: "エアコン：車内・テント内使用で +$100/泊", rule_li_warning: "事前に大型テントの申告がない場合、現地で設営禁止となります。",
    rule_sub_rush: "🌙 夜間到着サービス", rule_li_rush_time: "時間：20:00以降チェックイン、23:30までに設営完了", rule_li_rush_price: "料金：サイトによって異なります。計算機をご確認ください。", rule_li_rush_rv: "🚐 マイキャンピングカーの夜間到着は2割引",
    rule_noise_title: "🚫 騒音規制（厳格に実施）", rule_noise_head: "⚠️ 22:30以降厳禁：", rule_noise_list: "❌ カラオケ ❌ 音楽再生 ❌ 大声・騒音", rule_noise_punish: "‼️ 違反者は退場を要求されます ‼️ 返金なし",
    rule_title_policy: "⚠️ キャンセルポリシー・お支払い", rule_sub_refund: "📅 返金ポリシー", ref_14: "14日以上前", ref_desc_14: "全額返金（手数料除く）または日程変更", ref_10: "10〜13日前", ref_desc_10: "70%返金", ref_7: "7〜9日前", ref_desc_7: "50%返金", ref_4: "4〜6日前", ref_desc_4: "25%返金", ref_1: "1〜3日前", ref_desc_1: "返金不可",
    pricing_title: "完全貸切パッケージ", pricing_desc: "人数に合ったプランをお選びください",
    plan_a_title: "プラン A：会場のみ", plan_b_title: "プラン B：会場 + キャンピングカー", plan_c_title: "プラン C：豪華フルパッケージ", btn_book_a: "プラン A を予約", btn_book_b: "プラン B を予約", btn_book_c: "プラン C を予約",
    opt_inc_dt392: "（DT392 含む）", opt_inc_starcraft: "（StarCraft 含む）", opt_inc_room: "（ゲストルーム含む）", opt_inc_both_rv: "（StarCraft + DT392 含む）", opt_inc_room_starcraft: "（StarCraft + ルーム含む）", opt_inc_room_dt392: "（DT392 + ルーム含む）", opt_group_contact: "（グループはお問い合わせください）",
    confirm_submit: "⚠️ 重要：キャンプ場到着時は直接入場せず、まずオーナーにお電話ください！ご協力ありがとうございます🙏\n\n予約を確定しますか？",
    alert_success: "🎉 ご予約が送信されました！\n\n【営業確保のため必ず振込みをお願いします】\n🏦 台湾合作金庫銀行 (006)\n💰 口座番号: 5492988007780\n\n⚠️ LINEが自動的に開きます。口座番号をコピーするか、スクリーンショットをオーナーに送信してください！",
    alert_conflict: "⚠️ 申し訳ありません！選択した日程は他のお客様に予約されました。\n\n予約可能日を再読み込みしています — 再度選択してください。",
    alert_select_date: "⚠️ 先に日付を選択してください！",
    alert_tribal_min: "⚠️ 部族体験パッケージは最低4名様から承ります。",
    alert_no_5hr: "祝日は5時間プランのご利用ができません。3時間プランに切り替えます。",
    alert_car_bed_id: "⚠️ 優待料金をご利用の際はCarBed VIP会員番号をご入力ください。",
    alert_connection_error: "接続エラーが発生しました。しばらくしてから再度お試しください。",
    ls_applied: "🌊 長期滞在プランが適用されました",
    ls_tier_7: "1週間プラン", ls_tier_14: "2週間プラン", ls_tier_21: "3週間プラン", ls_tier_30: "1ヶ月プラン",
    ls_groups_prefix: "組 × NT$", ls_extra_text: "、追加 ", ls_nights_text: " 泊分の平日料金",
    ls_title: "🌊 デジタルノマド / 長期滞在プラン",
    ls_subtitle: "オフィスを海辺へ！リモートワーク・ワークステイ・ゆったり旅に最適",
    ls_pricing_title: "料金表",
    ls_col_type: "タイプ",
    ls_col_7: "1週間プラン <span class='level-tag'>7 泊</span>",
    ls_col_14: "2週間プラン <span class='level-tag'>14 泊</span>",
    ls_col_21: "3週間プラン <span class='level-tag'>21 泊</span>",
    ls_col_30: "1ヶ月プラン <span class='level-tag'>30 泊</span>",
    ls_row_tent: "⛺ テント / 車中泊", ls_row_camper: "🚐 マイキャンピングカー", ls_row_dt392: "🚐 大馳 DT392", ls_row_starcraft: "🚐 StarCraft RV", ls_row_room: "🏡 ゲストルーム",
    ls_rules_title: "長期滞在専用規則（予約をもって同意とみなします）",
    ls_rule_1: "<strong style='color: #d32f2f;'>⚠️ プラン制限：</strong> <strong>各プランは最大1ヶ月まで予約可能です。それ以上の長期滞在はお問い合わせください。</strong>",
    ls_rule_2: "<strong>👥 人数制限：</strong> 基本人数は <strong>2名</strong> です。滞在中に追加の宿泊者が加わる場合は <strong>$500/泊</strong> が追加されます。",
    ls_rule_3: "<strong>🔌 電力使用制限：</strong> テント/車中泊には基本電力が含まれます。<strong>高消費電力機器（エアコン・暖房器具）は厳禁</strong>で、違反は+$100/泊。",
    ls_rule_4: "<strong>🧹 清掃：</strong> 毎日の清掃はございません。7泊ごとに無料のシーツ交換と簡単な清掃を提供します。追加清掃は <strong>$500/回</strong>。",
    ls_rule_5: "<strong>📅 予約制限：</strong> 旧正月期間はこのプランをご利用いただけません。旧正月を含む予約は通常料金で計算されます。",
    bar_title: " 併設バー 🍹 吐煙怪獸水煙酒吧 (Toen Kaijyu ShiSha Bar)",
    bar_desc: "夜が更けると、キャンプ場は都蘭で最もチルな場所に変わります。<br>カクテルでも星空の下でも、私たちはここでお待ちしています。",
    tribal_title: "<i class='fas fa-leaf'></i> オプションツアー：部族スローライフ 3日2泊体験パック",
    tribal_subtitle: "含む：もち米でミレット酒醸造体験 (1時間) ＋ 先住民風手作り石鹸 (1時間)",
    tribal_btn_detail: "動画と詳細を見る",
    tribal_add: "追加購入 ($1,200/人)",
    tribal_people_label: "人数：",
    tribal_min_warn: "(⚠️最低4名)",
    modal_subtitle: "部族スローライフ・3日2泊キャンプ体験パック",
    modal_badge: "都蘭ディープツアー",
    modal_section_title: "部族文化体験パッケージ内容",
    modal_per_person: "/ 名",
    modal_item1_title: "もち米ミレット酒醸造体験 (1時間)",
    modal_item1_desc: "台湾初の認定伝統酒醸造体験。部族の文化を直接体験し、もち米の純粋な甘さを味わってください。",
    modal_item2_title: "先住民風手作り石鹸 (1時間)",
    modal_item2_desc: "伝統的な植物素材で抗菌手作り石鹸を作り、都蘭の自然な香りをお土産にどうぞ。",
    modal_footer_note: "⚠️ 最低4名様から | 7日前までにご予約ください<br>台東県都蘭キャンプ場・錄托邦部族スローライフ",
    modal_btn_book: "了解しました、追加購入へ",
    guest_label_name: "第{n}番目の代表者名：", guest_label_type: "第{n}番目のタイプ：", guest_placeholder: "第{n}番目の代表者名を入力"
  }
};

// ==========================================
// 📅 錄托邦連假定義規則（2026）
//   ✅ 連假費用從「國定假日前一晚」開始算
//   ✅ 國定假日的「最後一晚」不算連假（退帳日前一晚不加價）
//   ✅ 春節另以 CNY_DAYS 管理，邏輯相同
// ==========================================
const HOLIDAYS = [
    // 元旦
    "2026-01-01",
    // 228連假 (2/27～3/1 放假 3天)：連假費用夜 2/26+2/27+2/28，最後一晚(3/1)不計
    "2026-02-26", "2026-02-27", "2026-02-28",
    // 清明節連假 (4/3～4/6 放假 4天)：連假費用夜 4/2+4/3+4/4+4/5，最後一晚(4/6)不計
    "2026-04-02", "2026-04-03", "2026-04-04", "2026-04-05",
    // 勞動節連假 (5/1～5/3 放假 3天)：連假費用夜 4/30+5/1+5/2，最後一晚(5/3)不計
    "2026-04-30", "2026-05-01", "2026-05-02",
    // 端午節連假 (6/19～6/21 放假 3天)：連假費用夜 6/18+6/19+6/20，最後一晚(6/21)不計
    "2026-06-18", "2026-06-19", "2026-06-20",
    // 中秋節及教師節連假 (9/25～9/28 放假 4天)：連假費用夜 9/24+9/25+9/26+9/27，最後一晚(9/28)不計
    "2026-09-24", "2026-09-25", "2026-09-26", "2026-09-27",
    // 國慶日連假 (10/9～10/11 放假 3天)：連假費用夜 10/8+10/9+10/10，最後一晚(10/11)不計
    "2026-10-08", "2026-10-09", "2026-10-10",
    // 光復節連假 (10/24～10/26 放假 3天)：連假費用夜 10/23+10/24+10/25，最後一晚(10/26)不計
    "2026-10-23", "2026-10-24", "2026-10-25",
    // 行憲紀念日連假 (12/25～12/27 放假 3天)：連假費用夜 12/24+12/25+12/26，最後一晚(12/27)不計
    "2026-12-24", "2026-12-25", "2026-12-26",
    // 元旦前夕 (2027)
    "2026-12-31",

    // ── 2027 年 ──────────────────────────────
    // 元旦 (1/1 Fri)
    "2027-01-01",
    // 228和平紀念日連假 (2/28 Sun，補假 3/1 Mon)：連假費用夜 2/26+2/27+2/28，3/1不計
    "2027-02-26", "2027-02-27", "2027-02-28",
    // 兒童節/清明節連假 (4/4 Sun，補假 4/5 Mon)：連假費用夜 4/2+4/3+4/4，4/5不計
    "2027-04-02", "2027-04-03", "2027-04-04",
    // 勞動節 (5/1 Sat)：連假費用夜 4/30+5/1，5/2不計
    "2027-04-30", "2027-05-01",
    // 端午節連假 (6/20 Sun，補假 6/21 Mon)：連假費用夜 6/18+6/19+6/20，6/21不計
    "2027-06-18", "2027-06-19", "2027-06-20",
    // 中秋節 (9/25 Sat)：連假費用夜 9/24+9/25，9/26不計
    "2027-09-24", "2027-09-25",
    // 國慶日連假 (10/10 Sun，補假 10/11 Mon)：連假費用夜 10/8+10/9+10/10，10/11不計
    "2027-10-08", "2027-10-09", "2027-10-10",
    // 光復節 (10/25 Mon)：連假費用夜 10/22+10/23+10/24，10/25不計
    "2027-10-22", "2027-10-23", "2027-10-24",
    // 行憲紀念日 (12/25 Sat)：連假費用夜 12/24+12/25，12/26不計
    "2027-12-24", "2027-12-25",
    // 元旦前夕 (for 2028)
    "2027-12-31"
];
const MAKEUP_DAYS = [ "2026-02-07", "2026-02-21" ];
// 春節 (2/14～2/22 放假 9天)
//   連假費用夜：2/13(前夕) + 2/14～2/20；
//   最後一晚 2/21 為補班日（平日價）；退帳日 2/22 不計
const CNY_DAYS = [
    // 2026 春節 (2/14～2/22 放假 9天)
    "2026-02-13",
    "2026-02-14", "2026-02-15", "2026-02-16", "2026-02-17",
    "2026-02-18", "2026-02-19", "2026-02-20",
    // 2/21：MAKEUP_DAY（補班日），此處不列入；2/22：退帳日，不計
    // 2027 春節 (除夕 2/16 Tue，初一 2/17 Wed，官方約 2/15～2/21)
    // 連假費用夜：2/14(前夕/Sun) + 2/15～2/20；退帳日 2/21 不計
    "2027-02-14",
    "2027-02-15", "2027-02-16", "2027-02-17",
    "2027-02-18", "2027-02-19", "2027-02-20"
    // ⚠️ 2027 補班日待政府公告後補入 MAKEUP_DAYS
];
// 住滿連假折扣區間（含前夕、不含最後一晚，與 HOLIDAYS/CNY_DAYS 一致）
const HOLIDAY_BLOCKS = [
    // 2026
    ["2026-02-13", "2026-02-14", "2026-02-15", "2026-02-16", "2026-02-17", "2026-02-18", "2026-02-19", "2026-02-20"],
    ["2026-02-26", "2026-02-27", "2026-02-28"],
    ["2026-04-02", "2026-04-03", "2026-04-04", "2026-04-05"],
    ["2026-04-30", "2026-05-01", "2026-05-02"],
    ["2026-06-18", "2026-06-19", "2026-06-20"],
    ["2026-09-24", "2026-09-25", "2026-09-26", "2026-09-27"],
    ["2026-10-08", "2026-10-09", "2026-10-10"],
    ["2026-10-23", "2026-10-24", "2026-10-25"],
    ["2026-12-24", "2026-12-25", "2026-12-26"],
    // 2027
    ["2027-02-14", "2027-02-15", "2027-02-16", "2027-02-17", "2027-02-18", "2027-02-19", "2027-02-20"],
    ["2027-02-26", "2027-02-27", "2027-02-28"],
    ["2027-04-02", "2027-04-03", "2027-04-04"],
    ["2027-04-30", "2027-05-01"],
    ["2027-06-18", "2027-06-19", "2027-06-20"],
    ["2027-09-24", "2027-09-25"],
    ["2027-10-08", "2027-10-09", "2027-10-10"],
    ["2027-10-22", "2027-10-23", "2027-10-24"],
    ["2027-12-24", "2027-12-25"]
];

function changeLanguage(lang) {
  currentLang = lang;
  const t = TRANSLATIONS[lang] || TRANSLATIONS['zh'];
  document.querySelectorAll('[data-i18n]').forEach(element => {
    const key = element.getAttribute('data-i18n');
    if (t && t[key]) {
      if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') element.placeholder = t[key];
      else element.innerHTML = t[key];
    }
  });
  toggleInputs(); calculateTotal();
}
window.changeLanguage = changeLanguage;

// 修復 3: 移除 window.onload 內多餘的語言綁定
window.onload = function () {
  const visitTimeSelect = document.getElementById('visitTime');
  if (visitTimeSelect) { cacheVisitTimeOptions(); visitTimeSelect.addEventListener('change', calculateTotal); }

  fetch(GOOGLE_SCRIPT_URL)
    .then(response => { if (!response.ok) throw new Error("Network response was not ok"); return response.json(); })
    .then(data => {
      if (data.msg && data.msg !== "") { const marquee = document.getElementById('marquee-text'); if (marquee) marquee.innerText = data.msg; }
      if (data.blockedDates) { GLOBAL_BLOCKED_DATA = data.blockedDates; }
      GLOBAL_BLOCKED_DATA.full = [...new Set([...(GLOBAL_BLOCKED_DATA.full || []), ...MANUAL_BLOCKED_DATES])];
      updateCalendarBlocking();
    })
    .catch(error => { console.error('資料讀取失敗:', error); });

  // 露營樂訂單封鎖 (StarCraft & DT392 各一台，以露營樂為優先)
  fetch(EASYCAMP_GAS_URL)
    .then(function(r) { return r.json(); })
    .then(function(data) {
      if (data.ok) {
        if (data.starcraft && data.starcraft.length > 0) {
          GLOBAL_BLOCKED_DATA.starcraft = [...new Set([...(GLOBAL_BLOCKED_DATA.starcraft || []), ...data.starcraft])];
        }
        if (data.dt392 && data.dt392.length > 0) {
          GLOBAL_BLOCKED_DATA.dt392 = [...new Set([...(GLOBAL_BLOCKED_DATA.dt392 || []), ...data.dt392])];
        }
        updateCalendarBlocking();
      }
    })
    .catch(function(e) { console.warn('露營樂資料讀取失敗:', e); });
};

let hasShownDateNotice = false;
try {
    // 修復 2: 呼叫 zh 語言包設定
    flatpickr("#dateRange", {
      mode: "range", minDate: "today", maxDate: "2027-02-28", dateFormat: "Y-m-d (D)", locale: "zh",
      onOpen: function() {
        if (!hasShownDateNotice) { alert("⚠️ 【預約日期選擇提醒】\n\n請務必點選「進場日期」與「退場日期」！\n(不然無法算出價格唷，請點選出進、退場時間)"); hasShownDateNotice = true; }
      },
      onChange: function (dates) {
        if (dates.length === 2) {
          const type = document.getElementById('campType').value;
          const _SHARED = ['tent','car','moto','solo','camper','car_bed_vip'];
          let blocked = [...(GLOBAL_BLOCKED_DATA.full || [])];
          if (_SHARED.includes(type)) blocked = blocked.concat(GLOBAL_BLOCKED_DATA.camping || []);
          else if (type === 'starcraft') blocked = blocked.concat(GLOBAL_BLOCKED_DATA.starcraft || []);
          else if (type === 'dt392') blocked = blocked.concat(GLOBAL_BLOCKED_DATA.dt392 || []);
          else if (type === 'room') blocked = blocked.concat(GLOBAL_BLOCKED_DATA.room || []);
          else if (type === 'full_all') blocked = blocked.concat(GLOBAL_BLOCKED_DATA.pkg_blocked || [], GLOBAL_BLOCKED_DATA.room || []);
          else if (type === 'full_basic' || type === 'full_vans') blocked = blocked.concat(GLOBAL_BLOCKED_DATA.pkg_blocked || []);
          if (blocked.length > 0) {
            const blockedSet = new Set(blocked);
            let cur = new Date(dates[0].getFullYear(), dates[0].getMonth(), dates[0].getDate());
            const endD = new Date(dates[1].getFullYear(), dates[1].getMonth(), dates[1].getDate());
            while (cur < endD) {
              const key = cur.getFullYear() + '-' + String(cur.getMonth()+1).padStart(2,'0') + '-' + String(cur.getDate()).padStart(2,'0');
              if (blockedSet.has(key)) {
                alert('⚠️ 所選日期範圍內有已被預訂的日期，請重新選擇！');
                this.clear();
                return;
              }
              cur.setDate(cur.getDate() + 1);
            }
          }
        }
        updateNights(dates); checkCarBedVipAvailability(); calculateTotal();
      }
    });
} catch(e) { console.error("Flatpickr 初始化失敗", e); }

function checkCarBedVipAvailability() {
    const carBedOption = document.querySelector('option[value="car_bed_vip"]');
    if (!carBedOption) return;
    let hasHoliday = false, hasCNY = false;
    if (selectedDates.length >= 2) {
        let cur = new Date(selectedDates[0]);
        const end = new Date(selectedDates[1]);
        while (cur < end) {
            const d = formatDate(cur);
            if (CNY_DAYS.includes(d)) { hasCNY = true; break; }
            if (HOLIDAYS.includes(d) && !MAKEUP_DAYS.includes(d)) hasHoliday = true;
            cur.setDate(cur.getDate() + 1);
        }
    }
    const campTypeSelect = document.getElementById('campType');
    const holidayNotice = document.getElementById('carBedHolidayNotice');
    const cnyNotice = document.getElementById('carBedCnyNotice');
    if (hasCNY) {
        carBedOption.disabled = true;
        carBedOption.text = "🚙 車床天地特約會員 (春節期間不開放)";
        if (campTypeSelect && campTypeSelect.value === 'car_bed_vip') {
            campTypeSelect.value = "";
            toggleInputs();
        }
        if (cnyNotice) cnyNotice.classList.remove('hidden');
        if (holidayNotice) holidayNotice.classList.add('hidden');
    } else if (hasHoliday) {
        carBedOption.disabled = false;
        carBedOption.text = "🚙 車床天地特約會員 (連假一律 $600)";
        if (campTypeSelect && campTypeSelect.value === 'car_bed_vip' && holidayNotice) holidayNotice.classList.remove('hidden');
        if (cnyNotice) cnyNotice.classList.add('hidden');
    } else {
        carBedOption.disabled = false;
        carBedOption.text = "🚙 車床天地特約會員 (需驗證編號)";
        if (holidayNotice) holidayNotice.classList.add('hidden');
        if (cnyNotice) cnyNotice.classList.add('hidden');
    }
}

const CAMPING_CONFIG = {
  tent: { rates: { weekday: 700, weekend: 800, holiday: 1000, cny: 1000 }, nightRush: { weekday: 500, weekend: 600, holiday: 600, cny: 800 }, discountType: "fixed_amount" },
  moto: { rates: { weekday: 400, weekend: 500, holiday: 500, cny: 800 }, nightRush: { weekday: 300, weekend: 400, holiday: 500, cny: 500 }, discountType: "fixed_amount" },
  solo: { rates: { weekday: 400, weekend: 500, holiday: 500, cny: 800 }, nightRush: { weekday: 300, weekend: 400, holiday: 500, cny: 500 }, discountType: "fixed_amount" },
  car: { rates: { weekday: 600, weekend: 700, holiday: 1000, cny: 1000 }, nightRush: { weekday: 500, weekend: 600, holiday: 600, cny: 800 }, discountType: "fixed_amount" },
  // 車床天地：連假期間不鎖定日曆，一律收 $600（holiday/cny 各人數均設為 600）
  car_bed_vip: { people_rates: { 1: { weekday: 250, weekend: 350, holiday: 600, cny: 600 }, 2: { weekday: 300, weekend: 400, holiday: 600, cny: 600 }, 3: { weekday: 400, weekend: 500, holiday: 600, cny: 600 }, 4: { weekday: 500, weekend: 600, holiday: 600, cny: 600 } }, tent_add_on: { weekday: 50, weekend: 50, holiday: 50, cny: 50 }, ac_fee: 50, nightRush: { weekday: 300, weekend: 400, holiday: 500, cny: 500 }, discountType: "none" },
  camper: { rates: { weekday: 800, weekend: 1000, holiday: 1200, cny: 1500 }, nightRush: { weekday: 600, weekend: 700, holiday: 800, cny: 800 }, discountType: "fixed_amount_premium" },
  starcraft: { rates: { weekday: 1800, weekend: 2000, holiday: 2400, cny: 2800 }, discountType: "percentage" },
  dt392: { rates: { weekday: 1800, weekend: 2000, holiday: 2200, cny: 2600 }, discountType: "percentage" },
  room: { rates: { weekday: 2600, weekend: 2800, holiday: 2800, cny: 3400 }, discountType: "percentage" },
  full_basic: { rates: { weekday: 7000, weekend: 10000, holiday: 15000, cny: 15000 }, discountType: "full_venue_promo" },
  full_vans: { rates: { weekday: 10000, weekend: 16000, holiday: 18000, cny: 18000 }, discountType: "full_venue_promo" },
  full_all: { rates: { weekday: 13000, weekend: 18000, holiday: 20000, cny: 20000 }, discountType: "full_venue_promo" },
  venue_hourly: { type: "venue_hourly", weekdayRates: { '3hr': 3000, '5hr': 4500, '6hr': 6000, '8hr': 7500, 'day': 12000 }, holidayRates: { '3hr': 4500, '5hr': null, '6hr': 5500, '8hr': 7000, 'day': 15000 } },
  bicycle: { type: "bicycle", rates: { '2hr': 150, '4hr': 250, 'day': 400, '24hr': 600, '15day': 2500, '30day': 3500 } },
};

const TYPE_RULES = {
    room: { unitText: "基本單位：2人 / 1間 (最多容納 4 人)", extraLabel: "加人 ($600/人)", maxExtra: 2 },
    starcraft: { unitText: "基本單位：2人 / 1車 (最多可加2人)", extraLabel: "加人 ($200/人)", maxExtra: 2 },
    dt392: { unitText: "基本單位：2人 / 1車 (最多可加1人)", extraLabel: "加人 ($200/人)", maxExtra: 1 }
};

function toggleInputs() {
  const type = document.getElementById('campType').value;
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS['zh'];
  const unitQtySelect = document.getElementById('unitQty');

  unitQtySelect.innerHTML = `<option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option><option value="6">6</option><option value="7">7</option><option value="8">8</option><option value="9">9</option><option value="10">10</option>`;

  if (type === 'starcraft' || type === 'dt392') {
    unitQtySelect.innerHTML = '<option value="1">1</option>';
  }
  if (!unitQtySelect.value) { unitQtySelect.value = 1; }

  // 隱藏區塊
  hideElements([
      'nightsBlock', 'rentalDurationBlock', 'bikeBlock', 'extraOptions',
      'addonBlock', 'unitNotice', 'policyNotice', 'campingRules',
      'carBedBlock', 'rowRush', 'rowAC', 'rowAddons', 'bbqServiceBlock'
  ]);

  if (!type || type === "") { hideResult(); showElements(['campingRules']); return; }

  showElements(['bbqServiceBlock']);
  if (type === 'venue_hourly') { showElements(['rentalDurationBlock']); }
  else if (type === 'bicycle') { showElements(['bikeBlock']); }
  else {
    showElements(['nightsBlock', 'campingRules', 'policyNotice']);
    
    if (type === 'car_bed_vip') {
        showElements(['carBedBlock', 'extraOptions']);
        const acSpan = document.querySelector('[data-i18n="cb_ac"]'); if(acSpan) acSpan.innerText = "車用冷氣 (+50元/晚)";
    } else {
        showElements(['addonBlock']);
        const acSpan = document.querySelector('[data-i18n="cb_ac"]'); if(acSpan) acSpan.innerText = TRANSLATIONS[currentLang].cb_ac || "車用冷氣 (+100元/晚)";
    }

    if (!type.includes('full')) showElements(['unitNotice']);

    const checkInText = document.getElementById('checkInTimeText');
    const visitTimeSelect = document.getElementById('visitTime');
    restoreVisitTimeOptions();

    if (['room', 'starcraft', 'dt392'].includes(type)) {
      if (checkInText) { checkInText.innerText = TRANSLATIONS[currentLang].checkin_time_val_room; checkInText.style.color = "#800080"; checkInText.style.fontWeight = "bold"; }
      if (visitTimeSelect) {
        let opt1400 = visitTimeSelect.querySelector('option[value="14:00"]'); let opt1430 = visitTimeSelect.querySelector('option[value="14:30"]');
        if (opt1400) { opt1400.disabled = true; opt1400.hidden = true; } if (opt1430) { opt1430.disabled = true; opt1430.hidden = true; }
        let opt1500 = visitTimeSelect.querySelector('option[value="15:00"]'); if (opt1500) opt1500.text = "15:00 (check in time)";
        if (visitTimeSelect.value === "14:00" || visitTimeSelect.value === "14:30") visitTimeSelect.value = "";
      }
      stripNightRushLabels();
    } else {
      if (checkInText) { checkInText.innerText = TRANSLATIONS[currentLang].checkin_time_val; checkInText.style.color = ""; checkInText.style.fontWeight = ""; }
    }

    const extraPeopleLabel = document.getElementById('extraPeopleLabel');
    const extraPeopleInput = document.getElementById('extraPeople');
    const basicUnitDesc = document.getElementById('basicUnitDesc');

    if (TYPE_RULES[type]) {
        if (basicUnitDesc) basicUnitDesc.innerText = TYPE_RULES[type].unitText;
        if (extraPeopleLabel) extraPeopleLabel.innerHTML = `${TYPE_RULES[type].extraLabel} <br><small style='color:#888;'>*小一以下免費</small>`;
        if (extraPeopleInput) { extraPeopleInput.max = TYPE_RULES[type].maxExtra; extraPeopleInput.placeholder = `最多加 ${TYPE_RULES[type].maxExtra} 人`; if (parseInt(extraPeopleInput.value) > TYPE_RULES[type].maxExtra) extraPeopleInput.value = TYPE_RULES[type].maxExtra; }
    } else {
        if (basicUnitDesc) basicUnitDesc.innerText = t.basic_unit;
        if (extraPeopleLabel) extraPeopleLabel.innerHTML = `${t.label_extra_people} <br><small style='color:#888;'>*小一以下免費</small>`;
        if (extraPeopleInput) { extraPeopleInput.removeAttribute('max'); extraPeopleInput.placeholder = "0"; }
    }

    if (['tent', 'car', 'camper', 'moto', 'solo', 'car_bed_vip'].includes(type)) { showElements(['extraOptions']); } 
    else { ['useAC', 'bringPet'].forEach(id => { const box = document.getElementById(id); if (box) box.checked = false; }); }
  }

  if (type.includes('full') || ['bicycle', 'venue_hourly'].includes(type)) {
    hideElements(['qtyBlock', 'guestListBlock']); document.getElementById('unitQty').value = 1;
  } else {
    showElements(['qtyBlock']); generateGuestInputs();
  }

  updateCalendarBlocking(); calculateTotal();
}

function updateCalendarBlocking() {
  const type = document.getElementById('campType').value;
  const pickerElement = document.querySelector("#dateRange");
  if (!pickerElement || !pickerElement._flatpickr) return;
  const picker = pickerElement._flatpickr;

  const _SHARED_TYPES = ['tent','car','moto','solo','camper','car_bed_vip'];
  let dateStrings = [...(GLOBAL_BLOCKED_DATA.full || [])];
  if (_SHARED_TYPES.includes(type)) dateStrings = dateStrings.concat(GLOBAL_BLOCKED_DATA.camping || []);
  else if (type === 'starcraft') dateStrings = dateStrings.concat(GLOBAL_BLOCKED_DATA.starcraft || []);
  else if (type === 'dt392') dateStrings = dateStrings.concat(GLOBAL_BLOCKED_DATA.dt392 || []);
  else if (type === 'room') dateStrings = dateStrings.concat(GLOBAL_BLOCKED_DATA.room || []);
  else if (type === 'full_all') dateStrings = dateStrings.concat(GLOBAL_BLOCKED_DATA.pkg_blocked || [], GLOBAL_BLOCKED_DATA.room || []);
  else if (type === 'full_basic' || type === 'full_vans') dateStrings = dateStrings.concat(GLOBAL_BLOCKED_DATA.pkg_blocked || []);
  // 轉為本地 Date 物件，避免 UTC 字串造成時區偏移（台灣 UTC+8 會差一天）
  const datesToDisable = dateStrings.map(s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); });
  picker.set('disable', datesToDisable);
}

function onQtyChange() { generateGuestInputs(); calculateTotal(); }

function generateGuestInputs() {
  const qty = parseInt(document.getElementById('unitQty').value);
  const container = document.getElementById('guestInputsContainer');
  const block = document.getElementById('guestListBlock');
  if (!container || !block) return;
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS['zh'];

  container.innerHTML = "";
  if (qty > 1) {
    block.classList.remove('hidden');
    for (let i = 2; i <= qty; i++) {
      const lname = (t.guest_label_name || '第{n}位代表姓名：').replace('{n}', i);
      const ltype = (t.guest_label_type || '第{n}位露營類型：').replace('{n}', i);
      const lph = (t.guest_placeholder || '請輸入第{n}帳/車的代表姓名').replace('{n}', i);
      const div = document.createElement('div'); div.style.marginBottom = "10px";
      div.innerHTML = `<label style="font-size:0.9rem; color:#555;">${lname}</label><input type="text" class="guest-name-input" placeholder="${lph}" style="width:100%; padding:8px; border:1px solid #ddd; border-radius:4px; margin-bottom:6px;"><label style="font-size:0.9rem; color:#555;">${ltype}</label><select class="guest-type-select" style="width:100%; padding:8px; border:1px solid #ddd; border-radius:4px;"><option value="">${t.select_placeholder || '請選擇類型...'}</option><option value="tent">${t.opt_tent || '自搭帳篷'}</option><option value="moto">${t.opt_moto || '機車、單車露營'}</option><option value="solo">${t.opt_solo || '單人小帳篷'}</option><option value="car">${t.opt_car || '車宿、車泊、車露、加掛式車'}</option><option value="camper">${t.opt_camper || '自備拖車/自走式露營車'}</option><option value="starcraft">${t.opt_starcraft || 'StarCraft 美式復古拖車'}</option><option value="dt392">${t.opt_dt392 || '大馳 DT392 露營車'}</option><option value="room">${t.opt_room || '民宿房間'}</option></select>`;
      container.appendChild(div);
    }
  } else { block.classList.add('hidden'); }
}

function updateNights(dates) {
  selectedDates = Array.isArray(dates) ? dates : [];
  if (dates.length === 2) {
    const diffDays = Math.ceil(Math.abs(dates[1] - dates[0]) / (1000 * 60 * 60 * 24));
    document.getElementById('nights').value = diffDays;
  } else { document.getElementById('nights').value = 0; }
}

function formatDate(date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }

// 修復 1: 補齊所有未定義的 UI 互動函式
function openTribalModal() { document.getElementById('tribalModal').classList.remove('hidden'); document.getElementById('tribalModal').style.display = 'flex'; }
function closeTribalModal() { document.getElementById('tribalModal').classList.add('hidden'); document.getElementById('tribalModal').style.display = 'none'; }
function bookTribalPackage() {
    closeTribalModal();
    const cb = document.getElementById('enableTribal'); if(cb) cb.checked = true;
    toggleTribal(); calculateTotal();
    document.getElementById('calculatorSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function toggleTribal() {
    const isChecked = document.getElementById('enableTribal').checked;
    const block = document.getElementById('tribalInputBlock');
    if (isChecked) { block.classList.remove('hidden'); validateTribalPeople(); } else { block.classList.add('hidden'); }
}
function validateTribalPeople() {
    const input = document.getElementById('tribalPeople');
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['zh'];
    if (!input.value || parseInt(input.value) < 4) { alert(t.alert_tribal_min || "⚠️ 部落慢活體驗包最低需 4 人成行！"); input.value = 4; }
}

// 依類型取得單一晚的費率（考量週日民宿特例）
function getUnitNightlyRate(uType, rateType, dayOfWeek) {
    const uCfg = CAMPING_CONFIG[uType];
    if (!uCfg || !uCfg.rates) return 0;
    let rate = uCfg.rates[rateType] !== undefined ? uCfg.rates[rateType] : (uCfg.rates['holiday'] || 0);
    // 民宿週日按週末計價
    if (uType === 'room' && dayOfWeek === 0 && !['cny', 'holiday'].includes(rateType)) {
        rate = CAMPING_CONFIG.room.rates['weekend'];
    }
    return rate;
}

function calculateTotal() {
  const type = document.getElementById('campType').value;
  if (!type || type === "") { hideResult(); return; }
  const config = CAMPING_CONFIG[type];
  if (!config) { hideResult(); return; }

  const visitTime = document.getElementById('visitTime').value;
  const nightRushCb = document.getElementById('isNightRush');
  let isNightRush = false;
  if (!document.getElementById('extraOptions').classList.contains('hidden')) {
      if (visitTime) {
          const hour = parseInt(visitTime.split(':')[0]);
          if (hour >= 20) { isNightRush = true; }
      }
      if (nightRushCb && nightRushCb.checked) { isNightRush = true; }
  }

  hideElements(['rowAddons', 'rowRush', 'rowAC', 'rowTribal', 'rowUnitInfo', 'rowLongStay']);
  const discountRow = document.getElementById('discountPrice')?.parentElement;
  if (discountRow) discountRow.classList.remove('hidden');

  if (type === 'bicycle' || type === 'venue_hourly') {
    if (selectedDates.length < 1) { hideResult(); return; }
    ['useAC', 'bringPet'].forEach(id => { const b = document.getElementById(id); if(b) b.checked = false; });
    
    let finalPrice = 0;
    if (type === 'bicycle') {
        const qty = parseInt(document.getElementById('bikeQty').value) || 1;
        const scheme = document.getElementById('bikeScheme').value;
        finalPrice = (config.rates[scheme] || 0) * qty;
    } else {
        const scheme = document.getElementById('rentalScheme').value;
        const checkInDate = new Date(selectedDates[0]);
        let isVenueHoliday = ([0,5,6].includes(checkInDate.getDay()) || HOLIDAYS.includes(formatDate(checkInDate))) && !MAKEUP_DAYS.includes(formatDate(checkInDate));
        if (isVenueHoliday && scheme === '5hr') { alert("假日無 5 小時方案，將為您切換為 3 小時方案。"); document.getElementById('rentalScheme').value = '3hr'; finalPrice = config.holidayRates['3hr']; } 
        else { finalPrice = isVenueHoliday ? config.holidayRates[scheme] : config.weekdayRates[scheme]; }
    }
    
    document.getElementById('basePrice').innerText = finalPrice;
    ['addonPrice', 'rushPrice', 'acPrice', 'discountPrice'].forEach(id => document.getElementById(id).innerText = 0);
    document.getElementById('finalTotal').innerText = finalPrice;
    if (discountRow) discountRow.classList.add('hidden');
    showElements(['resultBox']);
    return;
  }

  if (selectedDates.length < 2) { hideResult(); return; }
  const nights = parseInt(document.getElementById('nights').value);
  if (nights < 1) { hideResult(); return; }

  let qty = 1;
  const qtyBlock = document.getElementById('qtyBlock');
  if (qtyBlock && !qtyBlock.classList.contains('hidden')) qty = parseInt(document.getElementById('unitQty').value) || 1;

  const useAC = document.getElementById('useAC')?.checked || false;
  const bringPet = document.getElementById('bringPet')?.checked || false;
  let basePrice = 0, rushPrice = 0, acPrice = 0, hasSaturday = false, isHolidayForDiscount = false;
  let currentDate = new Date(selectedDates[0]);

  // 修復 6: 長住 7 天自動升級邏輯
  let isLongStay = false;
  if (nights >= 7 && !type.includes('full') && type !== 'car_bed_vip') {
      let lsConfig = { 'tent': {7: 2450, 14: 4200, 21: 5880, 30: 7500}, 'car': {7: 2450, 14: 4200, 21: 5880, 30: 7500}, 'solo': {7: 2450, 14: 4200, 21: 5880, 30: 7500}, 'moto': {7: 2450, 14: 4200, 21: 5880, 30: 7500},
                       'camper': {7: 3500, 14: 5600, 21: 6300, 30: 8990}, 'starcraft': {7: 4900, 14: 9100, 21: 10500, 30: 12400}, 'dt392': {7: 4550, 14: 8400, 21: 9870, 30: 10850}, 'room': {7: 7000, 14: 10500, 21: 11550, 30: 14000} };
      const tls = TRANSLATIONS[currentLang] || TRANSLATIONS['zh'];
      const lsTierNames = {7: tls.ls_tier_7 || '一週方案', 14: tls.ls_tier_14 || '兩週方案', 21: tls.ls_tier_21 || '三週方案', 30: tls.ls_tier_30 || '一個月方案'};
      if (lsConfig[type]) {
          isLongStay = true;
          let pricingTier = nights >= 30 && lsConfig[type][30] ? 30 : (nights >= 21 && lsConfig[type][21] ? 21 : (nights >= 14 && lsConfig[type][14] ? 14 : 7));
          let extraNights = nights % pricingTier;
          let tierCount = Math.floor(nights / pricingTier);
          basePrice = (lsConfig[type][pricingTier] * tierCount) * qty;
          if (extraNights > 0) {
              basePrice += (extraNights * (config.rates['weekday'] || 0)) * qty;
          }
          const infoEl = document.getElementById('longStayInfo');
          const extraText = extraNights > 0 ? (tls.ls_extra_text || '，另加 ') + extraNights + (tls.ls_nights_text || ' 晚平日價') : '';
          if (infoEl) infoEl.innerText = '（' + lsTierNames[pricingTier] + ' × ' + tierCount + (tls.ls_groups_prefix || ' 組，每組 NT$') + lsConfig[type][pricingTier].toLocaleString() + extraText + '）';
          showElements(['rowLongStay']);
      }
  }

  // 若非長住專案，執行每日累加計算
  const unitBasePrices = new Array(qty).fill(0);

  if (!isLongStay) {
      for (let i = 0; i < nights; i++) {
        const dateStr = formatDate(currentDate);
        const dayOfWeek = currentDate.getDay();
        const isMakeup = MAKEUP_DAYS.includes(dateStr);
        let rateType = CNY_DAYS.includes(dateStr) ? 'cny' : (isMakeup ? 'weekday' : (HOLIDAYS.includes(dateStr) ? 'holiday' : ([5,6].includes(dayOfWeek) ? 'weekend' : 'weekday')));

        if (dayOfWeek === 6 && !isMakeup) hasSaturday = true;
        if (HOLIDAYS.includes(dateStr) || CNY_DAYS.includes(dateStr)) isHolidayForDiscount = true;

        // 收集各單位的類型：主類型 + 同行者各自選的類型
        const guestSelects = document.querySelectorAll('.guest-type-select');
        const unitTypes = [type];
        guestSelects.forEach(sel => { unitTypes.push(sel.value || type); });

        if (i === 0 && isNightRush) {
            // 第一晚即到費：依各單位分別計算
            let totalRush = 0;
            for (let u = 0; u < qty; u++) {
                const uType = unitTypes[u] || type;
                const uCfg = CAMPING_CONFIG[uType];
                if (uCfg && uCfg.nightRush) {
                    let uRush = uCfg.nightRush[rateType] || uCfg.nightRush['holiday'] || uCfg.nightRush['weekday'];
                    if (uType === 'camper') uRush = uRush * 0.8;
                    totalRush += uRush;
                } else {
                    // 無即到費設定的類型（如 starcraft/room）以正常費率計
                    totalRush += getUnitNightlyRate(uType, rateType, dayOfWeek);
                }
            }
            basePrice += totalRush; rushPrice = totalRush;
        } else {
            let dailyBase = 0;
            if (type === 'car_bed_vip') {
                // 車床天地依人數計價，維持原邏輯
                const pQty = parseInt(document.getElementById('carBedPeople').value) || 2;
                let personPrice = config.people_rates[pQty][rateType] !== undefined ? config.people_rates[pQty][rateType] : config.people_rates[pQty]['weekend'];
                let tentFee = document.getElementById('carBedTent').checked ? (config.tent_add_on[rateType] || 50) : 0;
                dailyBase = (personPrice + tentFee) * qty;
            } else {
                // 每個單位依自己的類型分別取費率，不受選擇順序影響
                for (let u = 0; u < qty; u++) {
                    const uType = unitTypes[u] || type;
                    const uRate = getUnitNightlyRate(uType, rateType, dayOfWeek);
                    dailyBase += uRate;
                    unitBasePrices[u] = (unitBasePrices[u] || 0) + uRate;
                }
            }
            basePrice += dailyBase;
        }

        if (useAC) acPrice += (type === 'car_bed_vip' ? 50 : 100) * qty;
        currentDate.setDate(currentDate.getDate() + 1);
      }
  } else {
      // 若為長住專案，依舊需計算冷氣費用
      if (useAC) acPrice += 100 * qty * nights;
  }

  let extraPersonPrice = type === 'room' ? 600 : (['starcraft', 'dt392'].includes(type) ? 200 : 300);
  const extraPeople = parseInt(document.getElementById('extraPeople').value) || 0;
  const visitors = parseInt(document.getElementById('visitors').value) || 0;
  const totalAddonCost = (extraPeople * extraPersonPrice * nights) + (visitors * 100) + (bringPet ? 100 * qty * nights : 0);

  let tribalPrice = 0;
  const enableTribal = document.getElementById('enableTribal');
  if (enableTribal && enableTribal.checked) {
      const tp = parseInt(document.getElementById('tribalPeople').value) || 4;
      tribalPrice = tp * 1200;
  }

  if (totalAddonCost > 0) { showElements(['rowAddons']); document.getElementById('addonPrice').innerText = totalAddonCost; } 
  else { document.getElementById('addonPrice').innerText = 0; }

  if (tribalPrice > 0) { showElements(['rowTribal']); document.getElementById('tribalTotal').innerText = tribalPrice; }
  else { document.getElementById('tribalTotal').innerText = 0; }

  let isFullHoliday = false;
  const stayDatesStr = [];
  let tempDate = new Date(selectedDates[0]);
  for (let i = 0; i < nights; i++) { stayDatesStr.push(formatDate(tempDate)); tempDate.setDate(tempDate.getDate() + 1); }
  for (let block of HOLIDAY_BLOCKS) { if (block.every(d => stayDatesStr.includes(d))) { isFullHoliday = true; break; } }

  let discount = 0;
  const totalPriceForDiscount = basePrice + acPrice;

  if (type === 'car_bed_vip' || isLongStay) {
      discount = 0;
  } 
  else if (config.discountType === 'full_venue_promo') {
      if (nights >= 2) discount = totalPriceForDiscount * 0.15;
  } else {
      // 各單位依自己的類型套用折扣，與選擇順序無關
      for (let u = 0; u < qty; u++) {
          const uType = unitTypes[u] || type;
          const uCfg = CAMPING_CONFIG[uType];
          if (!uCfg) continue;
          const uBase = isLongStay ? 0 : (unitBasePrices[u] || 0);
          if (uCfg.discountType === 'percentage') {
              if      (nights >= 5) discount += uBase * 0.20;
              else if (nights === 4) discount += uBase * 0.15;
              else if (nights === 3) discount += uBase * 0.10;
              else if (nights === 2) discount += uBase * 0.05;
          } else if (uCfg.discountType === 'fixed_amount' || uCfg.discountType === 'fixed_amount_premium') {
              if (nights >= 2) discount += Math.min((nights - 1) * 100, 500);
          }
      }
  }

  if (isFullHoliday && type !== 'car_bed_vip') discount += (totalPriceForDiscount * 0.05);

  // 同行者 95折：任一單位為租賃型，或全為一般露營且數量 > 1，皆享有
  if (!isLongStay && type !== 'car_bed_vip' && !type.includes('full') && (qty > 1 || extraPeople > 0)) {
      discount += totalPriceForDiscount * 0.05;
  }

  const total = Math.round(basePrice + acPrice + totalAddonCost + tribalPrice - discount);

  document.getElementById('basePrice').innerText = Math.round(basePrice);
  document.getElementById('rushPrice').innerText = isNightRush ? " (已含)" : 0;
  document.getElementById('acPrice').innerText = Math.round(acPrice);
  document.getElementById('discountPrice').innerText = Math.round(discount);
  document.getElementById('finalTotal').innerText = total;


  if (!document.getElementById('extraOptions').classList.contains('hidden')) {
    if (isNightRush) showElements(['rowRush']);
    if (Math.round(acPrice) > 0) showElements(['rowAC']);
  }

  if (TYPE_RULES[type]) {
    document.getElementById('unitInfoText').innerText = TYPE_RULES[type].unitText;
    showElements(['rowUnitInfo']);
  }

  showElements(['resultBox']);
}

function submitOrder() {
  // 修復 9: 驗證日期是否已選取
  const currentTranslations = TRANSLATIONS[currentLang] || TRANSLATIONS['zh'];
  if (selectedDates.length < 1 && !['bicycle', 'venue_hourly'].includes(document.getElementById('campType').value)) {
      alert(currentTranslations.alert_select_date || "⚠️ 請先選擇預約日期！"); return;
  }

  const confirmMsg = currentTranslations.confirm_room_policy || TRANSLATIONS['zh'].confirm_room_policy;

  if (!confirm(currentTranslations.confirm_submit || TRANSLATIONS['zh'].confirm_submit)) return;

  const name = document.getElementById('customerName').value.trim();
  const phone = document.getElementById('customerPhone').value.trim();
  const line = document.getElementById('customerLine').value.trim();
  const note = document.getElementById('customerNote').value.trim();
  const visitTime = document.getElementById('visitTime').value;

  if (!name || !phone) { alert(currentTranslations.alert_fill || TRANSLATIONS['zh'].alert_fill); return; }

  const typeSelect = document.getElementById('campType');
  const typeValue = typeSelect.value;
  if (['room', 'starcraft', 'dt392'].includes(typeValue) && !confirm(confirmMsg)) return;

  let details = `【${typeSelect.options[typeSelect.selectedIndex].text}】`;

  let qty = 1;
  if (!document.getElementById('qtyBlock').classList.contains('hidden')) {
    qty = parseInt(document.getElementById('unitQty').value);
  }

  if (['bicycle', 'venue_hourly'].includes(typeValue)) {
    const schemeId = typeValue === 'bicycle' ? 'bikeScheme' : 'rentalScheme';
    details += ` / 方案:${document.getElementById(schemeId).options[document.getElementById(schemeId).selectedIndex].text}`;
  } else {
    const ep = parseInt(document.getElementById('extraPeople').value) || 0;
    const vs = parseInt(document.getElementById('visitors').value) || 0;
    if (ep > 0) details += ` / 加人:${ep}`; if (vs > 0) details += ` / 訪客:${vs}`;

    if (document.getElementById('enableTribal') && document.getElementById('enableTribal').checked) {
        details += ` / 🌿部落體驗:${document.getElementById('tribalPeople').value}人`;
    }

    if (typeValue === 'car_bed_vip') {
        const carBedId = document.getElementById('carBedId').value.trim();
        if (!carBedId) { alert(currentTranslations.alert_car_bed_id || "⚠️ 請輸入「車床天地會員編號」才能享優惠價格喔！"); return; }
        details += ` / 🆔車床編號:${carBedId} / ${document.getElementById('carBedPeople').value}人` + (document.getElementById('carBedTent').checked ? " (有搭帳)" : "");
    }

    if (!document.getElementById('extraOptions').classList.contains('hidden')) {
      if (visitTime && parseInt(visitTime.split(':')[0]) >= 20) details += " (含夜衝)";
      if (document.getElementById('useAC').checked) details += " (含冷氣)";
      if (document.getElementById('bringPet').checked) details += " (含寵物)";
    }

    const guestInputs = document.querySelectorAll('.guest-name-input');
    const guestTypeSelects = document.querySelectorAll('.guest-type-select');
    let guestNames = [];
    guestInputs.forEach((input, index) => {
      if (input.value.trim() !== "") {
        const typeSelect = guestTypeSelects[index];
        const typeText = typeSelect && typeSelect.value ? ` [${typeSelect.options[typeSelect.selectedIndex].text}]` : '';
        guestNames.push(`(第${index + 2}位: ${input.value.trim()}${typeText})`);
      }
    });
    if (guestNames.length > 0) { details += `\n同行：${guestNames.join('、')}`; }
  }

  if (visitTime) details += ` / 預計時間:${visitTime}`;

  const bbqGrillCb = document.getElementById('addBbqGrill');
  const bbqSupplyCb = document.getElementById('addBbqSupply');
  if (bbqGrillCb && bbqGrillCb.checked) {
    const pkg = document.querySelector('input[name="bbqPackage"]:checked');
    details += ' / ➕🔥代烤服務(' + (pkg ? pkg.value : '洽詢報價') + ')';
  }
  if (bbqSupplyCb && bbqSupplyCb.checked) details += ' / ➕🥩食材代購(私訊報價)';

  const btn = document.getElementById('submitBtn');
  const originalText = btn.innerText; btn.innerText = "⏳ 處理中..."; btn.disabled = true;
  const last5 = document.getElementById('last5').value.trim(); 
  const noteCombined = (last5 ? `[末五碼:${last5}] ` : "") + note;

  const nightsVal = document.getElementById('nights') ? document.getElementById('nights').value : 0;
  const orderData = {
    name: name, phone: phone, line: line, dateRange: document.getElementById('dateRange').value,
    itemDetails: details, totalPrice: document.getElementById('finalTotal').innerText, note: noteCombined, last5: last5,
    type: typeValue, nights: nightsVal, qty: qty, _token: API_TOKEN
  };

  fetch(GOOGLE_SCRIPT_URL, { method: "POST", body: JSON.stringify(orderData), headers: { "Content-Type": "text/plain" } })
    .then(response => response.json())
    .then(data => {
        if (data.status === 'conflict') {
            alert(currentTranslations.alert_conflict || "⚠️ 很抱歉！您選擇的日期剛剛已被其他客戶預訂。\n\n系統將重新載入可預訂日期，請重新選擇！");
            fetch(GOOGLE_SCRIPT_URL)
              .then(r => r.json())
              .then(d => { if (d.blockedDates) { GLOBAL_BLOCKED_DATA = d.blockedDates; } GLOBAL_BLOCKED_DATA.full = [...new Set([...(GLOBAL_BLOCKED_DATA.full || []), ...MANUAL_BLOCKED_DATES])]; updateCalendarBlocking(); })
              .catch(() => {});
            const picker = document.querySelector('#dateRange')._flatpickr;
            if (picker) picker.clear();
            btn.innerText = originalText; btn.disabled = false;
            return;
        }
        alert(currentTranslations.alert_success || "🎉 預訂資料已送出！\n\n【請務必完成匯款以保留營位】\n🏦 合作金庫 (006)\n💰 帳號：5492988007780\n\n⚠️ 系統將自動開啟 LINE，請務必「貼上」剛剛複製的帳號或截圖回傳給營主確認！");
        openLineApp(orderData);
        ['customerName', 'customerPhone', 'customerLine', 'customerNote', 'last5'].forEach(id => { const el = document.getElementById(id); if(el) el.value = ''; });
        btn.innerText = "✅ 完成"; setTimeout(() => { btn.innerText = originalText; btn.disabled = false; }, 3000);
    }).catch(error => { console.error('Error:', error); alert(currentTranslations.alert_connection_error || "連線忙碌中，請稍後再試。"); btn.innerText = originalText; btn.disabled = false; });
}

function openLineApp(formData) {
  const BANK_INFO = `【匯款資訊】\n銀行代碼：006 (合作金庫)\n銀行帳號：5492-9880-07780\n戶名：錄托邦露營區`;
  const message = `Hi 錄托邦，我剛剛在官網下單了！\n\n👤 姓名：${formData.name}\n📞 電話：${formData.phone}\n📅 日期：${formData.dateRange}\n⛺ 項目：${formData.itemDetails}\n💰 總金額：$${formData.totalPrice}\n🏧 帳號末五碼：${formData.last5 || "尚未匯款"}\n📝 備註：${formData.note || "無"}\n\n${BANK_INFO}\n\n請幫我保留營位，謝謝！`;
  window.location.href = `https://line.me/R/oaMessage/@lutopia/?${encodeURIComponent(message)}`;
}

function hideResult() { hideElements(['resultBox']); }

function toggleBbqOptions() {
  const cb = document.getElementById('addBbqGrill');
  const opts = document.getElementById('bbqGrillOptions');
  if (!opts) return;
  opts.style.display = cb.checked ? 'block' : 'none';
  if (!cb.checked) document.querySelectorAll('input[name="bbqPackage"]').forEach(r => r.checked = false);
}

function resetForm() {
  const flatpickrEl = document.querySelector("#dateRange");
  if (flatpickrEl && flatpickrEl._flatpickr) flatpickrEl._flatpickr.clear(); 
  selectedDates = [];
  document.getElementById('campType').value = ""; toggleInputs();
  document.getElementById('nights').value = '0';
  ['useAC', 'bringPet', 'carBedTent', 'isNightRush', 'enableTribal'].forEach(id => { const el = document.getElementById(id); if(el) el.checked = false; });
  
  ['bikeQty', 'extraPeople', 'visitors'].forEach(id => { const el = document.getElementById(id); if(el) el.value = (id==='bikeQty'?1:0); });
  if (document.getElementById('tribalPeople')) document.getElementById('tribalPeople').value = 4;
  if (document.getElementById('tribalInputBlock')) document.getElementById('tribalInputBlock').classList.add('hidden');

  document.getElementById('visitTime').selectedIndex = 0;
  ['carBedId', 'last5'].forEach(id => { const el = document.getElementById(id); if(el) el.value = ''; });
  hideResult();
}

function selectPlan(planValue) {
  document.getElementById('campType').value = planValue; toggleInputs();
  const target = document.getElementById('calculatorSection'); if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function copyBankInfo() {
    const account = document.getElementById('bankAccount').innerText;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(account).then(() => alert("✅ 帳號已複製！\n請開啟您的銀行 APP 進行轉帳。")).catch(() => prompt("請長按複製帳號：", account));
    else prompt("請長按複製帳號：", account);
}