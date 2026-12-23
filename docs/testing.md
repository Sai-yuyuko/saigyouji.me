# 发布前检查

在仓库根目录使用 Node.js 22。每次发布复制下方清单，记录所用浏览器、设备和未通过的项目。

## 自动化

- [ ] 运行 `npm ci --prefix test --ignore-scripts` 安装测试依赖。
- [ ] 运行 `node scripts/release.cjs` 更新资源版本、搜索索引和离线资源清单，将生成的改动一并提交。`node scripts/release.cjs --check` 应通过。
- [ ] 运行 `node --test`，确认 AI 助手、命令面板、音游和分享卡测试通过。
- [ ] 在 [GitHub Actions](https://github.com/Sai-yuyuko/saigyouji.me/actions/workflows/test.yml) 核对本次提交的结果。

单独运行 `node --test test/ask.test.js` 可检查 AI 助手。测试使用模拟页面、虚拟计时器和固定响应，不连接验证服务或 Gemini，也不消耗提问额度。

## AI 助手

先在本地预览打开 `/#ask`。网络模拟只在本地进行，检查完后恢复网络设置。

- [ ] 切换中文、英文、日文，确认预设问题能直接回答，邮件链接可用。
- [ ] 慢速网络下出现约 20 秒的启动提示。点击取消或按 Esc 返回，问题仍在，迟到的响应不会重新打开验证界面。
- [ ] 在预览环境中模拟验证脚本加载失败。页面应提示服务不可用，能返回预设问题或发邮件。脚本和题目加载各有 25 秒上限。
- [ ] 答错或题目过期后能换一题。检查手机竖屏、横屏和键盘操作下的取消、换题和关闭按钮。
- [ ] 页面加载后将网络切至 Offline，再输入问题。确认显示断网提示，预设问答仍然可用。
- [ ] 在模拟测试中确认 AI 请求 18 秒后超时，问题可重试，发送按钮恢复。
- [ ] 确认每日额度耗尽会提示明天再来，服务临时限流提示稍后再试。异常响应不显示接口地址、堆栈或原始报错。
- [ ] 确认第 5 次回答保留并提示次数用完。模拟会话到期后，页面应提示重新验证。

## 旅人手帐存档

使用独立的测试浏览器配置，避免改动个人记录。

- [ ] 中英日界面各打开一次「管理存档」。切换语言后确认标题、结果、错误提示和返回焦点正确。
- [ ] 导出含愿望的存档，再取消愿望与成绩导出。确认第二份文件的节日备注中也没有愿望，所有文件均不含访客标识、签名凭据和来信正文。
- [ ] 换设备导入，检查初访日期、月相、累计进度、成绩与纪念碎片。确认存档不会直接授予来信访问权限。
- [ ] 同年不同短册与御神签逐项选择，取消导入不写入。覆盖恢复需勾选确认，未随文件导出的项目保留。
- [ ] 预览后在另一标签页改变记录，旧预览应拒绝写入。检查文件过大、版本不支持和存储空间不足的提示。
- [ ] 已打开管理界面后断网，检查导出、预览、合并和恢复。手机窄屏与键盘操作下确认能滚到所有控件。
- [ ] 打开清除记录，确认三项默认未选、焦点在取消、Esc 只返回管理存档。先导出不删除数据，成功清除后统计立即更新。
- [ ] 单独清除成就时来信缓存与凭据一起清除。单独清除岁时记后初遇之月不会在刷新时重建。只清成绩时流速、音量和校准保持不变。

## 终端与音游

- [ ] 输入法选词时按 Enter 不执行命令，断网时 `status` 给出错误提示。
- [ ] 输入 `play`，检查键盘和手机触控。流速预览、音量、减少特效和静音可用。
- [ ] 用有线和蓝牙耳机各测一轮。确认应用校准后刷新仍保留偏移，重置后显示未校准。
- [ ] 切到后台时音乐和判定暂停，返回后倒计时继续。校准暂停后从预备拍重来。
- [ ] 结算后刷新仍显示最佳成绩，Esc 返回终端，原先播放的背景音乐恢复。

## Network recovery and backup files (v2.2.1)

- [ ] Block a travel original while allowing thumbnails. Check the fallback, retry, switch photos rapidly and close the viewer. Only successfully displayed originals count in the journal.
- [ ] Emulate Save-Data or a 3G connection type. Check that adjacent originals and the remote Works GIF are not prefetched. Open the GIF manually.
- [ ] Interrupt music during playback and try again after reconnecting. Check the error and play button in all three languages.
- [ ] Disconnect after a live status update. Check the seasonal greeting after three minutes and refresh on reconnect or tab return.
- [ ] Test the letter with slow requests, skip the intro, retry and exit with Esc. Check a previously cached letter with the viewer already loaded.
- [ ] Import a v2.2.0 backup and a new backup. Change a value in the new file and verify rejection before preview. SHA-256 checks accidental changes only. Environments without Web Crypto export unsigned files and require HTTPS with Web Crypto to verify signed ones.

- [ ] Switch tabs before an original loads. Returning to the same open image counts it once. Closing or switching images before returning discards the pending view.
- [ ] On a fresh page, block the letter stylesheet and script separately. Check retry and return in all three languages. Stall a resource for 10 seconds, then reconnect and retry without reloading.
- [ ] Stall the backup manager script for 10 seconds and retry. Check that a slow game startup returns control to the terminal after 15 seconds.

The Node test suite checks local resource references and per-file gzip totals for direct HTML, CSS and JS. Budgets are 220 KiB for Home and 353 KiB for the original page set after deduplication (including the twelfth trilingual recipe), plus 12 KiB for the bilingual photography article and any resources unique to it. Local fonts have a separate 350 KiB budget and each moon texture has a 60 KiB budget. These figures exclude on-demand downloads and remote content.

## 首批离线资源

`assets/offline-release.json` 提供发布版本、缓存名称、可离线打开的页面、预缓存 URL 和 SHA-256 校验值。发布脚本生成 `/sw.js`。Service Worker 在独立缓存里下载并校验完整版本，等上一版打开的页面关闭后激活。页面 URL 的 `?lang=` 继续由页面读取，JS、CSS 和搜索索引按包括 `?v=` 的完整 URL 匹配。

行脚相册原图和缩略图、BGM 音频、实时状态、在线 AI 问答和来信服务按需联网。全站搜索会继续列出作品、地图和音游卡片，浏览器断网时标出这些需要联网的结果。

- [ ] 用 HTTPS 或 localhost 打开首页。等页脚显示「离线内容已就绪」，从浏览器菜单安装，然后切断网络并重新打开。
- [ ] 断网时测试首页、手帐导出、食谱图片和两篇文章。切换中英日语言，检查 `?lang=` 深层链接和搜索锚点。
- [ ] 离线搜索 `CHUNITHM`，确认结果显示「需要联网」。直接打开 `/travel.html?lang=zh` 时确认出现中文离线页，返回首页可用。
- [ ] 保留旧版页面，部署一版有修改的静态文件。在新版安装时阻断一个新资源，确认旧版离线可用。恢复网络并完成安装后，关闭此站的全部标签页，再重新打开确认新版生效。

## 手机冷启动测量

在本地预览测搜索，在可访问图片 CDN 的环境测相册。用手机或 DevTools 的移动设备模式，每轮禁用缓存、重新加载并保持同一种网络节流，分别重复三次，记录中位数、设备和节流参数。

1. 首页加载后第一次打开全站搜索，输入 `ArcSF`，等作品结果出现。`site-search:open` 记录首次打开搜索框的时间，`site-search:results` 记录输入查询到索引加载并渲染结果的时间。两段时间分别记录，排除手动输入的间隔。
2. 打开 `travel.html#pref-13`，点开东京相册第一张图片，等原图加载。`travel-album:first-original` 记录打开到原图加载完成的时间。图片失败时记录失败，缩略图回退不计作原图成功。
3. 在 DevTools 的 Performance 时间线查看 User Timing，或在当前页的控制台运行以下命令。计时只保留在当前页面内。

```js
performance.getEntriesByType("measure")
  .filter(({ name }) => /^(site-search|travel-album):/.test(name))
  .map(({ name, duration }) => [name, Math.round(duration)]);
```

自动化资源测试另外校验首次搜索的按需资源体积，搜索脚本和 JSON 索引合计上限为 90 KiB gzip。这个数字只衡量传输体积。
