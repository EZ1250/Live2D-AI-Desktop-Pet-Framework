# PetMouse.exe（鼠标 / 键盘注入助手）

桌宠的「电脑操控」工具靠它做鼠标移动/点击、滚轮、键盘按键与文字输入。

- 命令：
  - `move <x> <y>`：移动鼠标（物理像素）
  - `moveclick <x> <y>` / `moverightclick <x> <y>`：移动后左键/右键点击
  - `doubleclick`：双击
  - `scroll <x> <y> <delta> <h|v>`：滚轮
  - `key <combo>`：组合键，`+` 连接（`ctrl+a`、`alt+tab`、`enter`、`f5`）；
    **只给修饰键也会点按一次**（例如 `key win` 打开开始菜单 → 配合 `text` 输入程序名 → `enter` 启动程序）
  - `text <base64>`：把文字写入当前焦点（走剪贴板 + Ctrl+V；部分目标不接受粘贴时用 `typeuni`）
  - `typeuni <base64>`：逐字符 Unicode 注入（SendInput）——按真键盘输入，Chromium/Electron 输入框也能进字；
    被 UIPI/安全策略拦截时以非 0 退出并说明原因（不会"假成功"）
  - `is-editable`：输出 1/0，表示当前焦点是否是可编辑控件
- 构建（Windows .NET Framework 自带 csc 即可，需要 WPF 的 UIAutomation 引用）：
  ```
  csc /nologo /target:exe /optimize+ /out:PetMouse.exe PetMouse.cs ^
      /r:System.Windows.Forms.dll /r:System.Drawing.dll ^
      /r:"%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\WPF\UIAutomationClient.dll" ^
      /r:"%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\WPF\UIAutomationTypes.dll"
  ```
