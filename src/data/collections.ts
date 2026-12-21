export interface ComparePair {
  slug: string;
  left: string;
  right: string;
  titleEn: string;
  titleZh: string;
}

export interface BudgetScenario {
  slug: string;
  seats: number;
  numbers: number;
  monthlySms: number;
  cycle: "annual" | "monthly";
  focusCat: "all" | "voip-ucaas" | "ccaas" | "call-tracking" | "business-sms" | "voice-sip-api";
  titleEn: string;
  titleZh: string;
}

export interface GuideMeta {
  slug: string;
  titleEn: string;
  titleZh: string;
  summaryEn: string;
  summaryZh: string;
  publishedDate: string;
}

export const COMPARE_PAIRS: ComparePair[] = [
  { slug: "quo-openphone-vs-ringcentral", left: "quo-openphone", right: "ringcentral", titleEn: "Quo (OpenPhone) vs RingCentral", titleZh: "Quo（原 OpenPhone）对比 RingCentral" },
  { slug: "quo-openphone-vs-aircall", left: "quo-openphone", right: "aircall", titleEn: "Quo (OpenPhone) vs Aircall", titleZh: "Quo 对比 Aircall" },
  { slug: "aircall-vs-justcall", left: "aircall", right: "justcall", titleEn: "Aircall vs JustCall", titleZh: "Aircall 对比 JustCall" },
  { slug: "ringcentral-vs-zoom-phone", left: "ringcentral", right: "zoom-phone", titleEn: "RingCentral vs Zoom Phone", titleZh: "RingCentral 对比 Zoom Phone" },
  { slug: "ringcentral-vs-teams-phone", left: "ringcentral", right: "teams-phone", titleEn: "RingCentral vs Microsoft Teams Phone", titleZh: "RingCentral 对比 Microsoft Teams Phone" },
  { slug: "justcall-vs-cloudtalk", left: "justcall", right: "cloudtalk", titleEn: "JustCall vs CloudTalk", titleZh: "JustCall 对比 CloudTalk" },
  { slug: "cloudtalk-vs-aircall", left: "cloudtalk", right: "aircall", titleEn: "CloudTalk vs Aircall", titleZh: "CloudTalk 对比 Aircall" },
  { slug: "krispcall-vs-calilio", left: "krispcall", right: "calilio", titleEn: "KrispCall vs Calilio", titleZh: "KrispCall 对比 Calilio" },
  { slug: "ringover-vs-airphone-toky", left: "ringover", right: "airphone-toky", titleEn: "Ringover vs Toky", titleZh: "Ringover 对比 Toky" },
  { slug: "callhippo-vs-krispcall", left: "callhippo", right: "krispcall", titleEn: "CallHippo vs KrispCall", titleZh: "CallHippo 对比 KrispCall" },
  { slug: "sonetel-vs-line2", left: "sonetel", right: "line2", titleEn: "Sonetel vs Line2", titleZh: "Sonetel 对比 Line2" },
  { slug: "unitel-voice-vs-dialaxy", left: "unitel-voice", right: "dialaxy", titleEn: "Unitel Voice vs Dialaxy", titleZh: "Unitel Voice 对比 Dialaxy" },
  { slug: "3cx-vs-telzio", left: "3cx", right: "telzio", titleEn: "3CX vs Telzio", titleZh: "3CX 对比 Telzio" },
  { slug: "talkdesk-vs-genesys-cloud", left: "talkdesk", right: "genesys-cloud", titleEn: "Talkdesk vs Genesys Cloud CX", titleZh: "Talkdesk 对比 Genesys Cloud CX" },
  { slug: "twilio-flex-vs-zendesk-talk", left: "twilio-flex", right: "zendesk-talk", titleEn: "Twilio Flex vs Zendesk Talk", titleZh: "Twilio Flex 对比 Zendesk Talk" },
  { slug: "retell-ai-vs-vapi", left: "retell-ai", right: "vapi", titleEn: "Retell AI vs Vapi", titleZh: "Retell AI 对比 Vapi" },
  { slug: "callin-io-vs-retell-ai", left: "callin-io", right: "retell-ai", titleEn: "Callin.io vs Retell AI", titleZh: "Callin.io 对比 Retell AI" },
  { slug: "quo-phone-burner-vs-justcall", left: "quo-phone-burner", right: "justcall", titleEn: "PhoneBurner vs JustCall", titleZh: "PhoneBurner 对比 JustCall" },
  { slug: "whatconverts-vs-nimbata", left: "whatconverts", right: "nimbata", titleEn: "WhatConverts vs Nimbata", titleZh: "WhatConverts 对比 Nimbata" },
  { slug: "callbox-tracker-vs-whatconverts", left: "callbox-tracker", right: "whatconverts", titleEn: "Analytic Call Tracking vs WhatConverts", titleZh: "Analytic Call Tracking 对比 WhatConverts" },
  { slug: "fireflies-ai-vs-avoma", left: "fireflies-ai", right: "avoma", titleEn: "Fireflies.ai vs Avoma", titleZh: "Fireflies.ai 对比 Avoma" },
  { slug: "grain-vs-tldv", left: "grain", right: "tldv", titleEn: "Grain vs tl;dv", titleZh: "Grain 对比 tl;dv" },
  { slug: "simpletexting-vs-slicktext", left: "simpletexting", right: "slicktext", titleEn: "SimpleTexting vs SlickText", titleZh: "SimpleTexting 对比 SlickText" },
  { slug: "ez-texting-vs-textedly", left: "ez-texting", right: "textedly", titleEn: "EZ Texting vs Textedly", titleZh: "EZ Texting 对比 Textedly" },
  { slug: "textmagic-vs-textrequest", left: "textmagic", right: "textrequest", titleEn: "TextMagic vs Text Request", titleZh: "TextMagic 对比 Text Request" },
  { slug: "zipwhip-heymarket-vs-respond-io", left: "zipwhip-heymarket", right: "respond-io", titleEn: "Heymarket vs respond.io", titleZh: "Heymarket 对比 respond.io" },
  { slug: "twilio-vs-telnyx", left: "twilio", right: "telnyx", titleEn: "Twilio vs Telnyx", titleZh: "Twilio 对比 Telnyx" },
  { slug: "plivo-vs-twilio", left: "plivo", right: "twilio", titleEn: "Plivo vs Twilio", titleZh: "Plivo 对比 Twilio" },
];

export const BUDGET_SCENARIOS: BudgetScenario[] = [
  { slug: "voip-1seat-1num-0sms-annual", seats: 1, numbers: 1, monthlySms: 0, cycle: "annual", focusCat: "voip-ucaas", titleEn: "Solo line · 1 seat · 1 number (Annual)", titleZh: "单人线路 · 1 席位 · 1 号码（年付）" },
  { slug: "voip-1seat-1num-500sms-monthly", seats: 1, numbers: 1, monthlySms: 500, cycle: "monthly", focusCat: "voip-ucaas", titleEn: "Solo founder · 1 seat · 500 SMS (Monthly)", titleZh: "独立办公 · 1 席位 · 500 短信（月付）" },
  { slug: "voip-3seats-2nums-500sms-annual", seats: 3, numbers: 2, monthlySms: 500, cycle: "annual", focusCat: "voip-ucaas", titleEn: "Small team · 3 seats · 2 numbers (Annual)", titleZh: "小型团队 · 3 席位 · 2 号码（年付）" },
  { slug: "voip-3seats-2nums-500sms-monthly", seats: 3, numbers: 2, monthlySms: 500, cycle: "monthly", focusCat: "voip-ucaas", titleEn: "Small team · 3 seats · 2 numbers (Monthly)", titleZh: "小型团队 · 3 席位 · 2 号码（月付）" },
  { slug: "voip-5seats-3nums-2500sms-annual", seats: 5, numbers: 3, monthlySms: 2500, cycle: "annual", focusCat: "voip-ucaas", titleEn: "Startup office · 5 seats · 3 numbers (Annual)", titleZh: "成长团队 · 5 席位 · 3 号码（年付）" },
  { slug: "voip-5seats-3nums-2500sms-monthly", seats: 5, numbers: 3, monthlySms: 2500, cycle: "monthly", focusCat: "voip-ucaas", titleEn: "Startup office · 5 seats · 3 numbers (Monthly)", titleZh: "成长团队 · 5 席位 · 3 号码（月付）" },
  { slug: "voip-10seats-5nums-2500sms-annual", seats: 10, numbers: 5, monthlySms: 2500, cycle: "annual", focusCat: "voip-ucaas", titleEn: "Sales team · 10 seats · 5 numbers (Annual)", titleZh: "销售团队 · 10 席位 · 5 号码（年付）" },
  { slug: "voip-25seats-10nums-10000sms-annual", seats: 25, numbers: 10, monthlySms: 10000, cycle: "annual", focusCat: "voip-ucaas", titleEn: "Mid-market · 25 seats · 10 numbers (Annual)", titleZh: "中型办公室 · 25 席位 · 10 号码（年付）" },
  { slug: "voip-50seats-25nums-50000sms-annual", seats: 50, numbers: 25, monthlySms: 50000, cycle: "annual", focusCat: "voip-ucaas", titleEn: "Multi-site · 50 seats · 25 numbers (Annual)", titleZh: "多地分部 · 50 席位 · 25 号码（年付）" },
  { slug: "ccaas-5seats-annual", seats: 5, numbers: 3, monthlySms: 2500, cycle: "annual", focusCat: "ccaas", titleEn: "Support desk · 5 CCaaS agents (Annual)", titleZh: "客服坐席 · 5 席呼叫中心（年付）" },
  { slug: "ccaas-10seats-annual", seats: 10, numbers: 5, monthlySms: 5000, cycle: "annual", focusCat: "ccaas", titleEn: "Outbound floor · 10 CCaaS agents (Annual)", titleZh: "外呼中心 · 10 席呼叫中心（年付）" },
  { slug: "ccaas-25seats-monthly", seats: 25, numbers: 10, monthlySms: 10000, cycle: "monthly", focusCat: "ccaas", titleEn: "Peak support · 25 CCaaS agents (Monthly)", titleZh: "旺季客服 · 25 席呼叫中心（月付）" },
  { slug: "ccaas-50seats-annual", seats: 50, numbers: 20, monthlySms: 25000, cycle: "annual", focusCat: "ccaas", titleEn: "Enterprise CCaaS · 50 agents (Annual)", titleZh: "大型客服 · 50 席呼叫中心（年付）" },
  { slug: "track-5nums-annual", seats: 3, numbers: 5, monthlySms: 0, cycle: "annual", focusCat: "call-tracking", titleEn: "Local agency · 5 tracking numbers (Annual)", titleZh: "代运营 · 5 个追踪号码（年付）" },
  { slug: "track-15nums-annual", seats: 5, numbers: 15, monthlySms: 500, cycle: "annual", focusCat: "call-tracking", titleEn: "Multi-client · 15 tracking numbers (Annual)", titleZh: "多客户代理 · 15 个追踪号码（年付）" },
  { slug: "track-25nums-monthly", seats: 10, numbers: 25, monthlySms: 500, cycle: "monthly", focusCat: "call-tracking", titleEn: "National campaigns · 25 numbers (Monthly)", titleZh: "全国投放 · 25 个追踪号码（月付）" },
  { slug: "sms-500-annual", seats: 2, numbers: 1, monthlySms: 500, cycle: "annual", focusCat: "business-sms", titleEn: "Starter texting · 500 SMS/mo (Annual)", titleZh: "入门短信 · 月 500 条（年付）" },
  { slug: "sms-2500-annual", seats: 3, numbers: 2, monthlySms: 2500, cycle: "annual", focusCat: "business-sms", titleEn: "Growth texting · 2,500 SMS/mo (Annual)", titleZh: "成长短信 · 月 2,500 条（年付）" },
  { slug: "sms-10000-annual", seats: 5, numbers: 3, monthlySms: 10000, cycle: "annual", focusCat: "business-sms", titleEn: "Campaign texting · 10,000 SMS/mo (Annual)", titleZh: "活动群发 · 月 10,000 条（年付）" },
  { slug: "sms-50000-monthly", seats: 10, numbers: 5, monthlySms: 50000, cycle: "monthly", focusCat: "business-sms", titleEn: "High-volume SMS · 50,000 SMS/mo (Monthly)", titleZh: "大流量短信 · 月 50,000 条（月付）" },
  { slug: "api-3seats-annual", seats: 3, numbers: 3, monthlySms: 2500, cycle: "annual", focusCat: "voice-sip-api", titleEn: "Voice API pilot · ~900 mins/mo", titleZh: "语音接口试运行 · 约 900 分钟/月" },
  { slug: "api-10seats-annual", seats: 10, numbers: 10, monthlySms: 10000, cycle: "annual", focusCat: "voice-sip-api", titleEn: "Elastic SIP · ~3,000 mins/mo", titleZh: "弹性 SIP 中继 · 约 3,000 分钟/月" },
  { slug: "api-50seats-annual", seats: 50, numbers: 25, monthlySms: 50000, cycle: "annual", focusCat: "voice-sip-api", titleEn: "High-volume voice · ~15,000 mins/mo", titleZh: "高并发语音 · 约 15,000 分钟/月" },
  { slug: "full-stack-10seats-annual", seats: 10, numbers: 5, monthlySms: 2500, cycle: "annual", focusCat: "all", titleEn: "All-category median · 10 seats (Annual)", titleZh: "全品类参考 · 10 席位（年付）" },
];

export const GUIDES: GuideMeta[] = [
  {
    slug: "business-voip-and-ccaas-seat-pricing-cliffs-2026",
    titleEn: "2026 Business VoIP & CCaaS Seat Minimums and Pricing Cliffs",
    titleZh: "2026 企业云电话与呼叫中心席位门槛及升档对比",
    summaryEn: "Compare published 2026 USD rate cards across Quo (OpenPhone), RingCentral, Aircall, Zoom Phone, JustCall, CloudTalk, Ringover, Talkdesk, Genesys, and Twilio Flex.",
    summaryZh: "核验 Quo（原 OpenPhone）、RingCentral、Aircall、Zoom Phone、JustCall、CloudTalk、Ringover、Talkdesk、Genesys 与 Twilio Flex 实价与最低席位限制。",
    publishedDate: "2026-12-21",
  },
  {
    slug: "call-tracking-and-business-sms-budget-guide-2026",
    titleEn: "Call Tracking, Conversation Intel & Business SMS Budget Guide (2026)",
    titleZh: "2026 通话追踪、录音分析与商务短信预算指南",
    summaryEn: "Real 2026 rates across WhatConverts, Nimbata, Analytic Call Tracking, Fireflies, Avoma, Grain, SimpleTexting, EZ Texting, Textedly, SlickText, TextMagic, and Heymarket.",
    summaryZh: "横向对比通话追踪、录音纪要与商务短信按条档位定价，估算 A2P 10DLC 报备与超额成本。",
    publishedDate: "2026-12-21",
  },
  {
    slug: "voice-api-sip-trunking-and-ai-agent-tco-2026",
    titleEn: "Voice API, Elastic SIP Trunking & AI Voice Agent TCO (2026)",
    titleZh: "2026 语音接口、弹性 SIP 中继与 AI 语音坐席总成本指南",
    summaryEn: "Compare per-minute bills across Twilio, Telnyx, Plivo, SignalWire, Voximplant, Retell AI, Vapi, Callin.io, SIP.US, and SIPTRUNK from 900 to 15,000+ minutes/month.",
    summaryZh: "按分钟拆解 Twilio、Telnyx、Plivo、SignalWire、Voximplant、Retell AI、Vapi、Callin.io 与无限通道 SIP 中继的盈亏平衡点。",
    publishedDate: "2026-12-21",
  },
  {
    slug: "open-source-pbx-sip-and-sms-gateway-guide-2026",
    titleEn: "Open-Source PBX, SIP Proxies & SMS Gateways Guide (2026)",
    titleZh: "2026 开源 PBX、SIP 代理与短信网关选型指南",
    summaryEn: "Verified raw licenses, stars, and self-hosting costs across all 27 active open-source VoIP, PBX, voice AI, and SMS gateway repositories.",
    summaryZh: "汇总 27 个已核验原始许可与活跃度的开源 PBX、SIP 代理、语音代理及短信网关仓库自托管成本。",
    publishedDate: "2026-12-21",
  },
];
