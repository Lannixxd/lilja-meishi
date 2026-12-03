# 「回应」Lilja Meishi — 葛城莉莉娅担当 P 名片

《学园偶像大师》（学马仕）葛城莉莉娅（葛城リーリヤ）担当 P 的交换名片，同人作品。**两张卡边贴边并排放，才拼成一幅完整的画。**

> 一年前在地铁上玩学马时，脑内闪过一个画面，这次和 Claude 一起用纯代码把它"搓"了出来。
>
> 脑内的小巧思很多，最后选了「回应」做主题：**制作人面和人物面拼在一起，才构成完整的画面**。这也很像玩学马时，P 打出的策略卡和小偶像在舞台上交织的感觉。
>
> 希望这张名片与白线交织之时，我的希望和温暖能传递给你。
>
> —— Lanni P

![两张卡并排](out/wish/preview/01_diptych_flat.png)

正面是制作人面：一颗暖星射出一束光。背面是人物面：深夜里低头许愿的莉莉娅。光越过两张卡的接缝，落在她合起的双手中。

## 联系作者

<img src="docs/xiaohongshu.png" width="300" alt="小红书：兰泥">

小红书 **兰泥**（小红书号 `7582267530`）。对这个项目感兴趣、想一起开发交流，欢迎私信。

---

## 工作流

```
脑内的画面、一张喜欢的参考名片
  │
  ├─ 和 Claude 讨论方向 ── 每个方向先出草稿或效果图，看过再决定
  │
  ├─ 人物插画 ── NovelAI 生图（ChatGPT 的生图模型只用来出构图草稿、改局部）
  │
  ├─ 人工 ── 挑图；在截图上圈出问题；用 Photoshop 手工抠出人物
  │
  ├─ 代码 ── 转成藏青加白的两色线稿；把披风变成星空；
  │          画手绘星星、涂鸦和手写字；画光束；排版
  │
  └─ 效果图 → 反馈 → 修改（不满意就 git 回退）→ 定稿 → 印刷文件与高清阅览图
```

| 谁 | 负责什么 |
|---|---|
| **我** | 想法、审美判断、挑图、在截图上圈出问题、Photoshop 抠图 |
| **NovelAI** | 绘画主力：人物插画 |
| **ChatGPT 的生图模型（Image）** | 修改细节，比如重画耳朵的位置 |
| **Claude** | 设计方案和草稿；二次修改：写代码转两色线稿、修细节、画线条、排版；写生图提示词；隐私检查 |

每一个阶段（包括走过的弯路）都配了图，记录在 **[WORKFLOW.md](WORKFLOW.md)**；生图提示词和每一轮的修改记录在 [PROMPT.md](PROMPT.md)。

## 关于 AI 模型的分工（作者的想法）

AI 的底模很重要。每个模型都有自己擅长的地方，把它们放在各自擅长的环节，比让一个模型包办一切效果好得多。

按我的体会：

- **Claude** 比较擅长审美；
- **Gemini** 比较适合文字领域；
- **GPT** 比较适合做后端开发和模型塑造。

这个项目里，**NovelAI 是绘画主力**，**ChatGPT 的生图模型（Image）用来修改细节**，最后**由 Claude 做二次修改**：用代码转成两色线稿、修细节、排版。

最后这一步，我觉得交给 GPT Astra 可能会更好，精度更高。

## 心得

1. **二次元立绘和艺术类图片，最好用 NovelAI 生成。** 它有角色标签，人物还原度高；画风、光影和氛围的艺术表现力也强。这张卡背面的莉莉娅就是 NovelAI 画的。
2. **ChatGPT 的生图模型（Image）文字表现很好**，能听懂长句和修改指令，适合出构图草稿、做局部修改。**但它的艺术表现力较弱**，画面容易带高频噪点（细碎的发丝、排线、高光细线）和脏块，缩到名片尺寸会糊成一片。
3. **AI 生图只负责大形，干净、可控的部分交给代码。** 星星、光束、手写字、排版这些需要干净、可以反复修改的东西，用代码画更稳；靠反复让模型重画，很难改出想要的细节。
4. **人工不可省。** 抠图这种事，人手几分钟就能做好，比让程序猜可靠；好不好看，也只能由人来判断。
5. **先草稿，后定稿；每改一版就提交一次。** 觉得不对就退回上一版。最后的定稿，就是从一堆实验里退回来的。
6. **名画给骨架，人物设定给细节。**
   - 骨架：《受胎告知》里从左上方射来的光，以及双联画"两块画板合起来才完整"的结构；
   - 细节：歌名「白線」、7/24 的生日、名字 Lilja 的含义（瑞典语"百合"）、她的特技游戏和兴趣做甜点，都变成了卡上的小彩蛋。
7. **"手绘的温度"来自粗细变化、线头收尖和轻微的低频抖动。** 高频随机抖动反而像噪点。
8. **开源前做一遍隐私检查**：
   - 联系方式；
   - API key；
   - **图片里的元数据**：NovelAI 会把完整提示词写进 PNG，ChatGPT 的图里带有内容凭证，截图里带有 EXIF；
   - 官方素材和别人的作品。

   这个仓库用 `tools/strip_metadata.py` 清除了图片元数据，像素不受影响；名片上的联系方式也留空了。

---

## 成品

| 路径 | 内容 |
|---|---|
| `out/wish/front.png` · `back.png` | 正面 / 背面，91×55 mm，600 dpi（另有同名 `.svg`） |
| `out/wish/print/*_bleed.png` | 印刷文件，四边各加 3 mm 出血 |
| `out/wish/preview/` | 高清阅览图：平放拼合、斜放拼合、竖版分开、单张正面、单张背面、接缝特写、手部特写 |
| `out/wish_band/` | 备选正面："夜空竖条"版 |

| 竖版展示 | 接缝特写 | 手部特写 |
|---|---|---|
| ![](out/wish/preview/03_cards_portrait.png) | ![](out/wish/preview/06_detail_seam.png) | ![](out/wish/preview/07_detail_hands.png) |

## 自己生成 / 改成你的名片

需要 Node.js 18+、Playwright 的 Chromium、Python 3（opencv-python-headless、numpy）。

```bash
npm install
npx playwright install chromium            # 第一次运行时需要
pip install opencv-python-headless numpy

node build_wish.cjs                         # 排版 → out/wish/、out/wish_band/
node tools/previews.cjs                     # 高清阅览图 → out/wish/preview/
```

- **担当名字和联系方式**：复制 `card.config.cjs` 为 `card.config.local.cjs`，在副本里填写。这个副本已被 `.gitignore` 忽略，不会被提交。
- **签名**：`src/front.cjs` 里的 `signature()`，是一组笔画中心线。
- **颜色**：`src/palette.cjs`。
- **背面插画**：从 AI 出图到两色线稿的处理步骤，见 [WORKFLOW.md](WORKFLOW.md)。

```
src/            卡面绘制：正面 front_diptych / 背面 back_wish / 两面共用的光束 diptych /
                笔触与手写字 lib / 涂鸦 kid、sky、doodles / 样机 mockup
tools/          插画处理、元数据清除、阅览图生成、草稿与示意图
art/            插画各阶段的中间文件
reference/      构图草稿、版式示意、修改标注
fonts/          开源字体及其许可证
out/            输出
docs/           作者的小红书名片
```

## 印刷建议
- 尺寸 91×55 mm，双面；交给印刷厂用 `out/wish/print/` 里带出血的文件。
- 背面大面积深色，建议覆哑膜。
- 金色光线和星星可以做烫金（香槟金）。
- 圆角 R3 mm；如果印刷厂要求 CMYK，请他们转换，并确认淡青色和暖橙色没有偏色。

## 授权
- **代码**：[MIT](LICENSE)
- **图像与设计**：[CC BY-NC 4.0](LICENSE-ART.md)，署名 Lanni P，非商业使用
- **角色**：葛城リーリヤ © Bandai Namco Entertainment。这是粉丝的非商业同人创作，不授予任何角色相关的权利。
- **插画**：由 NovelAI 和 ChatGPT 生成，再经过手工和程序修改。
- **字体**：Yomogi、Indie Flower、Shippori Mincho、Montserrat，均为 SIL OFL 1.1，许可证全文见 `fonts/licenses/`。
- **开源库**：perfect-freehand（MIT）、opentype.js（MIT）、svg-path-properties（ISC）、Playwright（Apache-2.0）、OpenCV、NumPy、Pillow、SciPy。
