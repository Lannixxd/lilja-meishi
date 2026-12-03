# 葛城リーリヤ插画：角色资料与 AI 出图提示词

这张插画放在名片**背面左侧**（见 `out/back.png` 的虚线框）。出好图后运行一条命令，就会自动抠掉背景、合成到名片上（见 README）。

---

## 1. 角色资料（出图前请先过一遍）

| 项目 | 内容 | 来源 |
|---|---|---|
| 名字 | 葛城リーリヤ / Katsuragi Lilja / 葛城莉莉娅 | 官方 |
| 年龄 / 身高 | 15 岁 / 161 cm | 攻略站转载的官方资料 |
| 生日 | 7 月 24 日（狮子座）。百合是 7/24 的诞生花 | 官方 / 萌娘百科 |
| 出身 | 瑞典。日本父亲、瑞典母亲的混血 | 官方介绍 / 萌娘百科 |
| 印象色 | `#EAFDFF`（几乎是白色的淡青色） | namu.wiki 资料表 |
| 兴趣 / 特长 | 做甜点、日本动画 / 做甜点、打游戏 | 攻略站转载的官方资料 |
| 性格 | 没有唱歌跳舞的经验，常常缺乏自信、缩成一团，但对偶像的憧憬是真心的，非常努力。挚友是紫云清夏，梦想是两个人一起站上舞台 | 官方介绍 |
| 名字的含义 | Lilja 是瑞典语的"百合" | — |

**外观要点**（下面是我对照你那张参考名片总结的，**以官方立绘为准，出图前请再核对一次**）：
- 发色：很浅的白金色 / 浅金色
- 发型：齐下巴的短波波头，刘海整齐；有一股细麻花辫从额头上方沿着头侧往后编，辫尾系着小小的深色蝴蝶结
- 眼睛：蓝色，大而柔和
- 表情：害羞、温柔的浅笑

**官方 / 参考图链接**（我这边的网络打不开这些站，没法替你下载，请自己打开存图）：
- 官方角色页：<https://gakuen.idolmaster-official.jp/idol/lilja/>
- 4Gamer 角色发表新闻（有立绘）：<https://www.4gamer.net/games/778/G077853/20240404003/>
- 萌娘百科：<https://zh.moegirl.org.cn/葛城莉莉娅>
- pixiv 百科：<https://dic.pixiv.net/a/葛城リーリヤ>

**包里附带的参考图：**
- `reference/composition_guide_1x1.png`：构图示意图（我画的粗稿，**只看构图和大小，不看画工**），可以拿来垫图或做 ControlNet 的构图参考
- `reference/layout_sketch_back.png` / `layout_sketch_mockup.png`：插画放进名片后的大致效果
- 风格参考：一张手写风格的 P 名片（交换名片时收到的参考图，未收录在仓库里）

---

## 2. 出图要求（务必遵守，合成脚本依赖这几条）

1. **画幅 1:1 正方形**，建议 2048×2048 或更大
2. **纯白背景**（#FFFFFF），不要场景、边框、文字或签名。脚本会自动抠掉人物外面的白色，人物内部的白色（脸、头发）会保留
3. **半身胸像**：肩膀被画面**底边裁掉**；头顶离上边留 6–10% 空白
4. 人物放在画面中间或略偏左，身体侧向**画面右侧**，因为名片右边有对话框 "Hej!" 和文字
5. **单色线稿**：深蓝灰墨色或纯黑都可以，像签字笔随手画的单线条；制服可以大面积涂实。纯黑线稿出图后加 `--duotone`，脚本会把它统一换成名片的墨色 `#1E2A35`

---

## 3. 提示词

### 中文（即梦 / 豆包 / 通义万相 / 可灵 / GPT 图像等）

```
极简手绘线稿插画，《学园偶像大师》葛城莉莉娅（Katsuragi Lilja）同人图。
可爱的Q版倾向头身比例但不过分低龄，半身胸像，肩膀被画面底边裁切。
很浅的白金色齐下巴短波波头，整齐的刘海，一股细麻花辫从额头上方沿头侧往后编，辫尾系着小小的深色蝴蝶结；
蓝色的大眼睛，害羞温柔的浅笑，脸颊上几道斜线腮红。深色学院制服外套，白衬衫领口。
只用深蓝灰色（#1E2A35）一种墨色，像 0.5mm 签字笔随手画的单线条，线条干净但带一点手抖感，大面积留白，外套涂实。
纯白背景，无阴影、无渐变、无网点、无文字、无边框。
正方形 1:1，人物居中略偏左，身体转向画面右侧、视线看向右边。
整体气质：高级、可爱、简约，像名片上的签名小插画。
```

### English（Midjourney / Niji / GPT-image / Gemini / Flux）

```
Minimal hand-drawn line-art illustration, fan art of Katsuragi Lilja from Gakuen iDOLM@STER.
Cute, slightly chibi proportions but elegant; bust shot, shoulders cropped by the bottom edge of the frame.
Very pale platinum-blonde chin-length bob, neat straight bangs, a thin braid running from above the forehead
back along the side of her head, tied with a tiny dark ribbon; large soft blue eyes, shy gentle smile,
a few hatched blush lines on the cheeks. Dark school-uniform jacket, white shirt collar.
Drawn with a single felt-tip pen in deep slate-navy ink (#1E2A35) only: monoline doodle strokes with a
slight hand wobble, lots of white space, jacket filled solid.
Pure white background, no shading, no gradients, no screentone, no text, no frame.
Square 1:1, character centred slightly left, body turned three-quarters toward the right, looking right.
Mood: premium, cute, minimal, like a signature doodle on a business card.
```

Midjourney 建议在末尾加：`--ar 1:1 --niji 6 --style raw --stylize 80`

### NovelAI / Stable Diffusion（Danbooru tags）

正向：
```
katsuragi lilja, gakuen idolmaster, 1girl, solo, upper body, portrait, cropped torso,
short hair, bob cut, platinum blonde hair, braid, side braid, hair ribbon, black ribbon, blunt bangs,
blue eyes, shy, light smile, blush, school uniform, dark jacket, white collar,
looking to the side, three-quarter view, facing right,
monochrome, lineart, sketch, minimalist, chibi, white background, simple background, flat, no shading
```
负向：
```
lowres, bad anatomy, bad hands, extra fingers, multiple girls, color, colorful, shading, gradient,
screentone, halftone, realistic, 3d, text, signature, watermark, logo, frame, border, background scenery
```

---

## 4. 出图小技巧

- 支持参考图的模型（GPT 图像、即梦、Midjourney `--cref` 等）：**官方立绘作角色参考 + `composition_guide_1x1.png` 作构图参考 + 你那张参考名片作风格参考**，三张一起喂，效果最稳
- 如果线条太细，打印出来会发灰：让它"线条再粗一点 / bolder lines"。印出来大约 4.7 cm 高，线宽相当于原图 2048px 的 6–8px 比较合适
- 如果背景不是纯白（偏灰、有纸纹），抠图会残留。让它重出一张"pure white background"，或先自己把背景调成纯白
- 想要一点颜色：只给眼睛、蝴蝶结加淡青色就够了，**不要加 `--duotone`**，否则会被转成单色

---

## 5. 第二轮：在线稿 v1 上做风格化（星空内层发色 + 流沙星尘 + 低调闪耀）

基于 `art/lilja_v1.png`，用 **ChatGPT 生图**（上传图片后编辑）。

### 改法
1. **星空只放在头发内层**，也就是インナーカラー挑染的位置：脖子后面、耳后、发尾内侧露出来的那一层。外层头发保持白色线稿。白色外层配深色星空内层，对比最高级，也和正面黑条上的白虚线呼应。
2. **配色锁死**：藏青 `#1E2A35`（名片墨色）→ 雾蓝 → 淡青 `#9FD6E3`，加一点和领结呼应的薰衣草灰。不要紫粉色的彩虹星云。
3. **流沙放在画面左边**，从后脑勺发尾流出，往左下方飘。右边是名片的 Hej! 和文字，流沙放右边会打架。
4. **闪耀要低调**：眼睛里各加一个四角星高光，周围点 3–5 个 ✦，和名片上的闪光是同一个形状。
5. **控制噪点**："流沙"表现的是流动的形状，不是沙子颗粒质感。颗粒总数限制在 30–50 颗，渐变要平滑。

### ChatGPT 的特点和对策
- **没有负面提示词栏**：要避免的东西直接写在提示词最后的"请避免"里
- **每次会重新生成整张图**，脸和线稿容易变：提示词第一句先锁住人物；如果变了，用下面的修正句
- **容易偏黄、带颗粒**：提示词里写明纯白 `#FFFFFF`、不要偏黄、不要纸纹和颗粒
- **适合多轮对话修改**：先出一版，然后在同一个对话里用一句话微调，比每次重写整段提示词稳
- 如果你的 ChatGPT 能在图上**框选区域编辑**（用画笔涂出一块，只改那一块），推荐分三步：先涂内层头发，只发第 1 条；再涂左边空白，发第 2 条；最后发第 3 条。脸完全不会变，噪点也最少

### 提示词（上传 lilja_v1.png 后粘贴）
```
请编辑我上传的这张图。人物要和原图完全一致：线稿、脸、五官、表情、发型轮廓、制服、构图、画幅（1:1 正方形）都不要改，背景保持纯白。只在原图上增加下面三处：

1. 内层星空发色：只把波波头"内层"的头发——脖子后面、耳朵后面、发尾内侧露出来的那一层——填成夜空星河，像インナーカラー挑染。颜色从深藏青（#1E2A35）渐变到雾蓝，再到发尾的淡青（#9FD6E3），带一点点和领结一样的淡薰衣草灰；里面有一条细细的银河带和十几颗清晰的小星星。外层头发保持白色线稿，不要上色。

2. 流沙星尘：从她后脑勺那一侧（画面左边）的发尾，流出一缕像沙漏里流沙一样的星尘，柔和的 S 形往左下方飘，越往外越细、越稀，最后散成几颗小星星。总共大约 30–50 颗颗粒，大小有变化，颜色用藏青、雾蓝、淡青。

3. 低调的偶像闪光：两只眼睛里各加一个小小的四角星高光；画面里再点 3–5 个四角星闪光 ✦（一个稍大，其余很小），放在星空头发和流沙旁边。

画风：干净的赛璐璐平涂 + 平滑渐变，星星都是清晰、数得清的点，整体克制、通透、高级、可爱。
请避免：噪点、颗粒感、胶片颗粒、沙子质感、闪粉、密集的碎星点、杂乱纹理、网点、发光光晕、镜头光斑、散景；不要偏黄或暖色调，不要纸张纹理；背景纯白 #FFFFFF，不加背景元素和文字。
```

### 修正句（在同一个对话里接着发）
| 问题 | 发这句 |
|---|---|
| 脸或线稿变了 | 人物的脸和线稿要和我上传的原图一模一样，只保留新增的星空、星尘和闪光，重新生成。 |
| 星空跑到外层头发上 | 外层头发恢复成白色线稿，星空只留在内层（脖子后和耳后露出来的部分）。 |
| 点太多、画面太脏 | 星点和颗粒数量减半，渐变更平滑，去掉所有噪点和颗粒质感。 |
| 背景偏黄或有纹理 | 背景改成纯白 #FFFFFF，去掉偏黄色调和纸张纹理，其它不变。 |
| 闪耀感不够 | 眼睛里的四角星高光再明显一点，其它不变。 |
| 星空太暗太重 | 星空内层整体提亮一档，发尾多一些淡青色，其它不变。 |

### 合成
```bash
node build.cjs --art art/lilja_v2.png     # 不要加 --duotone，否则星空的颜色会被转成单色
```

---

## 6. 第三轮：极简手写简笔画 + 星空剪影（当前方向）

### 设计思路
- **剪影**：头发画成一整块平涂的剪影，里面填星空。白色的脸和深色的星空头发一对比，剪影感就有了。角色辨识度全靠外轮廓：齐下巴波波头、侧面拧起往后扎的小辫、小蝴蝶结、呆毛
- **侧脸、朝右、微微抬头约 15°**：侧脸是剪影最好读的角度，朝右正好看向名片上的 Hej! 对话框
- **表情：睁眼仰望、带一点浅笑**。剪影里情绪主要靠"抬头的角度"来表达。抬头看星星就是"憧憬"，正好对应莉莉娅的核心设定：她对偶像的憧憬是真心的。睁眼加星星高光比闭眼更可爱，也和 Hej! 呼应。备选：闭眼微笑，像在许愿
- **简笔**：一条线勾侧脸，头发里不画发丝，衣服只保留领子的色块

### 用法
**开一个新对话**，避免沿用上一版的画风，上传：
1. `art/lilja_v1.png`：角色参考
2. （可选）那张手写风格的参考名片：简笔侧脸的画风参考

### 提示词
```
请参考我上传的图，只提取角色特征（发型、小辫、蝴蝶结、制服），不要沿用它的画风和细节，完全重新画一张新的插画。（如果上传了第二张名片图：画风参考它背面那种简笔侧脸，但不要照抄。）

【画面】极简、可爱的手写简笔画，像用签字笔随手画在名片上的小涂鸦。正方形 1:1，纯白背景。女孩的侧脸胸像，朝向画面右边，微微抬头约 15°，像在仰望星空；人物在画面中间略偏左，肩膀被画面底边裁掉，头顶留一点空白。

【剪影 + 星空】头发画成一整块干净的剪影：齐下巴的短波波头，侧面一股拧起来往后扎的小辫子，系着一个小小的深色蝴蝶结，头顶一根小呆毛。整块头发剪影里面填成夜空：深藏青 #1E2A35 为底，发尾渐变到雾蓝和一点淡青 #9FD6E3，里面只有一条细细的银河和十来颗清晰的小星星。头发里不要画发丝细节，最多留两三条细白线表现发流。

【脸和身体】脸、脖子、衬衫是白色，只用一条流畅的手写线条勾出侧脸轮廓（额头、小小的鼻子、嘴唇、下巴）。侧面一只大眼睛，睁开、看向右上方，眼里一个小小的四角星高光；嘴角轻轻上扬的浅笑，脸颊一小抹淡粉腮红。水手服领子是一整块藏青色平涂，领口一个淡薰衣草色的小蝴蝶结。

【星尘与闪光】从后脑勺的发尾（画面左边）飘出一小串星尘，像沙漏流沙一样往左下方散开，十几颗点、由大到小；画面里再点缀 2–3 个四角星闪光 ✦。

【风格】线条少而干净，单一粗细的深藏青色手写线，稍带一点手抖感；大面积留白；平涂，没有阴影、没有排线、没有网点。只用藏青、雾蓝、淡青、淡薰衣草、淡粉和白色。
请避免：复杂发丝、写实五官、厚涂、渐变阴影、噪点、颗粒感、胶片颗粒、闪粉、密集碎星点、杂乱纹理、发光光晕、镜头光斑；不要偏黄或暖色调，不要纸张纹理；背景纯白 #FFFFFF，不加背景元素和文字。
```

### 修正句
| 问题 | 发这句 |
|---|---|
| 还是太复杂 | 再简化一半：去掉所有发丝和衣服褶皱，只保留外轮廓、眼睛、领子色块和星空。 |
| 剪影感不够 | 头发改成一整块平涂的星空剪影，不要画发丝线条，边缘干净利落。 |
| 不是正侧面 | 改成完全的正侧面，朝向画面右边，其它不变。 |
| 星星太多太花 | 星星减半，只保留十颗左右清晰的，银河再细一点。 |
| 不够可爱 | 头身更 Q 一点，眼睛再大一点，鼻子更小，其它不变。 |
| 想换表情 | 改成闭着眼睛、嘴角微笑，像在许愿，其它不变。 |
| 背景偏黄 | 背景改成纯白 #FFFFFF，去掉偏黄色调和纸张纹理，其它不变。 |

合成方式同上：`node build.cjs --art art/lilja_v3.png`（不加 `--duotone`）。

---

## 7. 当前方案：人物 = 学马仕立绘感，星空 = 她身后的影子（推荐）

v3 的问题：头发涂成深色，莉莉娅最有辨识度的白金发没了；头身被 Q 化，学马仕的感觉也没了。

现在的做法是分工：
- **人物交给 ChatGPT**：在 v1 的基础上做减法、调表情，**不加任何星空**
- **星空交给代码**：`tools/starshadow.py` 把人物的剪影往左上偏移，生成"星空影子"，再加银河、四角星和往下飘的流沙星尘。星空是代码画的，所以一定干净，不会有噪点

效果见 `art/lilja_v1_starshadow.png` 和当前的 `out/mockup.png`（用 v1 直接做的）。

### 表情选择
**害羞、带着憧憬的浅笑，眼睛微微抬起看向右上方**。害羞是莉莉娅的底色，憧憬是她的核心，眼神朝右上也正好对着名片上的 Hej!。

### ChatGPT 提示词（上传 lilja_v1.png）
```
请编辑我上传的这张图，让它更精致、更有《学园偶像大师》官方立绘的感觉，但不要变成Q版：
- 保持原图的头身比例、脸型、发型、侧面半扎的小辫、制服、构图和 1:1 画幅不变；头发依然是白金色，线稿里保持白色、不要涂深色。
- 线条做减法：头发里的发丝线减少一半，只保留主要的发束走向；衣服褶皱只留最必要的几条；外轮廓线稍粗、内部线稍细，干净利落。
- 表情：害羞但带着憧憬的浅笑——嘴角轻轻上扬，眼睛微微抬起看向右上方，眉毛带一点点不安的弧度；保留学马仕那种细腻的眼睛，每只眼睛加一颗小小的四角星形高光；脸颊淡淡的腮红。
- 只用深藏青色 #1E2A35 的线条和原图已有的配色（藏青色披肩、淡薰衣草色领结）；不要加星空、星星、光效或任何背景元素。
- 背景纯白 #FFFFFF；不要偏黄、不要纸纹、不要噪点和颗粒。
```

### 修正句
| 问题 | 发这句 |
|---|---|
| 变 Q 了 | 恢复原图的头身比例和脸型，不要 Q 版化，其它修改保留。 |
| 还是太复杂 | 头发的发丝线再减少一半，其它不变。 |
| 表情不对 | 表情改回害羞的浅笑：嘴角只轻轻上扬一点点，眼睛看向右上方。 |
| 加了星星或背景 | 去掉所有星星、光效和背景，背景纯白。 |

### 出图后
```bash
pip install pillow numpy scipy                    # 第一次用才需要
python3 tools/starshadow.py art/lilja_v4.png art/lilja_v4_star.png
node build.cjs --art art/lilja_v4_star.png --no-blob
```
可调参数：`--dx/--dy` 控制影子偏移（默认往左上约 4%/2.4%），`--seed` 换一组星星的位置。

---

## 8. 第二款深色背面：许愿 · 头发化成星星（进行中）

当前版本先保留（`out/`）。这一款要让人物本身变成设计语言：人物从实到虚，转场成星空。

### 设计要点
- **反白手绘**：人物用白色线条画在深藏青夜空上，和现在的背面是同一套语言（深色 + 白色重点）。只有脸、手和刘海"被照亮"，身体只留白色细线轮廓，慢慢隐进夜色。打光本身就是一种神圣感
- **转场**：头发从前到后由实到虚。刘海是完整的发丝，往后变成断开的线，再变成星点，最后化成一缕升起的星河。几根发丝末端用星座连线连着星星
- **许愿**：闭眼，微微仰头，双手合拢捧着一颗小星星。这颗星是全画最亮的一点
- **一个让人一惊的设计元素**：她头后有一个很细的手绘圆环，像月轮也像轨道。圆环在左上方断开，星河正好从断口飘出去

### 用法
新开一个对话，上传：
1. `art/lilja_v1.png`：角色特征参考
2. `out/back.png`：配色和手绘质感参考

背景用纯色 `#1B2530`。合成时我会做"去色转透明"处理，让夜空和名片底色无缝融合，所以颜色差一点也没关系，但一定要是纯色平涂。

### 提示词
```
请参考我上传的图片：第一张只用来提取角色特征（莉莉娅的白金色齐下巴波波头、侧面拧起往后扎的小辫和小蝴蝶结、学院制服的领子和领结），第二张是名片背面，用来参考配色和手绘质感。不要沿用第一张的画风，重新画一张新的插画。

【主题】许愿的莉莉娅，神圣、安静、带一点点可爱。人和星空融为一体。

【构图】正方形 1:1。半身像，人物在画面中间略偏左，身体朝向画面右边，脸微微仰起，肩膀被画面底边裁掉，头顶上方留出空间。

【人物】保持《学园偶像大师》立绘的头身比例和脸型，不要Q版。闭着眼睛，睫毛细长，嘴角带着很轻的微笑，脸颊有淡淡的腮红。双手在下巴前轻轻合拢，掌心里捧着一颗小小的、发着微光的星星，这是整张画最亮的一点。

【画法：反白手绘】背景是纯色的深藏青夜空 #1B2530，均匀平涂，不要渐变、不要暗角、不要纹理。人物用白色和淡青色（#EAFDFF）的手绘线条画在夜空上，线条有粗细变化，像用白色墨水笔画的。只有脸、双手和脸周围的刘海用极淡的白色平涂"被照亮"；身体和制服只用白色细线勾出轮廓，里面保持和背景一样的深藏青，像慢慢隐入夜色。

【转场：头发化成星星】头发从前往后有一个渐变：脸旁边的刘海是完整、干净的发丝线条；越往后脑勺和发尾，线条越断开、越稀疏，先变成一段一段的短线，再变成一颗颗小星星和星点，最后化成一缕向左上方升起的星河，飘散进夜空里。有几根发丝的末端用极细的线连着几颗星，像星座连线。

【一点设计感】在她头部后方，画一个很细的白色手绘圆环，像月轮也像轨道。圆环在左上方断开一个口子，头发化成的星河正好从断口飘出去。

【星星】都是手绘的：两笔交叉画出的小十字星，加上随手点的小圆点。大小有层次，数量克制，大概四五十颗，越往外越稀。

【风格】整体安静、神圣、高级，像夜空中的白色手绘插画。只用深藏青、白色、淡青，再加极少量的 #9FD6E3。
请避免：噪点、颗粒感、胶片颗粒、闪粉、密集的碎星点、杂乱纹理、大面积发光、光晕、镜头光斑、散景、写实厚涂、渐变背景、暗角、偏黄或暖色调、文字和水印。
```

### 修正句
| 问题 | 发这句 |
|---|---|
| 背景不是纯色 | 背景改成纯色深藏青 #1B2530，均匀平涂，去掉渐变、暗角和纹理，其它不变。 |
| 人物太实、太亮 | 身体和制服只保留白色细线轮廓，里面和背景同色；只有脸、手和刘海被照亮，其它不变。 |
| 转场不明显 | 后脑勺和发尾更多地化成星星，那部分的发丝线条再少一半，星河再长一点，其它不变。 |
| 星星太多太花 | 星星数量减半，只保留清晰的十字星和小圆点，越往外越稀，其它不变。 |
| 有光晕、发光 | 去掉所有光晕和发光效果，只保留线条和平涂，掌心那颗星也只用线条画，其它不变。 |
| 变 Q 了 | 恢复学马仕立绘的头身比例和脸型，不要 Q 版，其它不变。 |
| 圆环太实、太像光环 | 圆环再细一点，像用白笔轻轻画的一圈，断口再大一点，其它不变。 |

---

## 9. 许愿 × 星河带（NovelAI 版，参考明日方舟「夕」的横幅构图）

### 从参考图里拿什么
- **一条巨大的弧形带子，边缘是利落的几何曲线，里面装着另一个世界**：夕的带子里是水墨山水，莉莉娅的是银河
- **人物破框**：她后脑勺的头发流出来，就变成了这条星河带，像是星河从她身上长出来
- **飞溅**：墨点换成星尘，从带子末端飞溅出去
- **带子从她胸前横过，遮住下半身**：制服细节太多的问题也顺带解决了

版式见 `reference/wish_layout_guide_left.png`（当前方案）：她在左侧，低头朝右；星河带从后脑勺流出，绕到她身前，再向右上方扫过去，末端散成星尘；带子里有纸飞机和飞机云（「白線」）；弧线围出来的空白（右侧）里放手写的 Lilja / 07.24；头后是细圆环。
人物放右边、朝左的镜像版是 `wish_layout_guide_right.png`，提示词里把 `facing right` 换成 `facing left` 即可。

### 设置
| 项目 | 值 |
|---|---|
| 模型 | NAI Diffusion Full（V4.5 / V5） |
| 尺寸 | 1280 × 768（横版，接近名片比例，在 NovelAI 会员的免费额度内） |
| Steps / Guidance | 28 / 5.5（5–6 之间调） |
| Sampler | Euler Ancestral，noise schedule 默认 |
| img2img（锁构图） | 底图 `reference/wish_img2img_base_left.png`，Strength 0.75–0.85（越低越贴底图），Noise 0 |
| 角色参考（有的话） | 放一张莉莉娅官方立绘 |

建议先不用底图，纯文字出 4 张看看；构图跑偏了再上底图。朝向反了不用重出，发我直接水平翻转。

### Base Prompt
```
1girl, solo, gakuen idolmaster, upper body, from side, profile, looking down, dark background, navy background, simple background, negative space,
a huge crescent-shaped band of starry night sky sweeps across the image in a large arc, the band flows out of her hair, 1.3::galaxy hair::, starry hair, hair turning into the milky way, milky way, starry sky, constellation, stardust, sparkle, tiny paper airplane, contrail,
the band passes in front of her chest and hides her lower body, sharp curved edges, graphic design, poster, minimalist, limited palette, blue theme, white, pale cyan, high contrast, clean lineart, 1.2::flat color::, soft shading,
very aesthetic, masterpiece, no text
```

### Character Prompt（角色 1，位置放在中间偏左）
```
girl, katsuragi lilja, platinum blonde hair, short hair, bob cut, blunt bangs, braid, hair ribbon, 1.2::closed eyes::, 1.2::head down::, facing right, gentle smile, light blush, praying, own hands together, holding a small star near her chin, school uniform, sailor collar, neck ribbon
```

### Undesired Content
```
lowres, worst quality, bad anatomy, bad hands, extra fingers, fewer digits, multiple girls, multiple views, text, signature, watermark, logo, frame, border, open eyes, looking at viewer, lens flare, bokeh, chromatic aberration, film grain, noise, jpeg artifacts, dithering, glitter, cluttered, busy background, gradient background, realistic, 3d, photorealistic, blurry, colorful, rainbow, pink theme, purple theme, red theme
```

### 调整
| 问题 | 怎么改 |
|---|---|
| 不像莉莉娅 | 把 `katsuragi lilja` 改成 `1.3::katsuragi lilja::`，或者加角色参考图 |
| 带子没出来、只是普通星空背景 | 用 img2img 底图，Strength 调到 0.75 |
| 画面太碎、噪点多 | `flat color` 调到 1.3，UC 里加 `intricate details, detailed background` |
| 人物太大、没有带子的空间 | Base 里加 `wide shot, small figure`，或者把 Strength 调低一点 |
| 带子颜色太花 | UC 里加 `nebula, purple`，Base 里的 `blue theme` 调到 1.2 |

出图后发我：我来加手写的 Lilja / 07.24、手绘星星，需要的话再补纸飞机和白线。

---

## 10. 编发解开，化作银河（NovelAI v1 之后的改法）

`art/lilja_nai_v1.png` 里的人物已经很像了，问题出在银河：
1. 带子从胸口、手臂处凭空出现，和头发没有关系，看起来像披肩或滤镜
2. 人物是动画赛璐璐画法，带子却是照片质感的星空，画风不统一，密集的小星点也是噪点来源
3. 直直一条，没有弧度，画面不流动
4. 银河没有照亮她，两个图层像各画各的

**改法：她最有辨识度的后脑勺编发在这里解开，发丝变成光丝，再化成银河，往身后（右侧）以柔和的 S 形流出画面。** 蓝色发带顺着银河边缘飘，银河给她的头发和后背打一圈淡青色轮廓光。银河只画柔和的星云渐变，不要密集星点。星星、白线、纸飞机由我在名片上手绘添加。

示意图：`reference/braid_galaxy_plan.png`

### 做法 A（推荐）：在这张图上局部重绘
人物已经对了，只重画银河：
1. NovelAI 上传 `lilja_nai_v1.png`，进入 Inpaint
2. 用笔刷涂两块：示意图里红色斜线的旧带子（包括压在衣服上的部分），加上从后脑勺编发往右到画面边缘的那片区域（新银河要走的路线）
3. 用下面的提示词，出 4 张挑

### 做法 B：整张重新生成
用同一套提示词，尺寸 1216×832 或 1280×768。

### Base Prompt
```
1girl, solo, gakuen idolmaster, upper body, from side, profile, facing left, head down, closed eyes, dark background, navy background, simple background, negative space,
her braid unravels at the back of her head and turns into a flowing stream of night sky, 1.3::galaxy hair::, hair turning into the milky way, the strands of the braid become threads of light, the stream flows behind her to the right in a gentle s-curve, widening as it goes and leaving the frame, her blue hair ribbon floats along the edge of the stream,
nebula, soft milky way glow, deep blue and pale cyan, smooth gradient, painted sky,
rim light, pale cyan rim light on her hair and back, blue tinted shadows,
anime coloring, cel shading, clean lineart, graphic design, poster, limited palette, blue theme,
very aesthetic, masterpiece, no text
```

### Character Prompt
```
girl, katsuragi lilja, platinum blonde hair, short hair, bob cut, blunt bangs, braid, blue hair ribbon, closed eyes, head down, facing left, gentle smile, light blush, praying, own hands together, hands near face, school uniform, neck ribbon
```

### Undesired Content
```
paper airplane, airplane, contrail, star (symbol), sparkle, many stars, starfield, photorealistic, realistic space, photo background, film grain, noise, jpeg artifacts, dithering, glitter, lens flare, bokeh, straight band, scarf, sash, cape, band across body,
lowres, worst quality, bad anatomy, bad hands, extra fingers, multiple girls, text, signature, watermark, frame, border, open eyes, looking at viewer, colorful, rainbow, pink theme, purple theme
```

### 调整
| 问题 | 怎么改 |
|---|---|
| 银河和编发没连上 | `galaxy hair` 调到 1.5，Inpaint 时把编发本身也涂进去 |
| 银河太亮、抢了人物 | Base 里加 `dim nebula`，`soft milky way glow` 降到 0.8 |
| 银河又变成照片质感 | Base 里 `painted sky, anime style background` 调到 1.2 |
| 轮廓光太强 | `rim light` 降到 0.7 |

---

## 11. 方案 B：头发里藏着夜空（インナーカラー + 发梢粒子化）

头发形状完全不变。风把发尾轻轻掀起，露出**内层是星空**；最外面一圈发梢碎成细小的光粒，只飘出很短一段，散进她脑后一团淡淡的星云。这样不会出现"拖着一条马尾"的问题。

关键标签：`colored inner hair`（Danbooru 上インナーカラー的标准标签，模型很熟），比"头发变成银河"这种说法可靠得多。

### 做法
- **局部重绘（推荐，在上一张图上改）**：涂掉那条马尾银河、编发末端，以及她后半边头发（耳朵往后到发尾、后颈那一圈），再往脑后多涂一片给星云和光粒留位置。脸和刘海不要涂。Guidance 6–6.5，有重绘强度的话开 0.9–1.0
- **整张重新生成**：1216×832，同一套提示词，一次出 4–8 张

### Character Prompt
```
girl, katsuragi lilja, platinum blonde hair, short hair, bob cut, blunt bangs, short braid, blue hair ribbon, 1.4::colored inner hair::, 1.3::the inner layer of her hair is a starry night sky::, deep blue inner hair, wind lifting her hair slightly, showing the inside of her hair, the tips of her hair dissolve into tiny light particles, closed eyes, head down, facing left, gentle smile, light blush, praying, own hands together, school uniform, neck ribbon
```

### Base Prompt
```
1girl, solo, gakuen idolmaster, upper body, from side, profile, facing left, head down, closed eyes, wind, 1.1::floating hair::, dark background, navy background, simple background, negative space,
a faint soft nebula behind her head, a few light particles drifting backward a short distance and fading into the nebula, smooth gradient, painted sky,
pale cyan rim light on her hair, anime coloring, cel shading, clean lineart, limited palette, blue theme, minimalist,
very aesthetic, masterpiece, no text
```

### Undesired Content
```
long hair, very long hair, ponytail, long braid, hair extensions, trail, galaxy band, scarf, sash, black hair, paper airplane, airplane, contrail, star (symbol), sparkle, many stars, glitter, starfield, photorealistic, realistic space, film grain, noise, jpeg artifacts, dithering, lens flare, bokeh,
lowres, worst quality, bad anatomy, bad hands, extra fingers, multiple girls, text, signature, watermark, frame, border, open eyes, looking at viewer, colorful, rainbow, pink theme, purple theme
```

### 调整
| 问题 | 怎么改 |
|---|---|
| 看不到内层星空 | `floating hair` 提到 1.3，再加 `1.2::hair lifted by wind::` |
| 整头都变蓝了 | `colored inner hair` 降到 1.2，加 `1.3::platinum blonde hair::` |
| 光粒太多、太碎 | 把 `a few light particles` 改成 `0.8::light particles::`，UC 里加 `dust` |
| 光粒飘太远，又成了尾巴 | Base 里加 `short distance`，UC 里的 `trail` 提到 1.3 |
| 星云太亮、抢人物 | 把 `faint soft nebula` 改成 `0.7::nebula::` |

---

## 12. 方案 B 第二步：光感更强 + 披风变星河

`art/lilja_nai_b1.png` 的基础上继续改。

- **披风变星河**：披风本来就是藏青色，和夜空同一个色系，变成星空很自然。这样就是"内层头发 → 披风 → 夜空背景"一路连起来，她像穿着夜空。注意不要抢脸：披风内部偏暗、星星稀疏，只在后摆边缘最亮，并且后摆边缘要化进背景，不要有硬边
- **光感三层**：① 逆光 / 轮廓光（银河当光源，头发边缘和后背打淡青色亮边）② 合拢的双手之间透出柔光，从下方轻轻照亮她的脸（许愿的光，神圣感最强的来源）③ 发梢飘出的光粒带一点发光。光的颜色保持淡青 / 白色，不要暖色

### 做法：分两步
1. **Inpaint 披风**：涂披风整块，再往后摆外面多涂一片，给它化进夜空留空间。用下面的提示词
2. **img2img 加光**：拿第 1 步的结果整张 img2img，Strength 0.35–0.45（低一点人物不会变），提示词不变。光感不够就调到 0.5

Guidance 6–6.5。

### Character Prompt
```
girl, katsuragi lilja, platinum blonde hair, short hair, bob cut, blunt bangs, short braid, blue hair ribbon, 1.3::colored inner hair::, the inner layer of her hair is a starry night sky, wind lifting her hair slightly, the tips of her hair dissolve into glowing light particles, closed eyes, head down, facing left, gentle smile, light blush, praying, own hands together, 1.3::soft light glowing between her hands::, her face softly lit from below, school uniform, neck ribbon, 1.4::her sailor collar cape is a starry night sky::, the back edge of the cape dissolves into the night
```

### Base Prompt
```
1girl, solo, gakuen idolmaster, upper body, from side, profile, facing left, head down, closed eyes, wind, floating hair, dark background, navy background, simple background, negative space,
1.3::backlighting::, 1.3::rim light::, pale cyan rim light on her hair and back, glowing hair edges, soft glow, light particles, faint nebula behind her, the cape flows into the night sky, smooth gradient, painted sky,
anime coloring, cel shading, clean lineart, limited palette, blue theme, cool lighting, minimalist,
very aesthetic, masterpiece, no text
```

### Undesired Content
```
long hair, very long hair, ponytail, long braid, trail, galaxy band, scarf, black hair, warm lighting, orange light, yellow light, lens flare, overexposed, washed out, haze, heavy bloom, chromatic aberration, paper airplane, airplane, contrail, star (symbol), sparkle, many stars, glitter, starfield, photorealistic, realistic space, film grain, noise, jpeg artifacts, dithering, bokeh,
lowres, worst quality, bad anatomy, bad hands, extra fingers, multiple girls, text, signature, watermark, frame, border, open eyes, looking at viewer, colorful, rainbow, pink theme, purple theme
```

### 调整
| 问题 | 怎么改 |
|---|---|
| 披风太亮、抢脸 | 加 `dark starry cape`，把 `her sailor collar cape is a starry night sky` 降到 1.2 |
| 披风还是普通布料 | 提到 1.5，并加 `starry sky print` |
| 光太糊、整体发白 | UC 里的 `heavy bloom, washed out` 提到 1.3，img2img Strength 降到 0.35 |
| 手里的光不明显 | `soft light glowing between her hands` 提到 1.5 |
| 脸变了 | img2img Strength 降到 0.3 |

---

## 13. 单色强对比线稿（完整提示词）

画面目标：只有暗（夜）和亮（光）两种值。脸、手、被照亮的头发是白底细线；披风、内层头发、背光面直接融进夜色。星星、白线、纸飞机由我手绘添加，所以出图时一律不要。出来的是灰阶也没关系，我会统一转成藏青 + 白。

### 设置
| 项目 | 值 |
|---|---|
| 模型 | NAI Diffusion Full |
| 尺寸 | 1216 × 832 |
| Steps / Guidance | 28 / 6 |
| Sampler | Euler Ancestral |
| img2img（推荐） | 底图 `art/lilja_nai_b1.png`，Strength 0.6（0.5 更像原图，0.7 单色风格更彻底），Noise 0 |

### Base Prompt
```
1girl, solo, gakuen idolmaster, upper body, from side, profile, facing left, head down, closed eyes, dark background, simple background, negative space,
1.4::monochrome::, 1.2::blue theme::, limited palette, two-tone, 1.3::high contrast::, 1.2::lineart::, clean lineart, thin lines, 1.2::flat color::, no shading, minimalist, graphic design, poster,
1.2::strong backlighting::, rim light, white outline on her hair and shoulder, the shadow side of her body merges into the dark background, her sailor collar cape is solid dark and blends into the night, the inner layer of her hair is dark like the night sky, soft white light glowing between her hands, a few light particles drifting from her hair tips,
very aesthetic, masterpiece, no text
```

### Character Prompt
```
girl, katsuragi lilja, white hair, short hair, bob cut, blunt bangs, short braid, hair ribbon, closed eyes, head down, facing left, gentle smile, praying, own hands together, school uniform, sailor collar, neck ribbon
```

### Undesired Content
```
screentone, halftone, hatching, crosshatching, greyscale shading, gradient, soft shading, sketch, rough lines, messy lines, thick lines, colorful, multicolored,
star (symbol), sparkle, many stars, starfield, paper airplane, airplane, contrail, glitter, noise, film grain, jpeg artifacts, dithering, lens flare, bokeh, heavy bloom,
long hair, very long hair, ponytail, long braid,
lowres, worst quality, bad anatomy, bad hands, extra fingers, multiple girls, text, signature, watermark, frame, border, open eyes, looking at viewer, realistic, 3d
```

### 调整
| 问题 | 怎么改 |
|---|---|
| 出现漫画网点 | UC 里写成 `1.4::screentone, halftone::` |
| 灰色太多、不够"两色" | `flat color` 和 `no shading` 都提到 1.4 |
| 线太粗或太乱 | 写成 `1.3::thin lines::`，UC 里的 `thick lines` 提到 1.2 |
| 人整个变成黑剪影 | `strong backlighting` 降到 1.0，Character Prompt 里加 `1.2::white skin::` |
| 脸或姿势变了 | img2img Strength 降到 0.5 |
| 光不够亮 | `soft white light glowing between her hands` 提到 1.3 |
