---
title: "基于 E203 平台的算存协同低时延低功耗语音前馈加速器"
published: 2026-11-13
description: "记录 FC1 的数据搬运、乘加和验证过程，比较两版设计的公开任务结果与仍待核验的指标。"
tags: ["E203", "芯片设计", "数字电路"]
category: "技术"
draft: false
comment: false
---

> 本文节选自团队的芯片设计竞赛报告，保留了两版设计的对照和验证范围。服务器路径、平台截图及非公开工程材料已省略。

**摘要：** 本报告说明本科任务一至三的 FC1 设计、数值合同、E203 集成与验证方法，并将 GELU、FC2 和完整 FFN 作为标明版本的历史扩展成果。性能、面积、精度和能量四项结果只对应同一冻结配置。

当前是证据收敛稿。r9200 与 r9214 的十二个固定公开 cold 任务均已有功能与 RTL SAIF 回执；r9214 另有原总线协议回执。完整时序覆盖、严格形式负控、原生 UART 和 RTC、整机能量及最终新增面积仍按同版原始回执闭合。

## 一、作品任务分析和设计版本

关键词识别 Transformer 模型的研究背景可参考 Keyword Transformer（KWT）[1]。

目标计算为十二层可切换的 FC1。每层输入 X 为 99×64，权重 W 为 64×256，偏置为 256，输出完整的 99×256 个 Y16。E203 负责原 GPIO 接收、共享 SRAM 装载、核控制与结果回读；点积由 RTL 核执行。 E203 平台的体系结构与外设说明参见开源工程文档[2]。

选定硬件版本为 r9214，核心 ABI 为 0x4643313a。源码、固件、参数、测试、约束和工艺库的身份由冻结清单分别锁定；完整 SHA-256 与服务器路径列于第七节的复现索引。

r9214 在原 e203_subsys_mems 上游加入一个 CPU 与 DMA 前置请求仲裁。DMA 与 CPU 的共享访问仍全部经过原 mems 和 32 位 System Bus；当前协议与单次完整 cold 已有官方功能回执。

## 二、系统架构与规定数据通路

![基于 E203 平台的算存协同低时延低功耗语音前馈加速器，图 1](/assets/images/posts/e203-speech-ffn-accelerator/figure-25.webp)

*图 1 选定候选的原系统总线数据路径示意。箭头表示规定的请求响应路径，不表示旁路或新增共享端口。*

主机通过原 GPIO32 接口向真实 CPU 送入配置和 X、W、P。CPU 将 8800 个数据词先写入共享 SRAM；输出为 25344 个 Y16，按相邻两值组成 12672 个 32 位词，最终逐字写回共享 SRAM 并回读核对。任务数据不预装到启动 flash，比较用的金参考不进入 DUT。

前置 DMA 每个 32 位词先取得原总线读响应，再发起原总线写请求并等待真实写响应。输入方向为共享 SRAM 至 AI 数据窗，输出方向为 AI FIFO 至共享 SRAM；CPU 继续负责 GPIO 装载、tile 发布和全部输出回读。

无 DMA 的 r9200 保留 CPU 原 mem_icb 直入原 mems，输入与输出逐字由 CPU 搬运，是独立的原总线基线；其十二任务结果不转填到 DMA 列。

共享 SRAM 保持平台原 32 位接口，AI不直接访问 ITCM 或 DTCM，也不使用 NICE、独立共享写端口或 TB 专用数据注入。总线请求、响应、地址和数据必须能由同版事务观察器追溯，满足竞赛要求。

## 三、计算核心与关键创新

![基于 E203 平台的算存协同低时延低功耗语音前馈加速器，图 2](/assets/images/posts/e203-speech-ffn-accelerator/figure-32.webp)

*图 2 W10 双行 FC1 核数据流。图中 15 个 SRAM 宏为核内存储，不含平台原有共享存储。*

### （一）W10 权重表示与确定性装载

每个权重采用 signed W10，而非 16 位存储表示。16 个连续权重组成 160 位，拆成五个原总线 32 位词；单层 16384 个权重由 32768 B 降为 20480 B，权重表示位数减少 37.5%。该比例仅描述权重数据量，不推导整机面积、能量或吞吐收益。

### （二）共享权重的双行三十二路乘加

核内两组独立的 16 路 X16×W10 MAC 同时处理相邻输入行，共用一次 160 位权重行读取；每个输出仍累加 64 项。99 行中的末行只启用第一组。16 个 tile 覆盖 256 个输出通道，bias32 与 signed33 累加规则保持不变。

### （三）双缓冲和真实存储时序

两个逻辑权重缓冲按 tile 编号和所有权管理；软件只发布已完整写入的块。宏的读写就绪、单端口约束和 backpressure 在实际握手上处理。核内物理存储预期为 10 个 RAMSP128X16、2 个 RAMSP4096X16、1 个 RAMSP1024X16 和 2 个 RAMTP128X16；最终面积仍以同版映射与宏实例清单为准。

### （四）输出流水与可证明的完成条件

MAC 结果经过寄存流水进入最近偶数舍入和 signed16 饱和，两个标量打包进入半周期输出 FIFO。valid/ready、反压、soft-clear 和末对排空均参与完成状态；固件只有在完整结果写回和回读后才认定任务结束。

## 四、数值合同与最终四指标

数值格式为 X16、W10、bias32、acc33 和 Y16；每层输入比例 sx、每通道权重比例 sw 及右移量由冻结参数给出。整数 RNE 对正负数对称处理，恰在半量时取偶数，最后对 Y16 饱和。解码输出为 Y16 × sx × sw × 2^shift。软件转换脚本从原 checkpoint 核对全部 60 个活动字段。 整数化推理的方法背景可参考文献[3]，具体位宽、舍入与饱和规则以本项目冻结参数为准。

| 指标 | 无 DMA r9200 | 前置 DMA r9214 |
| --- | --- | --- |
| 最差层 NRMSE | 0.169556 % | 0.169556 % |
| 完整 cold 吞吐 | 281.515 tasks/s | 321.418 tasks/s |
| 新增面积 | 待同版实测 | 待同版实测 |
| 整机单任务能量 | 待同版实测 | 待同版实测 |

四指标逐列绑定各自的冻结源码、固件、参数、约束和工艺条件。其中无 DMA 原件：实验记录 的 12 个固定公开任务；面积与能量仍待同版审计。前置 DMA 原件：实验记录：12 个固定公开任务、152064 个物理输出字全验证、RTL SAIF PASS；面积与整机能量待同版原始回执。

十二次独立任务的吞吐为 12/Σtᵢ。每个 tᵢ 从首次真实 GPIO 输入呈现起，至最后输出写入共享 SRAM 的实际响应结束；包括加载、CPU、总线等待、计算和写回。

同窗全 SoC 平均功率待原始功耗回执，以 mW 单列；完整整机能量须覆盖 CPU、总线、外设、共享 SRAM、AI 和核内存储。

## 五、验证链与当前证据边界

| 验证内容 | 核对的内容 | 当前绑定 |
| --- | --- | --- |
| 功能与接口 | 十二层完整输出、8800 输入源读、12672 输出写回、复位和反压 | r9214 实验记录 十二独立 cold 总吞吐 321.41769729500226 tasks/s，152064 个物理输出字全验证，RTL SAIF PASS |
| 150 MHz 时序 | 完整 SoC 逻辑 setup 零负违例与约束覆盖审计 | 150 MHz 完整 SoC 逻辑 setup：canonical 证书确认 0 个负端点；覆盖审查待闭合 |
| 严格等价 | RTL 与网表同版；比较点、未匹配点、黑盒及负控审计 | 待 r9214 同版严格等价及负控审计 |
| 原生行为 | 保留实际 timing check 的 UART、RTC 与原厂 SRAM 运行 | 待 r9214 原生 UART 与 RTC 回执 |

r9200 与 r9214 均完成十二个固定公开 cold 任务的真实 CPU/总线功能与 RTL SAIF 核验。无 DMA 与前置 DMA 的汇总吞吐分别为 281.51544361242134 和 321.41769729500226 tasks/s；双方最差 NRMSE 均为 0.16955594553253248%。前置 DMA 版累计核验 152064 个物理输出字。该组证据对应公开任务与 +notimingcheck 功能窗口。

150 MHz 完整 SoC 逻辑 setup 的同版 canonical 证书记录 0 个负端点、最差 +0.00178337 ns。证书与原始报告一并保留，覆盖审查列于工程证据索引。形式等价、原生 UART/RTC、面积和全 SoC 能量各按其同版原始回执归档。

## 六、拓展设计：GELU FC2 与完整 FFN

在 FC1 输出之后接入 GELU 和 FC2，可形成 FC1→GELU→FC2 的完整前馈网络。该拓展延续定点比例、舍入和饱和的逐级管理；GELU 采用分段近似与重新量化，使 FC1 的 Y16 数据能够进入下一层乘加。 Transformer 前馈网络的一般结构见文献[4]，GELU 激活函数定义见文献[5]。

![基于 E203 平台的算存协同低时延低功耗语音前馈加速器，图 3](/assets/images/posts/e203-speech-ffn-accelerator/figure-57.webp)

*图 3 FC1、GELU 与 FC2 的数据依赖关系。拓展源码与本报告两版 FC1 性能表分开归档。*

融合数据流将 FC1 中间结果直接交给 GELU 与 FC2，以握手和反压维持顺序；非融合数据流将中间结果写入共享 SRAM，再由下一阶段按原总线读取。两种方式在数据归属、复位清空和边界条件上采用相同的数值合同，便于逐层核对。

## 七、结论

两版均完成原 32 位 System Bus 上的 E203 与 FC1 端到端运行。双行 32 路乘加、权重双缓冲与确定性量化构成主要设计创新；公开十二任务的精度和吞吐由服务器原始回执绑定。

## 参考文献

[1] BERG A, O’CONNOR M, TAIRUM CRUZ M. Keyword Transformer: A Self-Attention Model for Keyword Spotting[C]//Proceedings of Interspeech 2021. 2021: 4249-4253. DOI: 10.21437/Interspeech.2021-1286.

[2] NUCLEI SYSTEM TECHNOLOGY. Hummingbirdv2 E203 Core and SoC[EB/OL]. [2026-11-13]. https://github.com/riscv-mcu/e203_hbirdv2.

[3] JACOB B, KLIGYS S, CHEN B, et al. Quantization and Training of Neural Networks for Efficient Integer-Arithmetic-Only Inference[C]//Proceedings of the IEEE Conference on Computer Vision and Pattern Recognition. 2018: 2704-2713. DOI: 10.1109/CVPR.2018.00286.

[4] VASWANI A, SHAZEER N, PARMAR N, et al. Attention Is All You Need[EB/OL]. (2017-06-12)[2026-11-13]. https://arxiv.org/abs/1706.03762.

[5] HENDRYCKS D, GIMPEL K. Gaussian Error Linear Units (GELUs)[EB/OL]. (2016-06-27)[2026-11-13]. https://arxiv.org/abs/1606.08415.
