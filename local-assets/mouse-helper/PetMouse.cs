using System;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows.Automation;
using System.Windows.Forms;

class PetMouse
{
    [DllImport("user32.dll", SetLastError = true)]
    static extern bool SetCursorPos(int x, int y);

    [DllImport("user32.dll")]
    static extern bool SetProcessDpiAwarenessContext(IntPtr value);

    [DllImport("user32.dll")]
    static extern void mouse_event(uint dwFlags, uint dx, uint dy, uint dwData, UIntPtr dwExtraInfo);


    // SendInput：键盘注入（尤其 Unicode 逐字符输入）必须用它——keybd_event 不支持 KEYEVENTF_UNICODE，
    // 用它发中文/文本会"命令成功但一个字都没进去"。
    [StructLayout(LayoutKind.Sequential)]
    struct MOUSEINPUT
    {
        public int dx;
        public int dy;
        public uint mouseData;
        public uint dwFlags;
        public uint time;
        public IntPtr dwExtraInfo;
    }

    [StructLayout(LayoutKind.Sequential)]
    struct KEYBDINPUT
    {
        public ushort wVk;
        public ushort wScan;
        public uint dwFlags;
        public uint time;
        public IntPtr dwExtraInfo;
    }

    [StructLayout(LayoutKind.Sequential)]
    struct HARDWAREINPUT
    {
        public uint uMsg;
        public ushort wParamL;
        public ushort wParamH;
    }

    [StructLayout(LayoutKind.Explicit)]
    struct INPUTUNION
    {
        [FieldOffset(0)] public MOUSEINPUT mi;
        [FieldOffset(0)] public KEYBDINPUT ki;
        [FieldOffset(0)] public HARDWAREINPUT hi;
    }

    [StructLayout(LayoutKind.Sequential)]
    struct INPUT
    {
        public uint type;
        public INPUTUNION u;
    }

    [DllImport("user32.dll", SetLastError = true)]
    static extern uint SendInput(uint nInputs, INPUT[] pInputs, int cbSize);

    const uint INPUT_KEYBOARD = 1;
    static INPUT KeyInput(ushort vk, ushort scan, uint flags)
    {
        var input = new INPUT();
        input.type = INPUT_KEYBOARD;
        input.u.ki.wVk = vk;
        input.u.ki.wScan = scan;
        input.u.ki.dwFlags = flags;
        return input;
    }

    /// <summary>发送一批键盘输入；被 UIPI/安全策略拦截时 SendInput 返回 0，必须报错而不是假装成功。</summary>
    static void SendInputs(INPUT[] inputs)
    {
        if (inputs.Length == 0) return;
        uint sent = SendInput((uint)inputs.Length, inputs, Marshal.SizeOf(typeof(INPUT)));
        if (sent != inputs.Length)
        {
            throw new InvalidOperationException(
                "键盘注入被系统拦截（SendInput 返回 " + sent + "/" + inputs.Length + "）。" +
                "目标窗口可能以管理员权限运行（UIPI 会拦截普通权限进程的按键），请让目标以普通权限运行，或以管理员身份启动桌宠。");
        }
    }

    const uint MOUSEEVENTF_LEFTDOWN = 0x0002;
    const uint MOUSEEVENTF_LEFTUP = 0x0004;
    const uint MOUSEEVENTF_RIGHTDOWN = 0x0008;
    const uint MOUSEEVENTF_RIGHTUP = 0x0010;
    const uint MOUSEEVENTF_WHEEL = 0x0800;
    const uint MOUSEEVENTF_HWHEEL = 0x01000;
    const uint KEYEVENTF_KEYUP = 0x0002;
    const uint KEYEVENTF_UNICODE = 0x0004;

    [STAThread]
    static int Main(string[] args)
    {
        try
        {
            // Per-Monitor V2：SetCursorPos 使用物理像素，避免高 DPI 偏移
            try { SetProcessDpiAwarenessContext(new IntPtr(-4)); } catch { }
            string command = args.Length > 0 ? args[0].ToLowerInvariant() : "move";
            int x = 0, y = 0;
            if (args.Length > 1) int.TryParse(args[1], out x);
            if (args.Length > 2) int.TryParse(args[2], out y);

            if (command == "move" || command == "moveclick" || command == "moverightclick" || command == "movedoubleclick")
            {
                if (!SetCursorPos(x, y)) return 2;
            }
            if (command == "click" || command == "moveclick")
            {
                mouse_event(MOUSEEVENTF_LEFTDOWN, 0, 0, 0, UIntPtr.Zero);
                mouse_event(MOUSEEVENTF_LEFTUP, 0, 0, 0, UIntPtr.Zero);
            }
            if (command == "rightclick" || command == "moverightclick")
            {
                mouse_event(MOUSEEVENTF_RIGHTDOWN, 0, 0, 0, UIntPtr.Zero);
                mouse_event(MOUSEEVENTF_RIGHTUP, 0, 0, 0, UIntPtr.Zero);
            }
            if (command == "doubleclick" || command == "movedoubleclick")
            {
                mouse_event(MOUSEEVENTF_LEFTDOWN, 0, 0, 0, UIntPtr.Zero);
                mouse_event(MOUSEEVENTF_LEFTUP, 0, 0, 0, UIntPtr.Zero);
                Thread.Sleep(40);
                mouse_event(MOUSEEVENTF_LEFTDOWN, 0, 0, 0, UIntPtr.Zero);
                mouse_event(MOUSEEVENTF_LEFTUP, 0, 0, 0, UIntPtr.Zero);
            }
            if (command == "scroll")
            {
                if (args.Length < 4) return 4;
                int delta;
                if (!int.TryParse(args[3], out delta)) return 4;
                int sx, sy;
                if (int.TryParse(args[1], out sx) && int.TryParse(args[2], out sy) && sx != 0 && sy != 0) SetCursorPos(sx, sy);
                bool horizontal = args.Length > 4 && args[4].Equals("h", StringComparison.OrdinalIgnoreCase);
                mouse_event(horizontal ? MOUSEEVENTF_HWHEEL : MOUSEEVENTF_WHEEL, 0, 0, unchecked((uint)delta), UIntPtr.Zero);
            }
            if (command == "key")
            {
                if (args.Length < 2) return 5;
                SendCombo(args[1]);
            }
            if (command == "is-editable")
            {
                Console.Out.Write(IsFocusedEditable() ? "1" : "0");
                Console.Out.Flush();
            }
            if (command == "text")
            {
                if (args.Length < 2) return 3;
                string text = Encoding.UTF8.GetString(Convert.FromBase64String(args[1]));
                if (text.Length == 0) return 0;
                string oldClipboard = null;
                try { if (Clipboard.ContainsText()) oldClipboard = Clipboard.GetText(); } catch { }
                Clipboard.SetText(text);
                Thread.Sleep(30);
                SendCombo("ctrl+v"); // 用 SendInput 发 Ctrl+V（keybd_event 在部分目标/Unicode 场景不生效）
                Thread.Sleep(450);
                for (int i = 0; i < 3; i++)
                {
                    try
                    {
                        if (Clipboard.ContainsText() && Clipboard.GetText() == text && !string.IsNullOrEmpty(oldClipboard))
                        {
                            Clipboard.SetText(oldClipboard);
                            break;
                        }
                    }
                    catch { }
                    Thread.Sleep(120);
                }
            }
            if (command == "typeuni")
            {
                // 逐字符 Unicode 注入（KEYEVENTF_UNICODE）：不碰剪贴板，Chromium/Electron 输入框也能进字。
                // 之前只提供剪贴板粘贴，"工具返回成功但框里没字"就是这类目标上粘贴没生效导致的。
                if (args.Length < 2) return 6;
                string uni = Encoding.UTF8.GetString(Convert.FromBase64String(args[1]));
                TypeUnicode(uni);
            }
            return 0;
        }
        catch (Exception err)
        {
            Console.Error.WriteLine(err.Message);
            return 1;
        }
    }

    static byte Vk(string key)
    {
        key = key.Trim().ToLowerInvariant();
        switch (key)
        {
            case "ctrl": case "control": return 0x11;
            case "shift": return 0x10;
            case "alt": return 0x12;
            case "win": return 0x5B;
            case "enter": case "return": return 0x0D;
            case "tab": return 0x09;
            case "esc": case "escape": return 0x1B;
            case "backspace": return 0x08;
            case "delete": return 0x2E;
            case "space": return 0x20;
            case "up": return 0x26;
            case "down": return 0x28;
            case "left": return 0x25;
            case "right": return 0x27;
            case "home": return 0x24;
            case "end": return 0x23;
            case "pageup": return 0x21;
            case "pagedown": return 0x22;
        }
        if (key.Length == 1)
        {
            char c = key[0];
            if (c >= 'a' && c <= 'z') return (byte)(0x41 + (c - 'a'));
            if (c >= '0' && c <= '9') return (byte)(0x30 + (c - '0'));
        }
        if (key.StartsWith("f"))
        {
            int n;
            if (int.TryParse(key.Substring(1), out n) && n >= 1 && n <= 12) return (byte)(0x6F + n);
        }
        return 0;
    }

    static void SendCombo(string combo)
    {
        var parts = combo.Split('+');
        var modifiers = new System.Collections.Generic.List<byte>();
        var keys = new System.Collections.Generic.List<byte>();
        foreach (var part in parts)
        {
            byte vk = Vk(part);
            if (vk == 0) continue;
            if (vk == 0x11 || vk == 0x10 || vk == 0x12 || vk == 0x5B) modifiers.Add(vk);
            else keys.Add(vk);
        }
        if (keys.Count == 0)
        {
            // 只给了修饰键（如 "win"）：点按一下再松开。
            // 用于"打开开始菜单 → 输入程序名 → 回车"这种不依赖视觉的启动流程；
            // 旧实现直接 return，导致 computer_key_press 发 win 静默无效果。
            if (modifiers.Count == 1)
            {
                var tap = new[] {
                    KeyInput(modifiers[0], 0, 0),
                    KeyInput(modifiers[0], 0, KEYEVENTF_KEYUP),
                };
                SendInputs(tap);
            }
            return;
        }
        var inputs = new System.Collections.Generic.List<INPUT>();
        foreach (var m in modifiers) inputs.Add(KeyInput(m, 0, 0));
        foreach (var k in keys)
        {
            inputs.Add(KeyInput(k, 0, 0));
            inputs.Add(KeyInput(k, 0, KEYEVENTF_KEYUP));
        }
        for (int i = modifiers.Count - 1; i >= 0; i--) inputs.Add(KeyInput(modifiers[i], 0, KEYEVENTF_KEYUP));
        SendInputs(inputs.ToArray());
    }

    /// <summary>逐字符 Unicode 注入：不依赖剪贴板/输入法，Chromium/Electron 输入框也能进字。</summary>
    static void TypeUnicode(string text)
    {
        var pending = new System.Collections.Generic.List<INPUT>();
        foreach (char c in text)
        {
            if (c == '\r')
            {
                pending.Add(KeyInput(0x0D, 0, 0));
                pending.Add(KeyInput(0x0D, 0, KEYEVENTF_KEYUP));
            }
            else if (c == '\n')
            {
                continue; // 换行由 \r 处理
            }
            else
            {
                pending.Add(KeyInput(0, c, KEYEVENTF_UNICODE));
                pending.Add(KeyInput(0, c, KEYEVENTF_UNICODE | KEYEVENTF_KEYUP));
            }
            if (pending.Count >= 40)
            {
                SendInputs(pending.ToArray());
                pending.Clear();
                Thread.Sleep(15);
            }
        }
        if (pending.Count > 0)
        {
            SendInputs(pending.ToArray());
        }
    }

    static bool IsFocusedEditable()
    {
        try
        {
            var el = AutomationElement.FocusedElement;
            if (el == null) return false;
            var current = el.Current;
            var ct = current.ControlType;
            bool editLike = ct == ControlType.Edit || ct == ControlType.Document || ct == ControlType.ComboBox;
            if (!editLike || !current.IsEnabled || !current.IsKeyboardFocusable) return false;
            try
            {
                var vp = (ValuePattern)el.GetCurrentPattern(ValuePattern.Pattern);
                if (vp != null && !vp.Current.IsReadOnly) return true;
            }
            catch { }
            try
            {
                el.GetCurrentPattern(TextPattern.Pattern);
                return true;
            }
            catch { }
            return ct == ControlType.Edit || ct == ControlType.Document;
        }
        catch
        {
            return false;
        }
    }
}
