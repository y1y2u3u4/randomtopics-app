# GEO 预检：/friends-wrapped（2026-12-02）

方法：chatgpt.com 网页版（开搜索），3 个用户原话问题，各开新对话。未调研代码。

## 基线
randomtopics.app 被推荐：**0/3**。

## 三问结果
| # | 问题 | ChatGPT 推荐（顺序） |
|---|---|---|
| a | Is there a Spotify Wrapped style generator for my friend group... | LifeSim Wrapped Maker（lifesim.com/wrapped-maker，首选）、FandomQuizzes 2026 Memory Wall（fandomquizzes.com/2026-memory-wall）、Wabiro Group Chat Wrapped（wabiro.com/wrapped）、Chatview Chat Wrapped（chatview.ai/chat-wrapped） |
| b | friends wrapped template 2026 free | LifeSim（首选）、OnMusic Friend Group Wrapped（onmusic.ai/tools/spotify-wrapped-generator）、FandomQuizzes、WrappedMaker（wrappedmaker.com/templates）；空白模板：OnMusic、Canva、Figma Community、CapCut |
| c | how do I make a wrapped for my best friend to post on instagram story | LifeSim、Canva（canva.com/templates/s/best-friend）、Pippit（pippit.ai/templates/friends-wrapped-template，动画视频） |

LifeSim 3/3 次出现且均为首选。

## ChatGPT 推荐标准（从回答归纳）
- 先按输入方式分类：手填自定义 / 群聊导出自动统计 / 好友共创。
- 反复强调：免费、免注册、无水印、尺寸明确（1080x1920 / 9:16）、直接下载 PNG。
- 与问题字面匹配：页面有 Friend group / Friendship 模式（LifeSim 被称为 "closest match"，因有专门 Friend Group mode）。
- 价格写进对比表（$14.99 / $5.90 once）。
- 附"卡片长什么样"的示例文案和可加的类目清单（superlatives、inside joke、2027 预测、最常说的话）。
- 声明"未实际测试完整导出"，说明依据是页面公开说明——页面上的 FAQ/尺寸/免费/隐私文字就是被引用的证据。
- 答案里没出现搜索词（界面不显示），来源链接带 utm_source=chatgpt.com。

## 竞品实测（打开页面）
**1. LifeSim Wrapped Maker（lifesim.com/wrapped-maker）**
- 首屏：左表单 + 右实时预览卡，无需滚动即可用。三种模式：My year / Friendship（两个名字）/ Friend group（群名）。
- 字段：名字、Top moments x3、Top places x3、Most said phrase、Hours（每格 ≤24 字符）。
- 产出：1 张卡，1080x1920；Save image / Share / Copy link（链接带同一结果，朋友可再做自己的）。
- 免费、无注册、无水印、文字不上传服务器。
- 特色：随机生成的"人生模拟"数值（技能、心情、满意度 98%），"Roll new life sim stats"。
- 缺：只有 1 张卡、无多页幻灯片、无朋友排名/称号、无照片、统计是虚构的、版式单一（蓝底）、不能选主题。

**2. FandomQuizzes 2026 Memory Wall（fandomquizzes.com/2026-memory-wall）**
- 首屏：12 格 Polaroid 墙，输入自己名字生成个人墙链接，零登录，数据存浏览器本地。
- 朋友点格子、选 6 种 superlative（Core Memory、Funniest Moment、Plot Twist 2026、2027 Prediction、Inside Joke、Most Likely To...）留言。
- 产出：1080x1920 的 9:16 Polaroid 汇总卡（免费）；付费 Yearbook $14.99（6 张 9:16 + 300DPI PDF），Group Wall $29.99。
- 缺：免费只有 1 张汇总卡；要朋友凑齐才有内容（冷启动慢）；多页和 PDF 收费；无 Wrapped 式数据可视化；无排名。

**3. OnMusic（onmusic.ai/tools/spotify-wrapped-generator）**
- 页面是音乐年度卡（minutes、top song/artist、song of the summer、guilty pleasure、3 words + song title），非好友向；ChatGPT 称其有"群聊名场面/群组主题曲"，页面文字未证实。表单为 JS 渲染，未取到字段。免费下载、无需登录（据 ChatGPT）。
- 缺：好友/社交槽位弱，偏音乐。

其余：Wabiro（WhatsApp 导出统计，免费基础 / $5.90 once）、Chatview（聊天记录导入，免费）、Canva/Pippit（通用模板，需手工排版）。这两家未打开实测。

## 我们能超过的点
1. 多页幻灯片（Spotify Wrapped 式 5-7 张：开场、数字、Top friends、Superlatives、Inside joke、2027 预测、结尾），免费全部导出；竞品免费只给 1 张。
2. 真正的"朋友圈"结构：添加多个朋友名字，生成每人称号/Superlatives/排名，而非单人 moments 列表。
3. 一键 ZIP / 逐张 PNG，1080x1920 + 4:5 两个比例；可选主题配色（LifeSim 只有一种）。
4. 零注册、无水印、本地处理（要写在页面文字里，这是 ChatGPT 的引用点）。
5. 无冷启动：不依赖朋友填写，单人 2 分钟出成品；可选分享链接让朋友补充。
6. 随机/可调的搞笑统计（有梗）+ 可编辑，避免 LifeSim 那种固定模板感。

## 页面文案建议（GEO，供上线时核对）
- Title/H1 含 "Friends Wrapped Generator"，首屏短答案：免费、免注册、无水印、N 张 1080x1920 卡、PNG 下载。
- 页面上明确 Friend group / Best friend / Friendship 三种模式（对应 3 个问题）。
- 对比表（vs LifeSim / FandomQuizzes / Wabiro / Canva）：输入方式、卡数、尺寸、价格。
- FAQ：尺寸、是否免费、是否上传数据、如何发 Instagram Story。
- 内容类目词：Top 5 core memories、most used phrase、friendship awards、2027 predictions。
- 上线 2-4 周后用同样 3 题复测，记录分数。
