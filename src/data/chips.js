export const chips = [
  { "id": "a18pro",   "brand": "apple",    "name": "A18 Pro",            "process": "台积电 3nm (N3E)",       "icon": "🍎", "spec": "6核 | 2+4",  "cpu": "2×4.05 GHz + 4×2.42 GHz", "gpu": "Apple 6-core",  "node": "N3E",  "year": 2024, "score": 9300,  "tier": "flagship", "desc": "Apple 迄今最强移动芯片，搭载于 iPhone 16 Pro 系列。第二代 3nm 工艺，CPU 单核性能遥遥领先，GPU 支持硬件光追，能效比再创新高。" },
  { "id": "a18",      "brand": "apple",    "name": "A18",                "process": "台积电 3nm (N3E)",       "icon": "🍎", "spec": "5核GPU",      "cpu": "2×4.04 GHz + 4×2.20 GHz", "gpu": "Apple 5-core",  "node": "N3E",  "year": 2024, "score": 8200,  "tier": "flagship", "desc": "A18 Pro 的精简版，GPU 少一个核心，搭载于 iPhone 16 标准版。日常使用体验几乎无差别，性价比更高。" },
  { "id": "a17pro",   "brand": "apple",    "name": "A17 Pro",            "process": "台积电 3nm (N3B)",       "icon": "🍎", "spec": "6核 | 2+4",  "cpu": "2×3.78 GHz + 4×2.11 GHz", "gpu": "Apple 6-core",  "node": "N3B",  "year": 2023, "score": 7500,  "tier": "flagship", "desc": "全球首款 3nm 手机芯片，开创性采用 N3B 制程。GPU 引入硬件光追与 MetalFX 超分，图形性能大幅跃升。" },
  { "id": "a16",      "brand": "apple",    "name": "A16 Bionic",         "process": "台积电 4nm (N4P)",       "icon": "🍎", "spec": "6核 | 2+4",  "cpu": "2×3.46 GHz + 4×2.02 GHz", "gpu": "Apple 5-core",  "node": "N4P",  "year": 2022, "score": 6800,  "tier": "flagship", "desc": "A15 的稳健迭代，能效比和峰值性能均衡提升。加入 LPDDR5 内存支持，为实时活动与灵动岛提供硬件基础。" },
  { "id": "a15",      "brand": "apple",    "name": "A15 Bionic",         "process": "台积电 5nm (N5P)",       "icon": "🍎", "spec": "6核 | 2+4",  "cpu": "2×3.23 GHz + 4×2.02 GHz", "gpu": "Apple 5-core",  "node": "N5P",  "year": 2021, "score": 5400,  "tier": "flagship", "desc": "一代神 U，至今仍被安卓旗舰追赶单核跑分。极为出色的能效曲线，续航表现至今仍是标杆。" },
  { "id": "m4",       "brand": "apple",    "name": "M4",                 "process": "台积电 3nm (N3E)",       "icon": "💻", "spec": "10核 | 4+6", "cpu": "4×4.40 GHz + 6×2.85 GHz", "gpu": "Apple 10-core", "node": "N3E",  "year": 2024, "score": 11200, "tier": "flagship", "desc": "iPad Pro 首发的新一代桌面级芯片，4 个性能核主频高达 4.4GHz。NPU 算力 38 TOPS，为 AI 工作负载全面加速。" },
  { "id": "m3pro",    "brand": "apple",    "name": "M3 Pro",             "process": "台积电 3nm (N3B)",       "icon": "💻", "spec": "12核 | 6+6", "cpu": "6×4.05 GHz + 6×2.75 GHz", "gpu": "Apple 18-core", "node": "N3B",  "year": 2023, "score": 10500, "tier": "flagship", "desc": "面向专业创作者的 MacBook Pro 芯片，GPU 核心数翻倍至 18 核，支持硬件加速光线追踪与 AV1 硬件解码。" },
  { "id": "sd8g4",    "brand": "qualcomm", "name": "Snapdragon 8 Gen 4", "process": "台积电 3nm (N3E)",       "icon": "🐲", "spec": "8核 Oryon",  "cpu": "2×4.32 GHz + 6×3.53 GHz", "gpu": "Adreno 830",   "node": "N3E",  "year": 2024, "score": 8800,  "tier": "flagship", "desc": "高通全自研 Oryon CPU 登顶安卓性能王座，主频突破 4.3GHz。Adreno 830 GPU 结合 LPDDR5T 内存，游戏帧率问鼎安卓阵营。" },
  { "id": "sd8g3",    "brand": "qualcomm", "name": "Snapdragon 8 Gen 3", "process": "台积电 4nm (N4P)",       "icon": "🐲", "spec": "8核 | 1+5+2", "cpu": "1×3.30 GHz + 5×3.20 GHz + 2×2.30 GHz", "gpu": "Adreno 750", "node": "N4P",  "year": 2023, "score": 7400,  "tier": "flagship", "desc": "安卓阵营首款采用 1+5+2 三丛集架构的旗舰芯，AI 引擎算力暴增，支持端侧运行百亿参数大模型。" },
  { "id": "sd8g2",    "brand": "qualcomm", "name": "Snapdragon 8 Gen 2", "process": "台积电 4nm (N4)",        "icon": "🐲", "spec": "8核 | 1+4+3", "cpu": "1×3.20 GHz + 4×2.80 GHz + 3×2.00 GHz", "gpu": "Adreno 740", "node": "N4",   "year": 2022, "score": 5800,  "tier": "flagship", "desc": "摆脱三星代工的翻身之作，能效与峰值双丰收。Adreno 740 GPU 首次支持硬件级光线追踪，游戏体验全面提升。" },
  { "id": "sd8sgen3", "brand": "qualcomm", "name": "Snapdragon 8s Gen 3","process": "台积电 4nm (N4P)",       "icon": "🐲", "spec": "8核 | 1+4+3", "cpu": "1×3.00 GHz + 4×2.80 GHz + 3×2.00 GHz", "gpu": "Adreno 735", "node": "N4P",  "year": 2024, "score": 5600,  "tier": "premium", "desc": "「小 8 Gen 3」——保留旗舰 AI 能力但削减缓存和 GPU 规模。定位次旗舰，给中高端手机提供接近旗舰的性能体验。" },
  { "id": "sd7g3",    "brand": "qualcomm", "name": "Snapdragon 7+ Gen 3","process": "台积电 4nm (N4)",        "icon": "🐲", "spec": "8核 | 1+4+3", "cpu": "1×2.80 GHz + 4×2.60 GHz + 3×1.90 GHz", "gpu": "Adreno 732", "node": "N4",   "year": 2024, "score": 4800,  "tier": "mid", "desc": "7 系列最强芯片，性能越级打击上代旗舰。台积电 N4 工艺带来极佳能效，是中端机体验飞跃的关键芯。" },
  { "id": "sd888",    "brand": "qualcomm", "name": "Snapdragon 888",     "process": "三星 5nm (5LPE)",         "icon": "🐲", "spec": "8核 | 1+3+4", "cpu": "1×2.84 GHz + 3×2.42 GHz + 4×1.80 GHz", "gpu": "Adreno 660", "node": "5LPE", "year": 2020, "score": 4200,  "tier": "flagship", "desc": "集成 X60 5G 基带的里程碑级 SoC，首次将 Cortex-X1 超大核引入手机。但三星 5nm 工艺导致发热饱受诟病，成就了「火龙」之名。" },
  { "id": "d9400",    "brand": "mediatek", "name": "Dimensity 9400",     "process": "台积电 3nm (N3E)",       "icon": "⚡", "spec": "8核 | 1+3+4", "cpu": "1×3.63 GHz + 3×3.30 GHz + 4×2.40 GHz", "gpu": "Immortalis-G925", "node": "N3E", "year": 2024, "score": 8400,  "tier": "flagship", "desc": "联发科首次进入 3nm 时代，Immortalis-G925 GPU 支持硬件光追。AI 性能翻倍，是安卓阵营最接近 A18 Pro 的挑战者。" },
  { "id": "d9300",    "brand": "mediatek", "name": "Dimensity 9300+",    "process": "台积电 4nm (N4P)",       "icon": "⚡", "spec": "8核 | 全大核", "cpu": "1×3.40 GHz + 3×2.85 GHz + 4×2.00 GHz", "gpu": "Immortalis-G720", "node": "N4P", "year": 2024, "score": 8000,  "tier": "flagship", "desc": "全大核架构的首款量产芯片，彻底舍弃小核，多核跑分惊人。Immortalis-G720 GPU 图形性能超越同期骁龙，游戏体验极佳。" },
  { "id": "d8300",    "brand": "mediatek", "name": "Dimensity 8300",     "process": "台积电 4nm (N4)",        "icon": "⚡", "spec": "8核 | 4+4",   "cpu": "4×3.35 GHz + 4×2.20 GHz",              "gpu": "Mali-G615 MC6",  "node": "N4",  "year": 2023, "score": 5200,  "tier": "premium", "desc": "次旗舰级性能亲民价格。4+4 纯大核设计告别小核调度延迟，日常流畅度极高，是性价比机型的最爱。" },
  { "id": "d7200",    "brand": "mediatek", "name": "Dimensity 7200",     "process": "台积电 4nm (N4)",        "icon": "⚡", "spec": "8核 | 2+6",   "cpu": "2×2.80 GHz + 6×2.00 GHz",              "gpu": "Mali-G610 MC4",  "node": "N4",  "year": 2023, "score": 3500,  "tier": "mid", "desc": "中端水桶芯，6 个效率核保障日常续航。台积电 4nm 带来极低功耗，是千元价位段的超级明星。" },
  { "id": "ex2400",   "brand": "samsung",  "name": "Exynos 2400",        "process": "三星 4nm (4LPP+)",        "icon": "🔷", "spec": "10核 | 1+2+3+4","cpu": "1×3.20 GHz + 2×2.90 GHz + 3×2.60 GHz + 4×1.95 GHz", "gpu": "Xclipse 940", "node": "4LPP+", "year": 2024, "score": 6800, "tier": "flagship", "desc": "三星重整旗鼓之作，告别 Exynos 2200 的翻车阴影。Xclipse 940 GPU 基于 AMD RDNA3，与前代相比能效提升显著。" },
  { "id": "ex2200",   "brand": "samsung",  "name": "Exynos 2200",        "process": "三星 4nm (4LPE)",         "icon": "🔷", "spec": "8核 | 1+3+4", "cpu": "1×2.80 GHz + 3×2.52 GHz + 4×1.82 GHz", "gpu": "Xclipse 920", "node": "4LPE", "year": 2022, "score": 4400, "tier": "flagship", "desc": "首款搭载 AMD RDNA2 GPU 的手机芯片，硬件光追噱头十足，但三星代工良率低、功耗高，实际表现远低于预期。" },
  { "id": "ex1480",   "brand": "samsung",  "name": "Exynos 1480",        "process": "三星 4nm (4LPP)",         "icon": "🔷", "spec": "8核 | 4+4",   "cpu": "4×2.75 GHz + 4×2.00 GHz",              "gpu": "Xclipse 530", "node": "4LPP", "year": 2024, "score": 3200, "tier": "mid", "desc": "中端 SoC 的稳定选择，搭载 AMD GPU 架构下放。4LPP 工艺比上代明显改善能效，为三星中端机型注入竞争力。" },
  { "id": "tensorg4", "brand": "google",   "name": "Tensor G4",          "process": "三星 4nm (4LPP+)",        "icon": "🤖", "spec": "8核 | 1+3+4", "cpu": "1×3.10 GHz + 3×2.60 GHz + 4×1.95 GHz", "gpu": "Mali-G715 MC7",  "node": "4LPP+", "year": 2024, "score": 4200, "tier": "flagship", "desc": "Google 定制 AI 芯第四代，TPU 算力大幅提升用于端侧 Gemini 模型。不追求跑分，专注影像处理与 AI 体验优化。" },
  { "id": "tensorg3", "brand": "google",   "name": "Tensor G3",          "process": "三星 4nm (4LPP)",         "icon": "🤖", "spec": "9核 | 1+4+4", "cpu": "1×2.90 GHz + 4×2.37 GHz + 4×1.70 GHz", "gpu": "Mali-G715",       "node": "4LPP", "year": 2023, "score": 3800, "tier": "flagship", "desc": "9 核独特架构，全面为 Pixel 影像管道优化。跑分不亮眼，但照片处理和语音识别体验是安卓阵营的天花板。" },
  { "id": "kirin9010","brand": "huawei",  "name": "Kirin 9010",         "process": "中芯国际 7nm (N+2)",      "icon": "🔴", "spec": "12核 | 2+6+4","cpu": "2×2.30 GHz + 6×2.18 GHz + 4×1.55 GHz", "gpu": "Maleoon 910", "node": "N+2", "year": 2024, "score": 3100, "tier": "flagship", "desc": "在制裁背景下用国产制程打造的自主芯片，12 核设计独树一帜。Maleoon 自研 GPU 首次亮相，展现华为顽强技术储备。" },
  { "id": "kirin9000s","brand": "huawei",  "name": "Kirin 9000S",       "process": "中芯国际 7nm (N+2)",      "icon": "🔴", "spec": "12核 | 2+6+4","cpu": "2×2.62 GHz + 6×2.15 GHz + 4×1.53 GHz", "gpu": "Maleoon 910", "node": "N+2", "year": 2023, "score": 2900, "tier": "flagship", "desc": "麒麟归来之作，国产 7nm 制程突破封锁。12 核超线程架构展现独到设计，尽管工艺落后两代，但实际体验优化到位。" },
  { "id": "t820",     "brand": "unisoc",   "name": "T820",              "process": "台积电 6nm (N6)",         "icon": "🟣", "spec": "8核 | 1+3+4", "cpu": "1×2.70 GHz + 3×2.30 GHz + 4×2.00 GHz", "gpu": "Mali-G57 MC4",  "node": "N6",  "year": 2023, "score": 1800, "tier": "mid", "desc": "紫光展锐冲击中端之作，N6 工艺带来不错能效。主打性价比市场，为入门 5G 手机提供可靠芯平台。" },
  { "id": "t760",     "brand": "unisoc",   "name": "T760",              "process": "台积电 6nm (N6)",         "icon": "🟣", "spec": "8核 | 4+4",   "cpu": "4×2.20 GHz + 4×2.00 GHz",              "gpu": "Mali-G57 MC4",  "node": "N6",  "year": 2023, "score": 1500, "tier": "mid", "desc": "千元机专属，4+4 纯 64 位架构告别 A55 小核。日常使用流畅度足够，是普及型 5G 终端的基石芯片。" }
]

export const brandColors = {
  apple:    '#555555',
  qualcomm: '#E8501E',
  mediatek: '#F7931E',
  samsung:  '#3C6CFC',
  google:   '#4285F4',
  huawei:   '#CF0A2C',
  unisoc:   '#7B2D8E',
  xiaomi:   '#FF6900',
  nvidia:   '#76B900',
  broadcom: '#CC092F',
  microsoft:'#737373',
  amlogic:  '#111111',
}

export const brandNames = {
  apple:    'Apple',
  qualcomm: 'Qualcomm',
  mediatek: 'MediaTek',
  samsung:  'Samsung',
  google:   'Google',
  huawei:   'Huawei',
  unisoc:   'Unisoc',
  xiaomi:   'Xiaomi',
  nvidia:   'NVIDIA',
  broadcom: 'Broadcom',
  microsoft:'Microsoft',
  amlogic:  'Amlogic',
}

export const brandLogos = {
  apple: 'APPLE',
  qualcomm: 'QCOM',
  mediatek: 'MTK',
  samsung: 'SAMSUNG',
  google: 'G',
  huawei: 'HUAWEI',
  unisoc: 'UNISOC',
  xiaomi: 'MI',
  nvidia: 'NVIDIA',
  broadcom: 'BRCM',
  microsoft: 'MS',
  amlogic: 'AMLG',
}

export const brandLogoUrls = {
  apple: 'https://cdn.simpleicons.org/apple/111111',
  qualcomm: 'https://cdn.simpleicons.org/qualcomm/111111',
  mediatek: 'https://cdn.simpleicons.org/mediatek/111111',
  samsung: 'https://cdn.simpleicons.org/samsung/111111',
  google: 'https://cdn.simpleicons.org/google/111111',
  huawei: 'https://cdn.simpleicons.org/huawei/111111',
  unisoc: 'https://cdn.simpleicons.org/unisoc/111111',
  xiaomi: 'https://cdn.simpleicons.org/xiaomi/111111',
  nvidia: 'https://cdn.simpleicons.org/nvidia/111111',
  broadcom: 'https://cdn.simpleicons.org/broadcom/111111',
  microsoft: 'https://cdn.simpleicons.org/microsoft/111111',
}

export const tierLabels = {
  flagship: '旗舰',
  premium:  '高端',
  mid:      '中端',
}
