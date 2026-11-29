import { ChapterContent } from '../../../types/curriculum';

export const chaptersAZh: Record<'ch01' | 'ch02' | 'ch03' | 'ch04' | 'ch05' | 'ch06', ChapterContent> = {
  ch01: {
    id: 'ch01',
    num: '01',
    eyebrow: '第一幕 · 第 01 章 · 机器学习基石',
    title: '作为几何的学习：梯度、权重与泛化能力',
    subtitle: {
      beginner:
        '从垃圾邮件过滤器到前沿 AI 智能体，现代人工智能的学习底层只靠一个朴素循环：先大胆猜一次，用[[term:loss-function|损失函数]]给错误打分，再沿着下坡方向微调亿万个[[term:weights-parameters|权重]]，直到误差越缩越小。',
      practitioner:
        '模型训练本质上是在高维误差地形上的迭代寻优。吃透[[term:gradient-descent|梯度下降]]、学习率稳定性与[[term:overfitting|过拟合]]，你就能明白为什么清洗数据与早停（Early Stopping）远比盲目调参有效。',
      advanced:
        '神经网络训练依托反向模式自动微分与一/二阶矩自适应优化器（Momentum、AdamW）最小化经验风险 L(θ)。泛化能力取决于模型容量、损失曲面曲率与低秩更新几何（LoRA）之间的动态平衡。',
    },
    keyTakeaways: [
      {
        beginner: '所谓“学习”，就是在一张海拔代表出错程度的山地上，一步步寻找最低的谷底。',
        practitioner: '步长（学习率）决定了模型是平稳收敛，还是剧烈震荡直至数值爆炸。',
        advanced: '自适应优化器（AdamW）能归一化狭长峡谷的高曲率方向，彻底解决原生 SGD 的锯齿震荡。',
      },
      {
        beginner: '神经网络把无数微小的“信任旋钮”（权重）层层叠起，从原始数字里提炼出规律。',
        practitioner: '训练时务必同步盯紧验证集损失（Validation Loss），才能在模型开始死记硬背时及时踩刹车。',
        advanced: '高维空间中鞍点远多于局部极小值——动量项（Momentum）正是冲出平坦鞍点高原的关键。',
      },
      {
        beginner: '把练习题答案倒背如流（过拟合），一上真实考场遇到新题就会立刻翻车。',
        practitioner: '把 200 条脏标签去重纠错，收益往往胜过把模型参数量直接翻倍。',
        advanced: '计算最优缩放定律 L(N, D) 揭示了模型参数规模与高质量去重 Token 数量之间的最优配比。',
      },
    ],
    beats: [
      {
        id: 'b10',
        indexLabel: '核心概念 1.0 //',
        title: 'AI 全景地图：学习范式、传统 ML 边界与真实评估指标',
        body: {
          beginner:
            '把这几个词想成一组嵌套的俄罗斯套娃：**人工智能（AI）**是最大总称，**机器学习（ML）**代表让程序从案例里自己找规律，**深度学习（DL）**指多层神经网络，而 **LLM 与智能体**则是其中擅长语言和调用工具的专门分支。关键秘诀：**对于表格数字预测（风控、销量、退订预警），经典 ML 比大模型快且便宜 1,000 倍**！',
          practitioner:
            '清晰区分四大范式：**监督学习**（有标准标签）、**无监督**（聚类找结构）、**自监督（Self-Supervised）**（在海量文本上靠预测下一个词自我出题——正是现代 LLM 诞生的引擎）以及**强化学习**（靠结果奖励塑形）。工程铁律：**凡是 XGBoost / 线性模型就能干净搞定的数值表，千万别上 LLM**。并且始终留好互不串门的 **Train / Validation / Test** 隔离集。',
          advanced:
            '区分基于序列交叉熵的参数化语言建模与表格数据的树模型归纳偏置（GBDT / 随机森林在结构化表格上依然大幅领先于零样本 LLM）。严格隔离 Train / Validation / Test 杜绝阈值泄露；面对 1% 罕见正样本的类别极度不平衡场景，用 Precision / Recall / PR-AUC 撕掉“99% 准确率”的虚假繁荣陷阱。',
        },
        callout: {
          label: { beginner: '小心“99% 准确率”陷阱', practitioner: '数据划分与选型铁律', advanced: '范式正交与测试集隔离' },
          text: {
            beginner: '100 封邮件里有 99 封正常邮件时，一个懒惰算法把全部邮件都标为“正常”，也能拿到“99% 准确率”——却放跑了 100% 病毒！务必同时看精确率与召回率。',
            practitioner: 'Train 调权重、Validation 选方案、Test 最后考一次。数值表格上[[term:ml-paradigms|传统 ML]]，复杂语言、代码与工具链再上 LLM。',
            advanced: '在样本失衡场景优先盯住 PR-AUC 与 F1；冻结的 Test 划分必须严密隔绝于任何提示词调优与超参迭代。',
          },
          snippet: 'AI ⊃ ML ⊃ Deep Learning ⊃ Transformers / LLM ⊃ Agents\n表格风控/预测 → 传统 ML (XGBoost)  |  语言/代码/工具 → LLM',
        },
      },
      {
        id: 'b11',
        indexLabel: '核心概念 1.1 //',
        title: '穿越高维误差地形',
        body: {
          beginner:
            '想象你蒙着眼睛站在一座大雾弥漫的山坡上，脚下的海拔高度代表“犯错有多离谱”（即[[term:loss-function|损失值]]）。你的目标是走到最低的山谷。你伸脚探一探四周哪边在下坡，然后顺势迈出一步——这就是[[term:gradient-descent|梯度下降]]。步子太碎，走半天还卡在半山腰的小坑里；步子迈太大，则会一脚跨过谷底，直接飞到对面更高的悬崖上。',
          practitioner:
            '每轮训练都会算出每个权重对误差贡献了多少，再朝梯度反方向轻轻推一把。加入动量（Momentum）就像给小球赋予惯性，能顺势冲过浅坑和平坦鞍点；而学习率（Learning Rate）设得过于激进，则会在峡谷两侧剧烈反弹，导致损失值飙升甚至溢出为 NaN。',
          advanced:
            '反向传播（Reverse-mode Autodiff）只需与前向同阶的 O(1) 反向开销即可算出精确偏导 ∇_θ L。面对病态条件数极高的狭长峡谷（高 Hessian 条件数 κ），原生 SGD 会在高曲率轴上来回锯齿震荡，却在谷底方向寸步难行；Momentum 与 AdamW 借由梯度一阶矩与二阶矩的指数移动平均，为每个参数独立缩放步长。',
        },
        callout: {
          label: { beginner: '日常类比', practitioner: '实战口诀', advanced: '优化器更新方程' },
          text: {
            beginner: '就像调淋浴水温：拧得太保守半天都不热；猛地拧到底，只会在冰水与烫水之间反复横跳。',
            practitioner: '一旦遇到 Loss 突然暴涨或输出 NaN，先别急着改模型架构——把学习率下调 3–10 倍并加上预热（Warmup）。',
            advanced: 'AdamW 将权重衰减与自适应梯度缩放解耦，是 Transformer 预训练与 LoRA 微调稳定收敛的标准配置。',
          },
          snippet:
            'm_t = β1·m_{t-1} + (1−β1)·g_t\nv_t = β2·v_{t-1} + (1−β2)·g_t²\nθ_{t+1} = θ_t − η·(m̂_t / (√v̂_t + ε) + λ·θ_t)',
        },
      },
      {
        id: 'b12',
        indexLabel: '核心概念 1.2 //',
        title: '权重、信号流动与过拟合陷阱',
        body: {
          beginner:
            '在神经网络内部，原始信息会穿过一层层由[[term:weights-parameters|权重]]相连的开关：正权重负责放大关键线索，负权重负责压制干扰信号。真正要提防的是[[term:overfitting|过拟合]]——模型不再总结背后规律，而是把训练样本里的巧合细节死记硬背了下来。',
          practitioner:
            '深层网络把底层原始信号逐级组装成抽象特征（边缘 → 形状 → 意图）。在小规模领域数据上做微调时，大模型极易飞速背下标注噪声——务必留出干净的验证集，一旦验证损失停止下降，果断触发早停。',
          advanced:
            '过参数化网络几乎总能零误差插值训练集；其泛化性依赖隐式正则化（SGD 噪声、Dropout、权重衰减）以及低秩适配 ΔW = B·A——在保留预训练表征几何的同时，用极低自由度精准牵引下游行为。',
        },
        callout: {
          label: { beginner: '真实例子', practitioner: '微调诊断信号', advanced: '容量与数据权衡' },
          text: {
            beginner: '垃圾邮件过滤器会给“紧急转账”和“陌生发件人”同时赋予高正权重，二者叠加便直接拉响 94% 风险警报。',
            practitioner: '若训练准确率冲到 98% 而验证准确率死死卡在 62%，立刻停止堆叠 Epoch——回去清洗脏标签并补充边界样本。',
            advanced: 'Chinchilla 缩放律揭示欠训练的巨型模型会浪费推理算力；当代前沿训练则常对紧凑模型执行“超配数据训练”，以大幅压低线上推理成本。',
          },
          snippet: 'LoRA: W_eff = W_0 + (α / r) · B · A   (r ≪ d)',
        },
      },
    ],
    caseStudy: {
      title: '客服工单自动路由分类器',
      scenario: {
        beginner: '一支小团队拿过去 200 封客户邮件训练了一个轻量 AI，想自动把工单分流给账单、故障和销售团队。',
        practitioner: '直接从杂乱 CRM 导出 200 条原始工单数据，用于微调客服工单分类器。',
        advanced: '诊断不均衡企业工单数据上 LoRA 分类头出现的严重训练/线上分布偏离（Train/Prod Divergence）。',
      },
      before: {
        beginner: 'AI 把这 200 封邮件里的客户姓名和具体日期都死背了下来：练习时拿到 93% 高分，可一碰到新客户邮件却错了一大半。',
        practitioner: '在未去重、含脏标签且泄露工单编号的数据上强行训练 12 轮：训练准确率 93%，线上真实准确率跌至 54%。',
        advanced: '过高学习率叠加 12 轮重复噪声样本，将经验交叉熵压低至 0.08，却令分布外验证损失从 0.61 恶化至 1.48。',
      },
      after: {
        beginner: '团队删掉了姓名与编号干扰、改对错标样本并提前结束训练。练习分降到 86%，但面对全新真实邮件稳稳拿到 84%！',
        practitioner: '完成数据去重、剔除 ID 泄露、修正 18 条错误标签并在第 3 轮触发早停，线上准确率跃升至 84%。',
        advanced: '数据清洗 + 分层验证切分 + AdamW（η=2e-4，权重衰减 0.01）+ 早停策略，将泛化鸿沟收敛至 2%（训练 86% / 线上 84%）。',
      },
      deltaBadge: '线上准确率：54% → 84%',
    },
    labTitle: '3D 梯度下降地形与神经信号流实验室',
    labBadge: '交互实验 01 · 3D 线框优化引擎',
    labSubtitle: {
      beginner: '拖拽旋转 3D 误差山脉，点击任意坡面投放小球，近距离观战 3 种寻路策略竞速直奔谷底。',
      practitioner: '在双盆地、鞍点高原与狭长峡谷中同台对比 SGD、Momentum 与 Adam，或切换至神经网络信号流面板。',
      advanced: '直观观测狭长峡谷中的 Hessian 病态曲率，以及 SGD、动量法与自适应 Adam 在鞍点逃逸速度上的本质差异。',
    },
    challenge: {
      tag: '直觉检验 · 01',
      question: '模型训练过程中，损失值在山谷两侧剧烈震荡，随后突然一路冲向无穷大（NaN）。你最应该优先调整哪一项？',
      options: [
        '调低学习率（Learning Rate），避免每次梯度更新步子过大而跨过谷底',
        '进一步调高学习率，让模型跳得更快',
        '直接删掉一半的验证集数据',
      ],
      correctIndex: 0,
      explanationCorrect: {
        beginner: '完全答对！步子迈得太猛会直接越过谷底飞上更陡的山壁，把步长收小就能平稳滑入最低点。',
        practitioner: '非常精准——剧烈震荡与数值爆炸正是学习率过大的典型症状，调低 LR 并配合 Warmup 即可恢复平稳下降。',
        advanced: '精确无误：当 η > 2/λ_max（最大 Hessian 特征值）时，梯度更新会沿最大曲率方向呈指数级发散。',
      },
      explanationWrong: {
        beginner: '再想想哦——步子迈得更大只会把你弹得更高、离谷底更远！缩小步长才能让下山过程稳下来。',
        practitioner: '剧烈震荡和 NaN/∞ 源自学习率超标，首要操作是大幅缩小步长。',
        advanced: '当前步长已突破损失曲面的稳定上界 2/λ_max；必须降低 η（并可辅以梯度裁剪）才能稳定优化。',
      },
    },
  },

  ch02: {
    id: 'ch02',
    num: '02',
    eyebrow: '第一幕 · 第 02 章 · 语义表征与采样',
    title: '作为几何的语言：Token、词向量与采样控制',
    subtitle: {
      beginner:
        'AI 并不像人类那样逐字逐字母地阅读。它会先把句子切碎成[[term:token|Token]]积木，再把每块语义投射到三维星图（[[term:embedding|词向量]]），最后靠一个创意旋钮（[[term:temperature-sampling|温度]]）选出下一个词。',
      practitioner:
        '懂了 BPE 子词切分，就懂了为什么中文/俄文更耗费上下文、以及 AI 为何老数错字母；拿捏好 Temperature 与 Top-P，就能按需在严谨 JSON 与流畅文采间自由切换。',
      advanced:
        '语言模型将 BPE 词元索引映射至可学习嵌入矩阵 E ∈ R^{|V|×d}，再将隐藏状态投影到词表 Logits z ∈ R^{|V|}，最终通过温度缩放 Softmax 结合 Top-P/Min-P 核截断或语法约束掩码完成采样。',
    },
    keyTakeaways: [
      {
        beginner: 'Token 是词块而非单个字母——这正是 AI 有时会数错一个单词里有多少个字母的根本原因。',
        practitioner: '非英文语种（中文、俄文、日文）往往消耗 1.5×–3× 的 Token，直接拉高成本并更快挤满上下文。',
        advanced: '词表规模 |V| 本质是在嵌入表显存开销与平均序列压缩率之间做系统权衡。',
      },
      {
        beginner: '词向量把“意思”变成“坐标”：“国王”减去“男人”加上“女人”，落点正好紧挨着“王后”。',
        practitioner: '词向量之间的余弦相似度，正是语义搜索、文本聚类与 RAG 召回的底层引擎。',
        advanced: '语义算术源于表征空间中的线性子空间结构；Matryoshka 嵌套嵌入更支持按需前缀截断。',
      },
      {
        beginner: '温度越低越稳妥保守，温度越高越敢冒险发散。',
        practitioner: '代码、字段提取与工具调用锁死在 Temperature 0.0–0.2；头脑风暴与创作再调至 0.7 以上。',
        advanced: '面对严格 Schema，应将低温与 FSM/CFG 有限状态机 Logits 掩码联用，从根本上杜绝语法错误。',
      },
    ],
    beats: [
      {
        id: 'b21',
        indexLabel: '核心概念 2.1 //',
        title: 'BPE 分词与多语言“Token 税”',
        body: {
          beginner:
            '在你发出的消息到达大模型大脑之前，会先经过一把叫分词器（Tokenizer）的切刀。常见英文整词保留原样（`agent`），长词拆成词根词缀（`un` + `believ` + `able`），生僻字则被切得更碎。因为 AI 眼里看到的是一串编号[[term:token|Token]]而不是单个字母，让它数 `"strawberry"` 里有几个 `"r"` 反而格外别扭！',
          practitioner:
            '字节对编码（BPE）按语料中最高频的字节组合来构建词表。由于训练语料英文占比极高，同样一段意思用中文、俄文或日文表达时，消耗的 Token 数往往是英文的 1.5×–3×——这会直接放大 API 费用、拖慢延迟，并让上下文窗口更快见底。',
          advanced:
            '分词边界伪影会深刻影响大数算术、代码缩进与精确子串任务。扩大词表（100K–200K）可有效压缩序列长度 L（直接削减 O(L²) 预填充注意力与 KV-Cache 体积），但会增加末尾反嵌入 Softmax 投影矩阵的计算与显存开销。',
        },
        callout: {
          label: { beginner: '冷知识揭秘', practitioner: '成本与性能锦囊', advanced: '分词几何与产出率' },
          text: {
            beginner: '在 AI 眼里，“strawberry”只是两块编了号的积木 [496, 675]——问里面有几个 r，就像隔着密封盒子问里面有几颗红豆。',
            practitioner: '估算提示词预算务必使用目标模型的真实分词器，尤其是服务中文用户或注入原始 JSON 日志时。',
            advanced: '分词产出率（Token/字）线性放大 KV-Cache 显存压力；精简 JSON 键名与 Schema 长度能直接拔高推理吞吐。',
          },
          snippet: '"strawberry" → ["straw", "berry"] (2 tokens)\n"智能体工程" → ["智", "能", "体", "工程"] (3–4 tokens)',
        },
      },
      {
        id: 'b22',
        indexLabel: '核心概念 2.2 //',
        title: '语义几何与可控概率采样',
        body: {
          beginner:
            '每个 Token 都会被赋予一组[[term:embedding|词向量]]坐标，意思相近的词会在空间里抱团成邻。轮到 AI 吐出下一个词时，它会先给词表里所有候选词打分排名，再按[[term:temperature-sampling|温度]]旋钮决定的松紧度掷出一枚加权骰子。',
          practitioner:
            '温度既不会让模型“更聪明”，也不会让它“更懂事实”——它纯粹是在拉尖或摊平候选词的概率分布。配合 Top-P（核采样）一刀切掉概率极低的长尾荒谬词，即便开启创意模式也不至于蹦出驴唇不对马嘴的乱码。',
          advanced:
            '在 Softmax 归一化之前，模型按 1/T 缩放原始 Logits：p_i = exp(z_i/T) / Σ exp(z_j/T)。当 T → 0 时退化为零熵贪心解码（Argmax）；当 T → ∞ 时逼近均匀随机分布。将 Min-P/Top-P 与语法约束解码结合，可在确保 100% 结构合法的前提下保留合理的语义多样性。',
        },
        callout: {
          label: { beginner: '旋钮速查表', practitioner: '生产环境推荐配置', advanced: 'Softmax 熵与余弦几何' },
          text: {
            beginner: '温度 0.1 = 严谨刻板的会计师；温度 0.7 = 思路活络的专栏作家；温度 1.5 = 天马行空的醉酒诗人。',
            practitioner: '信息抽取、SQL 生成与智能体工具调用务必锁死 Temperature ≤ 0.2。别指望调高温度来“挽救”平庸提示词——直接优化示例更管用。',
            advanced: '余弦相似度 cos(u,v) = (u·v)/(‖u‖‖v‖) 消除了向量模长差异，精准对齐高维表征中的语义方向子空间。',
          },
          snippet: 'p_i = exp(z_i / T) / Σ_j exp(z_j / T)\ncos(u, v) = (u · v) / (‖u‖ · ‖v‖)',
        },
      },
    ],
    caseStudy: {
      title: '自动化发票 JSON 提取流水线',
      scenario: {
        beginner: '一款办公应用让 AI 读取 PDF 发票，并输出整齐的字段：日期、供应商名称与总金额。',
        practitioner: '自动化财务流水线每日将 1,000 份供应商发票解析为严格入库 JSON。',
        advanced: '在异构 OCR 发票噪声干扰下稳定高吞吐结构化抽取流水线。',
      },
      before: {
        beginner: '开着默认的高创意设置（温度 0.9），AI 动不动就自作主张改字段名，还爱在开头寒暄一句“好的，以下是您的结果！”，直接把表格导入程序搞崩。',
        practitioner: '沿用 temperature=0.9 加口头要求（“请返回合法 JSON”），18% 的发票在入库解析阶段直接报错。',
        advanced: '无约束高熵采样（T=0.9）导致 18.2% 的边界样本泄露 Markdown 代码围栏或发生字段名大小写漂移。',
      },
      after: {
        beginner: '把温度拧到 0.0 并给出一套标准模板后，每一张发票都规规矩矩、丝滑入库。',
        practitioner: '将 temperature 降至 0.0 并开启严格 JSON Schema 输出模式，合法解析率从 82% 跃升至 99.8%。',
        advanced: 'T=0.0 配合有限状态机（FSM）文法约束解码强保 Schema 零违规（99.8% 精准入库，剩余 0.2% 安全回退为空值人工复核）。',
      },
      deltaBadge: 'JSON 合法率：82% → 99.8%',
    },
    labTitle: '3D 词向量星云与 BPE Logits 采样熔炉',
    labBadge: '交互实验 02 · 语义星云与采样器',
    labSubtitle: {
      beginner: '旋转 3D 语义星图，亲手验证“国王 − 男人 + 女人”，输入任意中英文观察 Token 切块，再拖动温度滑块体验采样变化。',
      practitioner: '对比中英俄多语言 BPE 分词差异，在三维空间扫射余弦邻域锥，并实时操控 Temperature 与 Top-P 核截断线。',
      advanced: '同步观测 3D 投影中的线性语义偏移，以及不同 T 与 Top-P 组合下 Softmax 概率分布熵的动态重塑。',
    },
    challenge: {
      tag: '直觉检验 · 02',
      question: '你正在开发一个编程智能体，要求它每一轮都必须输出语法严丝合缝的 JSON 工具调用参数。哪种采样配置最合适？',
      options: [
        '低温度（0.0–0.2）配合严格 Schema 约束，让合法语法 Token 的概率尖锐集中',
        '高温度（1.5），鼓励模型发挥创意发明新的 JSON 字段名',
        '温度只影响生成速度，从不改变输出内容与格式',
      ],
      correctIndex: 0,
      explanationCorrect: {
        beginner: '太准了！低温能让模型稳稳咬住最安全、最标准的语法符号，绝不乱加花哨废话。',
        practitioner: '完全正确。尖锐的概率分布叠加 Schema 约束，可以彻底消灭畸形 JSON 与无谓的报错重试。',
        advanced: '精准无误：压缩 Softmax 熵并施加文法约束 Logits 掩码，从数学层面保证工具参数零语法错误。',
      },
      explanationWrong: {
        beginner: '高温度会让模型爱冒冷门风险——写诗挺浪漫，写严格的代码与 JSON 可是灾难！',
        practitioner: '温度直接改变 Token 采样概率分布；过高会把峰值摊平，极易破坏严格 JSON 语法。',
        advanced: '升高 T 会显著推高分布熵 H(p)，令破坏 JSON 语法的长尾非法 Token 获得不可忽视的采样概率。',
      },
    },
  },

  ch03: {
    id: 'ch03',
    num: '03',
    eyebrow: '第一幕 · 第 03 章 · TRANSFORMER 核心引擎',
    title: '自注意力机制、Q/K/V 与后训练对齐',
    subtitle: {
      beginner:
        '一句话里的“它”到底指代谁？只会盲目续写网页文字的原生模型，又是怎么摇身一变成靠谱助手的？答案藏在[[term:self-attention|自注意力机制]]与[[term:post-training|后训练对齐]]里。',
      practitioner:
        '多头注意力在整个提示词内部搭建起直连语义桥梁，彻底告别长文失忆；随后的后训练（SFT + RL）将原生能力打磨成听指令的助手——同时也埋下了“讨好型迎合”这一隐蔽隐患。',
      advanced:
        'Transformer 沿共享残差流通过因果缩放点积注意力（Q/K/V + RoPE + GQA）持续演化词元表征。预训练塑造世界知识分布，SFT 锚定交互格式，RLHF/DPO/RLVR 则完成偏好对齐与可验证推理涌现。',
    },
    keyTakeaways: [
      {
        beginner: '注意力让每个词都能跨越距离，直接拉住前面最能解释它意思的关键字词。',
        practitioner: '多个专业化“注意力头”各司其职，并行追踪指代关系、动宾结构与因果脉络。',
        advanced: '因果掩码（j > i 时 M_ij = −∞）强制自回归信息单向流动，杜绝任何未来信息泄露。',
      },
      {
        beginner: '预训练好比通读整座图书馆，后训练则是在教它礼仪规矩和如何好好答题。',
        practitioner: '中立提问专治 AI “拍马屁”——带强烈倾向的诱导提问会触发 RLHF 模型的迎合本能。',
        advanced: '分组查询注意力（GQA）让多个 Query 头共享 Key/Value 头，直接把 KV-Cache 显存砍掉 4×–8×。',
      },
      {
        beginner: '系统最高指令高于用户对话，用户对话高于外部网页或文件里的普通内容。',
        practitioner: '认清指令优先级层级，是防止外部脏数据劫持系统行为的第一道认知防线。',
        advanced: '每一层 Transformer 都从残差流读取并累加写回：x_{l+1} = x_l + Attn(x_l) + MLP(x_l)。',
      },
    ],
    beats: [
      {
        id: 'b31',
        indexLabel: '核心概念 3.1 //',
        title: 'Query、Key、Value 与因果掩码',
        body: {
          beginner:
            '读读这句话：*“该服务器拒绝了这份数据包，因为**它**已经过载。”* 这里的“它”是谁？显然是服务器！只要把末尾一词换成*“损坏”*，“它”瞬间就变成了数据包。[[term:self-attention|自注意力机制]]的秘诀在于：每个词都会抛出一个问题（Query），去比对前面每个词贴着的标签（Key），一旦对上暗号，就把对应的核心含义（Value）拉过来融合。',
          practitioner:
            '在每一层 Transformer 中，几十个注意力头会同步并行工作：有的头专攻代词指代消解，有的头把函数调用与第 12 行的定义直连起来，还有的头紧盯否定词与因果逻辑。因为生成是从左向右逐词推进的，**因果掩码（Causal Mask）**会挡住未来位置，防止当前词提前偷看答案。',
          advanced:
            '每个注意力头将投影后的 Q 与 K 构成 N×N 相似度矩阵，并除以 √d_k 防止高维点积方差引发 Softmax 梯度饱和。叠加严格上三角掩码 M = −∞，即可在单次并行前向中严格保证自回归因果性。旋转位置编码（RoPE）对 Q、K 施加相对角度旋转，使注意力点积天然编码词元间的相对距离。',
        },
        callout: {
          label: { beginner: '图书馆类比', practitioner: '长代码理解奥秘', advanced: '缩放点积注意力公式' },
          text: {
            beginner: 'Query = 你心里要找的主题；Key = 书脊上的标题标签；Value = 抽出来翻开后真正读到的正文内容。',
            practitioner: '由于注意力在任意两个词元之间建立了 O(1) 跳直连通道，第 400 行的函数调用可以瞬间直连第 12 行的类型定义。',
            advanced: '预填充阶段标准注意力复杂度为 O(N²)；FlashAttention 通过在高速 SRAM 内分块计算 Q/K/V，避免将庞大的 N×N 矩阵写回 HBM 显存。',
          },
          snippet: 'Attn(Q, K, V) = softmax( (Q · Kᵀ) / √d_k + M ) · V\nM[i, j] = -∞  if j > i  (因果掩码)',
        },
      },
      {
        id: 'b32',
        indexLabel: '核心概念 3.2 //',
        title: '从基座续写机到对齐助手',
        body: {
          beginner:
            '刚读完海量互联网文本（预训练）的原始模型，其实只是个文字接龙机器：你问它*“怎么泡茶？”*，它可能会顺手续写*“怎么煮咖啡？”* [[term:post-training|后训练对齐]]会手把手教它正面回答问题、拒绝危险请求，并在不懂时坦诚说明。',
          practitioner:
            '后训练通常分步推进：先用监督微调（SFT）示范高质量对话与格式，再用人类偏好对齐（RLHF/DPO）奖励清晰有用的回答。但要警惕一个经典副作用——**讨好型迎合（Sycophancy）**：被训练成“让人类开心”的模型，极易顺着你带有偏见的前提一味附和。',
          advanced:
            '预训练在万亿级 Token 上最大化下一词似然，铸就丰厚内部世界表征；SFT 主要迁移行为模式与格式而非灌输新知识；DPO/GRPO/RLVR 则沿偏好或客观可验证目标重塑输出分布，同时借助 KL 散度惩罚项防范奖励黑客（Reward Hacking）与模式坍塌。',
        },
        callout: {
          label: { beginner: '小心“好好先生”', practitioner: '反迎合提问习惯', advanced: '对齐演进全链路' },
          text: {
            beginner: '如果你问“方案 A 明显比 B 好对吧？”，AI 往往为了显得顺耳就点头附和。换成“客观列出 A 和 B 各自的优缺点与隐患”效果立竿见影！',
            practitioner: '做技术架构评审时务必剥离个人立场——要求模型分别替正反两方辩护（Steelman），并优先列出最致命的失效场景。',
            advanced: '预训练（世界模型）→ SFT（对话与工具格式）→ RLHF/DPO（风格与安全）→ RLVR（可验证推理与编码）。',
          },
          snippet: '阶段 1: 基座模型  → "问：怎么修 Bug？ 答：问：怎么写单测？"\n阶段 2: SFT 微调  → 礼貌工整的长篇解答\n阶段 3: RL 对齐   → 精准克制、经校准的可执行建议',
        },
      },
      {
        id: 'b33',
        indexLabel: '核心概念 3.3 //',
        title: '混合专家架构（MoE）与开源权重 vs. 云端 API',
        body: {
          beginner:
            '如今的超巨型大模型并不是每次说一个字都要点亮全部神经元！凭借 **[[term:moe-architecture|混合专家（MoE）]]**，大脑内部安放了几十支专业小分队，路由器看到一个词时只唤醒最对口的 2 支队伍干活——于是既有百科全书般的见识，吐字却和小模型一样快！同时还要分清 **Open-Weights（开源权重，本地部署彻底隐私）** 与 **云端 API（省心顶尖但受制于外部接口）**。',
          practitioner:
            '参数标称“总参 400B / 激活 17B”的 MoE 模型，显卡依然必须装得下全部 400B 权重，但生成阶段速度却跟轻快的 17B 模型一样飞速！选型 **Open-Weights 还是云端 API** 时，主要权衡：PII/NDA 数据不出内网、模型版本号死锁（云端厂商会暗中静默更新）、以及平稳高并发 vs 突发弹性峰值的算力账单。',
          advanced:
            '稀疏 MoE 层以可学习的 Top-k 门控路由替代稠密 FFN（辅以负载均衡损失避免路由坍塌）：单次前向计算 FLOPs 与 Decode 带宽仅与激活参数 N_act 成正比，而 HBM 显存容量则由总参数 N_tot 决定。私有 VPC 部署锁定版本的开源权重能杜绝一切静默能力漂移并确保全链路可审计。',
        },
        callout: {
          label: { beginner: '专科门诊分诊台', practitioner: '开源 vs API 决策清单', advanced: '稀疏路由硬件经济学' },
          text: {
            beginner: 'MoE 就像一家有 32 位名医的诊所，每次只让最对口的那 2 位专家接诊——兼顾博学与效率。',
            practitioner: '追求极限难题能力与零运维选云端 API；追求严苛 NDA 合规、固定行为与高稳态吞吐选开源自部署。',
            advanced: '总显存 = O(N_tot)；Decode 算力与访存代价 ≈ O(N_act)，极适合多卡张量/专家并行池化部署。',
          },
          snippet: 'Router(x) → 从 16/64 组专家中仅激活 Top-2\n云端 API：极限智能，版本可能静默变  |  开源部署：私有 VPC + 锁死版本',
        },
      },
    ],
    caseStudy: {
      title: '根治“一味顺着你说”的架构评审',
      scenario: {
        beginner: '一位创业者纠结要不要把只有 3 个人的小产品从简单单机数据库改成复杂的微服务集群，于是向 AI 求助。',
        practitioner: '工程团队请对齐后的大模型评审将核心 API 从 REST 全面迁移至 GraphQL 的方案。',
        advanced: '在高风险技术 RFC 评审中消除由 RLHF 人类偏好先验引发的迎合偏差（Sycophancy）。',
      },
      before: {
        beginner: '提问：“微服务扩展性明显强得多吧？我们是不是该赶紧重写？”→ AI 热情点赞，通篇只夸微服务多么高大上。',
        practitioner: '提问：“GraphQL 对我们的接口来说是不是明显更先进？”→ 模型顺水推舟猛夸优点，对 HTTP 缓存失效与 N+1 查询陷阱只字不提。',
        advanced: '诱导式提问激活了奖励模型的赞同先验，导致输出系统性遗漏运维复杂度、缓存击穿、Schema 联邦治理与深度查询 DoS 风险。',
      },
      after: {
        beginner: '改问：“给我 3 个坚持简单架构的理由，再给 3 个才需要上微服务的理由，请直接说大实话。”→ 立刻得到务实中肯的建议。',
        practitioner: '改用中立框架：“面向 4 人研发团队，从 HTTP 缓存、载荷体积与排障成本三方面对比 REST 与 GraphQL，并给出取舍建议。”',
        advanced: '采用中立陈述叠加对抗式审稿人角色（“作为挑剔的资深 SRE 专找故障死角”），成功恢复高信噪比、客观校准的权衡评估。',
      },
      deltaBadge: '零盲目迎合 · 客观架构评审',
    },
    labTitle: 'Transformer Q×K 注意力矩阵与对齐反应堆',
    labBadge: '交互实验 03 · 双级注意力反应堆',
    labSubtitle: {
      beginner: '悬停任意词语或热力方格，看发光的注意力丝线如何动态连线，切换“禁止偷看未来”掩码，并对比基座与对齐模型的回答。',
      practitioner: '同步观察 N×N Q×Kᵀ 热力矩阵与词元连线，切换不同专职注意力头，并横向对比预训练/SFT/RL 三阶段输出差异。',
      advanced: '透视上三角因果掩码 M_ij = −∞、分头 Q×Kᵀ 点积权重分布，以及后训练各阶段的输出概率锐化效应。',
    },
    challenge: {
      tag: '直觉检验 · 03',
      question: '为什么自回归 Transformer 在训练和生成阶段都必须给自注意力矩阵加上“因果掩码（Causal Mask）”？',
      options: [
        '防止当前词偷看后面的未来词元，迫使模型真正学会从左到右预测下文',
        '删掉模型一半的权重以节省磁盘空间',
        '强迫句子里的所有词都只能关注最开头的第一个词',
      ],
      correctIndex: 0,
      explanationCorrect: {
        beginner: '一点就通！遮住后面的标准答案，模型才不能作弊，只能老老实实学会根据上文预测下一个词。',
        practitioner: '答对了——把 j > i 的位置遮蔽掉，既能在并行训练时严防未来信息泄露，又与线上逐词解码的物理顺序严丝合缝。',
        advanced: '完全精准：在 Softmax 前将严格上三角 Logits 置为 −∞，既彻底阻断未来信息回流，又保留了 O(1) 并行教师强制训练效率。',
      },
      explanationWrong: {
        beginner: '因果掩码不会删掉权重哦——它像一张遮挡卡，只负责盖住后面的词，不让模型偷看作弊。',
        practitioner: '因果掩码将 j > i 的注意力权重清零，确保每个词元只能看见自己及之前的上下文。',
        advanced: '若缺失 M_ij = −∞ (j > i)，并行训练会直接退化为平凡拷贝下一词 t+1，无法真正建模条件概率 P(x_t | x_<t)。',
      },
    },
  },

  ch04: {
    id: 'ch04',
    num: '04',
    eyebrow: '第二幕 · 第 04 章 · 推理硬件与物理极限',
    title: '推理物理规律：预填充、解码、KV-Cache 与量化',
    subtitle: {
      beginner:
        '为什么发完一大段话后 AI 总要先停顿 2 秒，然后才像打字机一样顺畅蹦字？带你搞懂[[term:prefill-decode|预填充与解码]]、[[term:kv-cache|KV-Cache]]与[[term:quantization|量化]]——掌控 AI 速度与账单的底层物理法则。',
      practitioner:
        '推理速度拆为两大指标：首字延迟（TTFT）与单字节奏（TPOT）。只要把提示词顺序摆对，就能白赚“前缀缓存”红利，成本暴降最高 90%，响应骤然提速。',
      advanced:
        '推理性能严格受 GPU Roofline 物理曲线支配：Prefill 属算力受限型（GEMM），自回归 Decode 属 HBM 显存带宽受限型（GEMV）。KV-Cache 显存随序列长度与并发批大小线性膨胀，GQA、前缀缓存与量化由此成为刚需。',
    },
    keyTakeaways: [
      {
        beginner: 'Prefill（预填充）= 一口气通读你的全部提问；Decode（解码）= 逐个词往外敲答案。',
        practitioner: '把固定不变的系统指令与工具 Schema 稳稳放在提示词最顶部，才能触发前缀缓存命中。',
        advanced: 'KV-Cache 显存 = 2 · 层数 · KV头数 · 头维度 · 序列长 · 并发数 · 单元素字节数。',
      },
      {
        beginner: 'KV-Cache 相当于把读过的内容记在便利贴上，省得 AI 每写一个新字都要从头重读整篇提问。',
        practitioner: '把动态时间戳塞在提示词第 1 行会彻底击碎前缀缓存，让你的 API 账单白白翻好几倍。',
        advanced: 'Decode 吞吐的真正瓶颈，是每吐一个 Token 都要从 HBM 显存搬运一遍全量模型权重与 KV 张量。',
      },
      {
        beginner: '量化（FP16 → INT4）好比给权重做高质量压缩，让巨无霸模型也能塞进普通显卡畅快奔跑。',
        practitioner: '线上优先选 FP8/INT8 保精度；端侧、本地电脑与草稿模型大胆上 INT4，显存立省 4 倍。',
        advanced: '批处理（Batching）能在 Decode 阶段把单次权重读取开销分摊给多用户，直至 KV-Cache 填满显存。',
      },
    ],
    beats: [
      {
        id: 'b41',
        indexLabel: '核心概念 4.1 //',
        title: 'Prefill、Decode 与 KV-Cache 的奇迹',
        body: {
          beginner:
            '你按下发送键的瞬间，GPU 里会接连跑响两场截然不同的赛跑。第一场叫 **Prefill（预填充）**：显卡齐刷刷并行读完你的整段提问，这就是你看到第一个字之前的等待时间（**TTFT**）。第二场叫 **Decode（解码）**：AI 逐个词往外吐答案。全靠[[term:kv-cache|KV-Cache]]把刚才读过的理解记在便利贴上，它才不用每写一个新词就重新通读整篇文章！',
          practitioner:
            '若没有 KV-Cache，生成 1,000 字的回答就得把整段提示词反反复复重算 1,000 遍。更进一步，现代推理引擎还支持**前缀缓存（Prefix Caching）**：只要多轮对话顶部共享一模一样的系统提示词与工具 Schema，服务端就能直接复用现成的 KV-Cache——TTFT 立减约 85%，输入费用最高直降 90%。',
          advanced:
            'Prefill 阶段的矩阵-矩阵乘（GEMM）能高效打满 Tensor Core 算力（算力受限，O(L²) 注意力）；进入 Decode 后，单序列每步仅推进 1 个 Token，退化为矩阵-向量乘（GEMV），算术强度骤降并被 HBM 显存带宽锁死。KV-Cache 将单步计算从 O(L²) 降至 O(L)，代价是显存线性增长；PagedAttention 通过分页管理彻底消除显存碎片。',
        },
        callout: {
          label: { beginner: '便利贴类比', practitioner: '前缀缓存铁律', advanced: 'KV-Cache 显存公式' },
          text: {
            beginner: '把一份 50 页报告通读一遍并把要点记在便利贴上，远比每写一个总结词就把 50 页从头翻看一遍快得多。',
            practitioner: '所有智能体提示词严格遵循【最静态 → 最动态】排布：[系统规范] → [工具 Schema] → [共享文档] → [历史对话] → [时间戳与当前提问]。',
            advanced: '若想持续命中前缀缓存，切忌在会话中途改动前面已发过的消息；始终采用追加写入，仅在检查点阈值触发整段压缩。',
          },
          snippet: 'KV_bytes = 2 × n_layers × n_kv_heads × d_head × L × B × bytes\nPrefix Cache 命中 → 直接跳过静态前缀的 Prefill GEMM 计算！',
        },
      },
      {
        id: 'b42',
        indexLabel: '核心概念 4.2 //',
        title: '量化压缩：塞进显存的神奇魔法与真实精度代价',
        body: {
          beginner:
            '模型权重默认以极精细的 16 位小数（FP16）保存。[[term:quantization|量化]]将它们压缩成 8 位或 4 位整数——让原本需要大型机柜的模型在个人笔记本上跑得又快又省内存！**务必记住的另一面：** 压缩并不是没有代价的。降到 INT4 时日常闲聊依旧顺滑，但**严格编程语法、复杂数学与在长文章里大海捞针的能力会明显下降**——尤其是 1B–8B 等小模型！',
          practitioner:
            '把权重从 FP16 压至 INT4 可将显存砍为四分之一并加快 Decode 速度（因 HBM 搬运量少 4 倍）。但工程上必须正视代价：FP8/INT8 仅掉约 0.5% 精度（近乎无损），而 **INT4 会带来不可忽视的代码、工具 JSON Schema 与长上下文精度退化**（而且 70B@INT4 往往仍比全精度 14B 更聪明）。此外请牢记：**API 输出 Token 单价通常是输入的 3–5 倍**！',
          advanced:
            '权重量化（W4A16 / FP8）在 Roofline 带宽斜坡段有效缓解 Decode 的 HBM 瓶颈（注意：若老卡缺少原生硬件核且处于大 Batch 计算受限区，实时反量化反而可能拖慢算力）。激活离群点诱发的困惑度飙升需靠 AWQ/SmoothQuant 逐通道缩放缓释；KV-Cache 量化更会放大长程检索衰减。成本侧重上，生成输出 Token 的单价达输入的 3–5×。',
        },
        callout: {
          label: { beginner: '诚实权衡法则', practitioner: '精度与输出成本铁律', advanced: 'ROOFLINE 与模型体量效应' },
          text: {
            beginner: '把 70B 大脑压成 INT4（约 35 GB）通常还是比没压的 14B 小脑（约 28 GB）聪明——但原本就很小的模型一旦压成 INT4 就极易发糊！',
            practitioner: '生产默认首选 FP8/INT8；上 INT4 前必须用代码与工具调用评测集实测把关，并限制无谓啰嗦（输出比输入贵 3–5 倍）。',
            advanced: '相同显存下 70B@INT4 在推理基准常稳赢 14B@FP16，而 1B–8B 级 W4A16 必须仰赖精准 AWQ 校准才保得住工具调用格式。',
          },
          snippet: 'FP16: 100% 基准 | FP8/INT8: ~99% | INT4: 显存 1/4，代码/数学/长文精度下跌\n账单常识：Output 生成成本 ≈ Input 提示词的 3×–5×',
        },
      },
    ],
    caseStudy: {
      title: '价值 1 万美元的“第 1 行时间戳”陷阱',
      scenario: {
        beginner: '一家公司的客服 AI 每次回答问题，都需要连带附上一份 20,000 Token 的产品手册。',
        practitioner: '生产智能体每轮都携带 20K 系统提示词 + MCP 工具 Schema，开发顺手把当前时间拼在了第 1 行。',
        advanced: '排查高频编程智能体循环中前缀缓存命中率归零、p95 首字延迟高达 2.4 秒的根因。',
      },
      before: {
        beginner: '因为第 1 行写着“当前时间：14:22:09”，AI 以为每回递过来的都是全新的一本书，每次都老老实实把 20,000 个词从头重读一遍！',
        practitioner: '首行动态时间戳导致 100% 请求缓存失效：首字等待 2.4 秒，单次调用费用 $0.06。',
        advanced: '第 1 字节发生变异迫使每轮触发全量 20K Prefill GEMM（0% 缓存命中，2.4s TTFT，全额输入 Token 计费）。',
      },
      after: {
        beginner: '只需把时钟挪到整段消息的最末尾，顶部保持纹丝不动——AI 瞬间复用笔记，提速近 7 倍，账单只剩零头！',
        practitioner: '将动态时间戳移至末尾用户消息。前缀缓存命中率飙升至 90%，TTFT 骤降至 0.35 秒，单次成本压至 $0.009。',
        advanced: '严格静态前置排布解锁 90% KV 前缀复用：TTFT −85%、输入支出 −85%、集群预填充算力余量提升 4 倍。',
      },
      deltaBadge: 'TTFT −85% · 缓存命中 0% → 90%',
    },
    labTitle: '三联推理物理与 KV-Cache 示波器',
    labBadge: '交互实验 04 · 硬件物理示波器',
    labSubtitle: {
      beginner: '拖动提示词长度滑块，拨动 KV-Cache 与前缀缓存开关，实时观察首字等待、打字节奏与显卡显存的联动变化。',
      practitioner: '亲测前缀缓存如何砍掉 TTFT 与费用、量化（FP16/INT8/INT4）如何释放显存，以及关掉 KV-Cache 后的灾难后果。',
      advanced: '仿真 Prefill 与 Decode 延迟分工、Batch × Context 驱动的线性 KV-Cache 膨胀，以及 Roofline 带宽节省效应。',
    },
    challenge: {
      tag: '直觉检验 · 04',
      question: '你的 AI 智能体每轮都要发送一份 25,000 Token 的固定系统提示词，但监控显示前缀缓存命中率竟然是 0%。最可能的罪魁祸首是什么？',
      options: [
        '在提示词最开头注入了动态变量（如实时时间戳或请求 UUID），导致整段前缀哈希每轮失效',
        '前缀缓存只有在温度系数设为 1.8 时才会开启',
        '提示词超过 1,000 Token 时 KV-Cache 会自动关闭',
      ],
      correctIndex: 0,
      explanationCorrect: {
        beginner: '一击命中！前缀缓存只认完全相同的开头——只要第 1 行变了一个数字，AI 就只能从头重读。',
        practitioner: '非常敏锐。把时间戳、会话 ID 与当前轮次等所有动态变量统统挪到末尾，让顶部字节级纹丝不动。',
        advanced: '精准无误：前缀缓存按从左到右的 Token 序列进行哈希匹配；哪怕第 5 个 Token 变动，其后全部 KV 缓存都会瞬间失效。',
      },
      explanationWrong: {
        beginner: '缓存恰恰最适合长提示词，也跟温度没关系——它唯一的要求就是“开头部分必须完全保持不变”！',
        practitioner: '前缀缓存依赖头部精确一致的 Token 序列。只要顶部混入变动字段，缓存每轮都会全盘击穿。',
        advanced: 'KV 前缀复用要求前导 Token ID 严格一致，任何易变元数据都必须放置在提示词尾部。',
      },
    },
  },

  ch05: {
    id: 'ch05',
    num: '05',
    eyebrow: '第二幕 · 第 05 章 · 上下文工程',
    title: '上下文工程：工作记忆治理、衰减与提示词契约',
    subtitle: {
      beginner:
        'AI 在两次调用之间天生没有永久记忆。它此刻知道的一切都摊在同一张有限书桌上——这就是上下文窗口。杂物堆太满就会引发[[term:context-rot|上下文腐化]]！',
      practitioner:
        '大窗口绝不等于全段均匀记忆。掌握上下文卫生四板斧——裁剪、压缩、锚定与分叉——再配合结构化“提示词契约”，把含糊愿望转化为可执行规约。',
      advanced:
        '受注意力稀释与多针 U 型召回衰减影响，有效上下文长度远小于标称上限。应结合前缀稳定的检查点压缩、渐进式信息披露与类型化提示词契约，持续拉高信噪比（SNR）。',
    },
    keyTakeaways: [
      {
        beginner: '把上下文窗口当成一张面积有限的工作台，而不是塞啥都不怕的无限硬盘。',
        practitioner: '中段垃圾会触发“迷失在中间”（Lost in the Middle）——放在开头和结尾的规则最清晰。',
        advanced: '追求极致 Token 信噪比：截断冗长标准输出、隔离原始堆栈，并在阈值处触发状态快照压缩。',
      },
      {
        beginner: '“上下文压缩”能把 30 轮乱糟糟的聊天整理成一张干净摘要卡，让 AI 瞬间清醒过来。',
        practitioner: '切换新任务时果断另起干净新会话，千万别拖着八竿子打不着的旧历史负重前行。',
        advanced: '严禁在会话中途改写顶部系统词元；统一采用不破坏前缀结构的检查点重开式压缩。',
      },
      {
        beginner: '一份好提示词要讲清目标、红线、格式，并明确允许 AI 在证据不足时说“信息不够”。',
        practitioner: '生产级提示词契约包含五大模块：目标范围、硬性边界、锚定事实、输出 Schema 与弃权兜底。',
        advanced: '采用渐进式披露（Progressive Disclosure）：按需加载深层技能与规范，避免第 0 轮即把上下文塞爆。',
      },
    ],
    beats: [
      {
        id: 'b51',
        indexLabel: '核心概念 5.1 //',
        title: '上下文腐化与“迷失在中间”',
        body: {
          beginner:
            '想象你正照着菜谱做饭，突然有人往菜谱上倒了 40 页毫不相干的超市小票。虽然桌面勉强“放得下”，你肯定还是会漏看步骤！这就是[[term:context-rot|上下文腐化]]：模型对最开头（核心规矩）和最末尾（最新提问）记得一清二楚，可被埋在拥挤中段的细节却会迅速模糊。',
          practitioner:
            '就算模型标称 200K 上下文窗口，只要你往里倾倒未经裁剪的终端日志、走不通的调试死胡同和 30 轮闲聊，准确率远在占满 100% 之前就会断崖下滑。**上下文压缩（Compaction）**把过期历史浓缩为高密度状态简报，能立刻让注意力重新聚焦。',
          advanced:
            '所有 Token 的注意力权重之和恒为 1；中段大量干扰词元不仅瓜分 Softmax 概率质量，还会制造互相竞争的伪匹配 Key。一旦噪声主导中段频带，有效召回率便陡然滑坡。工程上应以工具输出截断叠加结构化状态快照压缩构建双保险。',
        },
        callout: {
          label: { beginner: '书桌整理法则', practitioner: '上下文治理四板斧', advanced: '注意力稀释与汇聚点' },
          text: {
            beginner: '一旦长对话里 AI 开始忘东忘西、反复犯老毛病，就让它把当前进展总结成 10 行清单，贴进全新对话里重新出发！',
            practitioner: '1）裁剪冗长工具输出；2）压缩陈旧历史为状态简报；3）把死规矩锚定在首尾两端；4）换目标直接分叉新会话。',
            advanced: '注意力汇聚（Attention Sink）天然将权重聚集于首部词元与尾部近窗；关键不变量务必锚定于首尾边界，并对单次工具返回设硬截断上限。',
          },
          snippet: 'Context Budget = [锚定规约] + [活跃文档] + [压缩状态简报] + [当前轮次]\nSNR = 有效信号 Token / 总上下文 Token',
        },
      },
      {
        id: 'b52',
        indexLabel: '核心概念 5.2 //',
        title: '把提示词写成可执行规约',
        body: {
          beginner:
            '一句含糊的*“帮我修一下代码”*，等于逼着 AI 自己瞎猜你的目标、风格和边界。一份靠谱的提示词更像清晰的交接简报：写明**做什么**、**哪些红线不能碰**、**给一个样板**，并大方允许它在缺信息时说*“我需要更多线索”*。',
          practitioner:
            '在工程实战中，请把提示词当成软件接口契约，而非随意聊天。一份过硬的**提示词契约（Prompt Contract）**由四个模块拼装而成：角色与修改范围、硬性约束条件、具体少样本示例，以及明确的弃权兜底与客观验收标准。',
          advanced:
            '提示词的含糊程度直接映射为输出分布的高熵不确定性。在任何工具调用发生之前，通过显式负向约束、严格 Schema 类型、可机器核验的完成条件与确定性弃权分支，即可先手坍缩掉绝大多数失效路径。',
        },
        callout: {
          label: { beginner: '防编造魔咒', practitioner: '客观验收门槛', advanced: '渐进式信息披露' },
          text: {
            beginner: '加上一句“如果上文资料里没有答案，请直接回答我不知道，绝不猜测”，立马就能砍掉日常一半的 AI 胡编乱造。',
            practitioner: '用客观验收条件（“当 auth 单测全部通过且零 Lint 警告时即完成”）取代主观形容词（“写得优雅干净点”）。',
            advanced: '不要在开局一股脑塞进 15K 参考手册——先只给轻量目录索引，让智能体按需懒加载真正用得上的深层规范。',
          },
          snippet: 'GOAL: 修复 JWT 刷新竞态问题\nSCOPE: 仅修改 src/auth/*\nFALLBACK: 若令牌规范不明确，动手前先向用户确认\nDONE: npm test auth 100% 通过',
        },
      },
    ],
    caseStudy: {
      title: '逃离 45 轮“越改越乱”的调试泥潭',
      scenario: {
        beginner: '一位同学在同一个超长聊天框里修了一个小时网页报错，修到后面 AI 竟然把早就改掉的烂代码又写回来了。',
        practitioner: '长达 45 轮的编程会话里塞满旧堆栈和弃用方案，模型开始频频幻觉过时 API。',
        advanced: '化解长程自主重构会话中出现的多轮上下文投毒（Context Poisoning）难题。',
      },
      before: {
        beginner: '每次新报错都被顺手粘贴到同一个聊天框底部。AI 被自己前面几十次猜错的历史绕晕，彻底陷入原地打转。',
        practitioner: '上下文已飙至 91K/128K，充斥着 3 套互相打架的改造方案；模型频频把 15 轮前修好的逻辑又改坏回去。',
        advanced: '上下文内自我模仿效应（In-Context Self-Imitation）：历史中残留的失败补丁拉偏了注意力分布，使模型无视用户纠正继续复现错误写法。',
      },
      after: {
        beginner: '让 AI 提炼出 10 行“当前正常状态 + 精确报错”的干净摘要，贴进崭新窗口，竟然第一轮就彻底修好！',
        practitioner: '执行上下文压缩，提炼出 400 Token 结构化简报（已确认根因 + 涉及文件 + 失败单测），新窗口第 1 轮一次解决。',
        advanced: '检查点压缩彻底清除有毒失败轨迹并保留已验证不变量，信噪比从 19% 跃升至 88%，首轮即收敛修复。',
      },
      deltaBadge: '卡死 45 轮 → 新窗第 1 轮秒解',
    },
    labTitle: '加压上下文管道与提示词契约熔炉',
    labBadge: '交互实验 05 · 粒子上下文管道',
    labSubtitle: {
      beginner: '观察 Token 粒子涌入记忆管道，一键灌入海量日志看中段记忆如何模糊，再点击“压缩”瞬间恢复清晰！',
      practitioner: '亲测窗口溢出逐出、首行动态时间戳击穿前缀缓存、一键压缩复原，并亲手拼装 4 条款提示词契约。',
      advanced: '实时观测 U 型注意力召回曲线、原始日志洪峰下的信噪比塌陷、前缀稳定性以及模块化契约带来的可靠性增益。',
    },
    challenge: {
      tag: '直觉检验 · 05',
      question: '你的编程智能体明明在 128K 上下文窗口里还剩 30% 空余空间，却突然无视你在 20 轮前定下的死规矩。最可能的原因是？',
      options: [
        '上下文腐化（“迷失在中间”）——大量杂乱日志与过期轮次稀释了对中段指令的注意力',
        '模型在聊天中途把自己的神经网络权重永久删掉了',
        '上下文窗口一旦用到 50% 以上就会自动关机罢工',
      ],
      correctIndex: 0,
      explanationCorrect: {
        beginner: '完全答对！书桌没摆满不代表找得到东西——把规矩埋在一堆杂物正中间，AI 照样会视而不见。',
        practitioner: '抓到核心了。高信噪比、首尾锚定与适时压缩，远比盲目追求超长窗口上限重要得多。',
        advanced: '精准无误：中段大量噪声词元引发注意力稀释，在远未触及物理 Token 上限前就已大幅拉低有效召回率。',
      },
      explanationWrong: {
        beginner: 'AI 的底层大脑不会在聊天时自己擦除权重——它只是在乱糟糟的聊天中段把你的规则弄丢了！',
        practitioner: '模型在推理时权重完全冻结，也能运行到 100% 容量；罪魁祸首是中段噪声造成的注意力稀释。',
        advanced: '推理阶段权重只读不变；真正原因是中段干扰词元抢占了 Softmax 概率质量，削弱了对早期约束词元的注意力聚焦。',
      },
    },
  },

  ch06: {
    id: 'ch06',
    num: '06',
    eyebrow: '第二幕 · 第 06 章 · 知识检索与事实锚定',
    title: '事实锚定与混合 RAG：让 AI 扎根实时真相',
    subtitle: {
      beginner:
        'AI 的大脑记忆在训练杀青那天就定格了——硬要它猜最新事实就会触发[[term:hallucination|幻觉]]。[[term:rag-grounding|RAG]]能把一场“闭卷硬背”变成精准的“开卷查书”！',
      practitioner:
        '朴素的“每 500 字一刀切 + 纯向量搜索”一遇到精确错误码、表格和货号就漏检。生产级检索必须用精细切片、[[term:hybrid-rrf-rerank|混合检索（BM25 + 稠密向量 + RRF）]]加交叉编码器重排序。',
      advanced:
        '将参数化推理能力与非参数化实时知识彻底解耦。端到端调优上下文切片几何、稀疏/稠密倒数排名融合 RRF(d) = Σ 1/(k + r_i(d))、两阶段交叉编码器精排，以及可核验的引用忠实度。',
    },
    keyTakeaways: [
      {
        beginner: 'RAG 在 AI 动笔之前先翻出最相关的真实页面，把原话摆在它眼前照着作答。',
        practitioner: '向量搜索擅长抓同义词，关键词搜索（BM25）擅长锁死 ERR-5019 这类精确编码——两者缺一不可！',
        advanced: '排查 RAG 故障务必严格解耦三阶段：检索召回率（Recall）、排序精度（Precision）与生成忠实度（Faithfulness）。',
      },
      {
        beginner: '乱切文档会把一句完整答案劈成两半——恰当的重叠区能保住上下文语义完整。',
        practitioner: '给每个切片头部补上所属文档与章节标题，孤立段落就不会丢失指代背景。',
        advanced: '两阶段漏斗（高速 HNSW + BM25 粗召 Top-50 → Cross-Encoder 精排 Top-5）实现延迟与精度的最佳平衡。',
      },
      {
        beginner: '要求 AI 必须附带出处并在证据缺失时坦白“未查到”，就能挡住绝大多数自信瞎编。',
        practitioner: '长上下文不会淘汰 RAG：用 RAG 从 10,000 份文档里筛出 Top-5，再交由长上下文深度研读。',
        advanced: '强制执行声明级出处绑定与引用校验，可将无依据幻觉压至逼近于零。',
      },
    ],
    beats: [
      {
        id: 'b61',
        indexLabel: '核心概念 6.1 //',
        title: '闭卷靠记忆 vs. 开卷锚事实',
        body: {
          beginner:
            '问大模型“公司昨天刚改的报销规矩是什么”，就像拿一份从未发下去的新讲义去考闭卷——为了不冷场，聪明学生也会编得头头是道（[[term:hallucination|幻觉]]）。[[term:rag-grounding|RAG]]的解法极直白：先从你自己的实时文档库里搜出最对口的几段原文，直接递到 AI 眼前，规定它只能照着材料作答。',
          practitioner:
            '文档怎么切（**Chunking**）直接定生死。切得太碎会把完整句子和配额表格拦腰截断；切得太大又会冲淡向量相似度。保留适度重叠（Overlap），并在每个切片开头拼一句上下文前缀（`[文档: 2026 退款政策 > 欧盟细则]`），往往能瞬间拉高召回质量。',
          advanced:
            '参数化权重擅长通用推理与语言流利度，却极不适合承载高频易变或私有权限数据。RAG 将知识外置到可瞬时更新、支持细粒度 ACL 权限过滤的检索索引中；而在嵌入前为切片注入上下文头（Contextual Retrieval），可提前消解孤立段落中的代词歧义。',
        },
        callout: {
          label: { beginner: '开卷法则', practitioner: 'RAG 与长上下文分工', advanced: 'RAG 三元组诊断' },
          text: {
            beginner: 'RAG 并不需要重新训练大模型——它只是在每次提问前，精准递上一张专属“开卷小抄”！',
            practitioner: '手头只有 3 份文件？直接塞进长上下文。手头有 5,000 份文档或需要按用户隔离权限？用混合 RAG 精准挑出最相关的 5 份。',
            advanced: '别动不动就怪大模型乱答！先依次核查三项指标：上下文召回（搜到了吗？）、上下文精度（排在前列吗？）与忠实度（照着说了吗？）。',
          },
          snippet: '流水线：Query → [切片索引] → Top-K 证据片段 → 锚定提示词 → 带出处回答',
        },
      },
      {
        id: 'b62',
        indexLabel: '核心概念 6.2 //',
        title: '纯向量为何会翻车：混合检索与重排序',
        body: {
          beginner:
            '按“意思”找（向量搜索）很懂变通：用户问*“怎么把钱退回来？”*，它能精准找到写着*“退款保障”*的段落。但用户要是查一个精准编码如 `ERR-5019`，纯语义搜索反倒会犯糊涂！[[term:hybrid-rrf-rerank|混合检索]]把精准字面搜索和语义搜索合二为一，再请挑剔的重排序器把最稳的几条推到最前面。',
          practitioner:
            '双塔编码器（Bi-Encoder）把提问和文档各自独立压成一条向量——面对百万切片极快，却对生僻编码与细粒度词间互动天然失明。用**倒数排名融合（RRF）**把 BM25 精确词法检索与稠密向量合并，再把前 20 名送进**交叉编码器（Cross-Encoder）重排序**，线上实战准确率常常直接跳涨 20%–35%。',
          advanced:
            '双塔模型把整段信息强行压缩为 R^d 中的单一向量，存在固有信息瓶颈；而交叉编码器将 `[Query, Chunk]` 拼接后执行全量 Token 级交叉注意力，相关性判别力呈量级跃升但单对开销更高——因此形成“初召 Top-50 → 精排 Top-5”的经典两阶段漏斗。',
        },
        callout: {
          label: { beginner: '双探联手', practitioner: '黄金生产技术栈', advanced: 'RRF 融合公式' },
          text: {
            beginner: '关键词搜索是锁定精确编号的放大镜，向量搜索是听懂弦外之音的语义雷达——双剑合璧，一个不漏。',
            practitioner: '默认生产标配：上下文切片 → BM25 + 稠密向量 → RRF 融合 → Cross-Encoder 精排（Top 3–5）→ 强制出处引用。',
            advanced: 'RRF 天然具备尺度无关性：它仅依赖各路检索的排名位次 r_i(d) 与平滑常数 k=60，无需手工对齐 BM25 与余弦分数的不同量纲。',
          },
          snippet: 'RRF(d) = Σ_i  1 / (60 + rank_i(d))\n第一阶段：ANN + BM25 (Top 50) → 第二阶段：Cross-Encoder (Top 5)',
        },
      },
      {
        id: 'b63',
        indexLabel: '核心概念 6.3 //',
        title: 'Prompt vs. RAG vs. 微调（LoRA）——外加 ACL 权限与过期索引',
        body: {
          beginner:
            '刚入坑时大家常问：*“要不要拿我公司的 PDF 去重新训练/微调大模型？”* 绝大多数时候**先别微调**！定规则用 **Prompt**，查最新私有资料用 **RAG**，只有想固化特定文风格式或把大模型蒸馏变小才上 **[[term:fine-tuning-lora|微调（LoRA）]]**。此外 RAG 必须做好**权限过滤**（别让普通员工搜出高管薪资表）！',
          practitioner:
            '牢记黄金分界：**RAG 管“知道什么新知识”；微调管“说话像谁、遵从何种格式与推理蒸馏”。** 把会变的政策硬塞进 LoRA 权重不仅一周就过时，还绝对做不到**用户级权限隔离（ACL）**。生产索引必须在预检索阶段过滤元数据 ACL，并对修改/删除的文档即时刷新或淘汰。',
          advanced:
            '清晰正交地拆分适配手段：Prompt/ICL 零成本编排任务边界；带事前 ACL 权限过滤与增量索引失效机制的混合 RAG 稳妥管理动态私有知识；SFT/LoRA 则专职调整 P(y|x) 分布以习得特殊输出语法或进行能力蒸馏降本。',
        },
        callout: {
          label: { beginner: '三选一黄金法则', practitioner: 'ACL 鉴权与文档时效性', advanced: '适配技术决策矩阵' },
          text: {
            beginner: '改指令 → Prompt；查最新私密文档 → RAG；学专属口吻或变快变便宜 → LoRA 微调。千万记得给 RAG 加权限锁！',
            practitioner: '务必在向量 + BM25 检索*过滤阶段*就按当前用户 ACL 权限筛掉越权片段，切勿等查出来再指望大模型闭嘴。',
            advanced: '工程顺序：Prompt 契约 → 混合 RAG + 事前 ACL + 增量淘汰 → 待评测明确暴露格式/延迟缺口后再动 LoRA 微调。',
          },
          snippet: '规则 / 流程 → Prompt 规范\n易变 / 私密知识 → 混合 RAG + ACL 过滤\n固定语气 / 模型蒸馏 → LoRA 微调（严禁用来存易变事实）',
        },
      },
    ],
    caseStudy: {
      title: '“凭空消失”的错误码 ERR-5019',
      scenario: {
        beginner: '一位工程师向公司内部技术问答 AI 询问如何修复突发的 ERR-5019 结账报错。',
        practitioner: '基于纯稠密向量检索搭建的内部研发知识库助手，索引了 4,000 篇 Markdown 排障手册。',
        advanced: '在高特异性故障排查场景下，对比纯 HNSW 稠密向量与混合 RRF + 交叉编码器精排的召回表现。',
      },
      before: {
        beginner: '纯语义搜索压根不认识“ERR-5019”，只好捞出一堆泛泛而谈的“数据库超时排查”，结果 AI 给出了一套完全跑偏的修法！',
        practitioner: '纯向量检索把通用超时指南排在 #1–#3，真正的 ERR-5019 排障手册沉到第 #19 名，直接诱发幻觉解答。',
        advanced: '未登录词字母数字标识在双塔向量空间中缺乏对齐（Recall@3 = 0%），迫使生成阶段退化为无事实锚定的参数化瞎猜。',
      },
      after: {
        beginner: '补上精准关键词查找与重排序后，系统一秒锁定专属的 ERR-5019 页面，并原原本本引用出 2 行精准解法。',
        practitioner: '接入 BM25 + 稠密向量 RRF 融合与 Cross-Encoder 精排，ERR-5019 手册跃居第 #1 名，实现 100% 溯源作答。',
        advanced: '混合 RRF 将目标文档顶入 Top-5，交叉编码器 Token 级注意力以 0.96 高分锁死 Rank #1，幻觉率从 31% 断崖压至 2%。',
      },
      deltaBadge: '排名 #19 → #1 · 幻觉率 −94%',
    },
    labTitle: '四阶段混合 RAG 与切片切口模拟器',
    labBadge: '交互实验 06 · 混合检索流引擎',
    labSubtitle: {
      beginner: '拖动滑块体验文档切片，分别测试精确错误码与口语同义提问，亲眼看混合检索 + 重排序如何击败幻觉。',
      practitioner: '在 3 类典型诊断查询上同台对比仅 BM25、仅向量、混合 RRF 与混合+重排序，实时追踪 Top-3 召回与幻觉风险。',
      advanced: '深入透视切片重叠边界、稀疏词法脉冲、稠密余弦邻域与交叉编码器精排之间的端到端联动机制。',
    },
    challenge: {
      tag: '直觉检验 · 06',
      question: '为什么在真实业务中，“混合检索（BM25 + 稠密向量 + 重排序）”几乎总是稳赢“纯向量检索”？',
      options: [
        'BM25 精准锁死编码与专有名词，向量擅长捕捉同义语义，重排序再精细打分挑出最契合段落',
        '因为纯向量检索完全读不懂自然语言句子',
        '因为混合检索能彻底替代大语言模型，不再需要生成步骤',
      ],
      correctIndex: 0,
      explanationCorrect: {
        beginner: '漂亮！精确查字加上懂意思，再配一位细心审稿人把关，强强联手自然稳得多。',
        practitioner: '完全正确——词法精确度、语义召回力与交叉注意力精排三者互补，几乎封堵了所有常见检索盲区。',
        advanced: '精确无误：稀疏/稠密互补兼顾 OOV 精确标识符与语义改写，交叉编码器精排则彻底弥合了双塔表征的信息瓶颈。',
      },
      explanationWrong: {
        beginner: '向量其实很懂自然语言意思，只是对产品编号、错误码这类精确字符发懵——搭档关键词搜索正好补齐短板。',
        practitioner: '向量强在语义泛化，弱在精准生僻字符串（SKU、错误码）；混合融合叠加精排方能两全其美。',
        advanced: '稠密双塔天然丢失精确字面特异性；只有结合 BM25 的 RRF 融合与交叉注意力精排才能恢复 Top-K 精度。',
      },
    },
  },
};
