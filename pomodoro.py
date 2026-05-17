#!/Users/guangxushen/opt/anaconda3/bin/python3
"""桌面番茄钟 - Pomodoro Timer"""

import tkinter as tk
from tkinter import font
import subprocess

# ── 默认时间 ───────────────────────────────────────────────────────
DEFAULT_WORK        = 25
DEFAULT_SHORT_BREAK = 5
DEFAULT_LONG_BREAK  = 15
SESSIONS_BEFORE_LONG = 4  # 每完成 4 个专注轮次后触发一次长休息

CANVAS_SIZE = 300
RING_RADIUS = 120
RING_WIDTH  = 12

# ── 颜色工具 ──────────────────────────────────────────────────────
def blend(fg: str, bg: str, alpha: float) -> str:
    # tkinter 只支持 6 位 #rrggbb，不支持带透明度的 8 位色。
    # 这里手动把前景色以 alpha 比例叠加到背景色上，模拟半透明效果。
    fr, fg_, fb = int(fg[1:3], 16), int(fg[3:5], 16), int(fg[5:7], 16)
    br, bg_r, bb = int(bg[1:3], 16), int(bg[3:5], 16), int(bg[5:7], 16)
    r = int(fr * alpha + br * (1 - alpha))
    g = int(fg_ * alpha + bg_r * (1 - alpha))
    b = int(fb * alpha + bb * (1 - alpha))
    return f"#{r:02x}{g:02x}{b:02x}"

MODES = {
    "work":        {"bg": "#c0392b", "label": "专注工作"},
    "short_break": {"bg": "#16a085", "label": "短休息"},
    "long_break":  {"bg": "#2980b9", "label": "长休息"},
}

def theme(mode: str) -> dict:
    # 每次切换模式时重新计算所有派生色，保证按钮/输入框颜色始终与当前背景协调。
    # btn_dark 用黑色混入背景，使按钮比背景更深，从而产生高对比度。
    bg = MODES[mode]["bg"]
    return {
        "bg":         bg,
        "label":      MODES[mode]["label"],
        "ring_track": blend("#ffffff", bg, 0.22),  # 进度环轨道：低透明白，作为灰底
        "ring_prog":  "#ffffff",
        "subtext":    blend("#ffffff", bg, 0.60),  # 副标题文字：半透明白
        "dot_active": "#ffffff",
        "dot_dim":    blend("#ffffff", bg, 0.30),  # 未完成的番茄点：暗淡白
        "btn_dark":   blend("#000000", bg, 0.28),  # 重置/跳过按钮：黑色叠底，增强对比
        "input_bg":   blend("#ffffff", bg, 0.88),  # 输入框背景：近白色，易读
        "input_fg":   blend("#000000", bg, 0.75),
    }


def send_notification(title: str, message: str) -> None:
    # 通过 osascript 调用 macOS 原生通知中心，不依赖第三方库
    script = f'display notification "{message}" with title "{title}" sound name "Glass"'
    subprocess.Popen(["osascript", "-e", script],
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def play_sound(name: str = "Glass") -> None:
    subprocess.Popen(["afplay", f"/System/Library/Sounds/{name}.aiff"],
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


class PomodoroApp(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("番茄钟")
        self.resizable(False, False)

        self.mode = "work"
        self.session_count = 0  # 累计完成的专注轮次（跨长休息不清零）
        self.running = False
        self._job = None        # after() 返回的回调 ID，用于取消定时器
        self._t = theme(self.mode)

        # 用 IntVar 绑定 Spinbox，修改输入框数值会实时反映到变量，无需手动读取
        self.var_work  = tk.IntVar(value=DEFAULT_WORK)
        self.var_short = tk.IntVar(value=DEFAULT_SHORT_BREAK)
        self.var_long  = tk.IntVar(value=DEFAULT_LONG_BREAK)

        self.remaining = self.var_work.get() * 60

        self.configure(bg=self._t["bg"])
        self._build_ui()
        self._apply_theme()

        # 先 update_idletasks() 让 tkinter 完成布局计算，再读取实际尺寸居中
        self.update_idletasks()
        w, h = self.winfo_width(), self.winfo_height()
        x = (self.winfo_screenwidth()  - w) // 2
        y = (self.winfo_screenheight() - h) // 2
        self.geometry(f"+{x}+{y}")

    # ── build ─────────────────────────────────────────────────────

    def _build_ui(self):
        t = self._t

        self.lbl_mode = tk.Label(self, text="", font=("Helvetica", 16, "bold"),
                                 bg=t["bg"], fg="white")
        self.lbl_mode.pack(pady=(24, 0))

        self.canvas = tk.Canvas(self, width=CANVAS_SIZE, height=CANVAS_SIZE,
                                bg=t["bg"], highlightthickness=0)
        self.canvas.pack()

        cx = cy = CANVAS_SIZE // 2
        r = RING_RADIUS

        # 用两层圆弧实现进度环：下层是完整灰轨道，上层是随时间收缩的白色进度弧
        self.ring_bg = self.canvas.create_arc(
            cx-r, cy-r, cx+r, cy+r,
            start=-90, extent=359.999,   # 359.999 而非 360，避免 tkinter 把整圆渲染成椭圆填充
            outline=t["ring_track"], width=RING_WIDTH, style="arc"
        )
        self.ring_fg = self.canvas.create_arc(
            cx-r, cy-r, cx+r, cy+r,
            start=90, extent=-359.999,   # start=90 对应时钟 12 点方向；extent 为负 = 顺时针
            outline=t["ring_prog"], width=RING_WIDTH, style="arc"
        )
        self.time_font = font.Font(family="Helvetica", size=52, weight="bold")
        self.ring_time = self.canvas.create_text(
            cx, cy - 10, text=f"{DEFAULT_WORK:02d}:00",
            font=self.time_font, fill="white"
        )
        self.ring_sub = self.canvas.create_text(
            cx, cy + 50, text="第 1 轮",
            font=("Helvetica", 13), fill=t["subtext"]
        )

        btn_frame = tk.Frame(self, bg=t["bg"])
        btn_frame.pack(pady=(10, 0))

        bs = dict(font=("Helvetica", 13, "bold"), relief="flat", bd=0,
                  padx=18, pady=8, cursor="hand2")

        self.btn_start = tk.Button(btn_frame, text="开始", command=self._toggle,
                                   bg="white", fg=t["bg"], **bs)
        self.btn_start.grid(row=0, column=0, padx=6)

        self.btn_reset = tk.Button(btn_frame, text="重置", command=self._reset,
                                   bg=t["btn_dark"], fg="white", **bs)
        self.btn_reset.grid(row=0, column=1, padx=6)

        self.btn_skip = tk.Button(btn_frame, text="跳过", command=self._skip,
                                  bg=t["btn_dark"], fg="white", **bs)
        self.btn_skip.grid(row=0, column=2, padx=6)

        self.settings_frame = tk.Frame(self, bg=t["bg"])
        self.settings_frame.pack(pady=(14, 4))
        self._build_settings_row()

        self.dots_frame = tk.Frame(self, bg=t["bg"])
        self.dots_frame.pack(pady=(6, 24))
        self._build_dots()

    def _build_settings_row(self):
        # 每次主题切换时整行重建，以便 Spinbox 颜色随模式更新
        for w in self.settings_frame.winfo_children():
            w.destroy()
        t = self._t

        configs = [
            ("专注", self.var_work,  1, 90),
            ("短休", self.var_short, 1, 30),
            ("长休", self.var_long,  1, 60),
        ]

        lbl_style  = dict(font=("Helvetica", 10), bg=t["bg"], fg="white")
        spin_style = dict(font=("Helvetica", 11, "bold"), width=3, justify="center",
                          relief="flat", bd=1, bg=t["input_bg"], fg="#1a1a1a",
                          buttonbackground=t["input_bg"], highlightthickness=0,
                          readonlybackground=t["input_bg"])

        self._spinboxes = []
        for i, (label, var, lo, hi) in enumerate(configs):
            tk.Label(self.settings_frame, text=label, **lbl_style).grid(
                row=0, column=i*3, padx=(10 if i else 0, 2))
            sb = tk.Spinbox(self.settings_frame, from_=lo, to=hi, textvariable=var,
                            **spin_style)
            sb.grid(row=0, column=i*3+1, padx=1)
            tk.Label(self.settings_frame, text="分", **lbl_style).grid(
                row=0, column=i*3+2, padx=(2, 10 if i == 2 else 0))
            self._spinboxes.append(sb)

    def _build_dots(self):
        for w in self.dots_frame.winfo_children():
            w.destroy()
        # 用 session_count % SESSIONS_BEFORE_LONG 确定当前大周期内已完成几轮
        done = self.session_count % SESSIONS_BEFORE_LONG
        for i in range(SESSIONS_BEFORE_LONG):
            color = self._t["dot_active"] if i < done else self._t["dot_dim"]
            tk.Label(self.dots_frame, text="●", font=("Arial", 11),
                     fg=color, bg=self._t["bg"]).pack(side="left", padx=5)

    # ── theme ────────────────────────────────────────────────────

    def _apply_theme(self):
        self._t = theme(self.mode)
        t = self._t
        self.configure(bg=t["bg"])
        self.lbl_mode.configure(bg=t["bg"], text=t["label"])
        self.canvas.configure(bg=t["bg"])
        self.canvas.itemconfig(self.ring_bg, outline=t["ring_track"])
        self.canvas.itemconfig(self.ring_sub, fill=t["subtext"])
        self.btn_start.configure(fg=t["bg"])   # 开始按钮文字色跟随背景，形成白底彩字
        self.btn_reset.configure(bg=t["btn_dark"])
        self.btn_skip.configure(bg=t["btn_dark"])
        self.btn_start.master.configure(bg=t["bg"])
        self.settings_frame.configure(bg=t["bg"])
        self.dots_frame.configure(bg=t["bg"])
        self._build_settings_row()
        self._build_dots()
        self._set_spinboxes(not self.running)

    def _set_spinboxes(self, enabled: bool):
        # 计时运行中禁用输入框，防止中途修改时长导致进度环比例计算错误
        state = "normal" if enabled else "disabled"
        for sb in self._spinboxes:
            sb.configure(state=state)

    # ── ring drawing ─────────────────────────────────────────────

    def _draw_ring(self, fraction: float):
        # tkinter arc 默认逆时针，传负 extent 实现顺时针缩短进度弧
        self.canvas.itemconfig(self.ring_fg, extent=-(fraction * 359.999))

    def _update_display(self):
        mins, secs = divmod(self.remaining, 60)
        self.canvas.itemconfig(self.ring_time, text=f"{mins:02d}:{secs:02d}")
        self._draw_ring(self.remaining / self._mode_total())
        self.canvas.itemconfig(self.ring_sub, text=f"第 {self.session_count + 1} 轮")

    def _mode_total(self) -> int:
        minutes = {
            "work":        self.var_work.get(),
            "short_break": self.var_short.get(),
            "long_break":  self.var_long.get(),
        }[self.mode]
        return max(1, minutes) * 60  # max(1,...) 防止用户输入 0 导致进度环除以零

    # ── timer logic ───────────────────────────────────────────────

    def _toggle(self):
        if self.running:
            self._pause()
        else:
            self._start()

    def _start(self):
        self.running = True
        self.btn_start.configure(text="暂停")
        self._set_spinboxes(False)
        self._tick()

    def _pause(self):
        self.running = False
        self.btn_start.configure(text="继续")
        self._set_spinboxes(True)
        if self._job:
            self.after_cancel(self._job)  # 取消已排队的下一次 _tick，避免暂停后继续倒计时
            self._job = None

    def _tick(self):
        # 用 after(1000) 而非线程，保证所有 UI 更新都在 tkinter 主线程执行，线程安全
        if not self.running:
            return
        if self.remaining > 0:
            self.remaining -= 1
            self._update_display()
            self._job = self.after(1000, self._tick)
        else:
            self._on_complete()

    def _on_complete(self):
        self.running = False
        play_sound("Glass")
        if self.mode == "work":
            self.session_count += 1
            # 每满 SESSIONS_BEFORE_LONG 轮触发长休息，其余轮次触发短休息
            if self.session_count % SESSIONS_BEFORE_LONG == 0:
                self.mode = "long_break"
                send_notification("番茄钟", f"完成 {self.session_count} 个番茄！休息 {self.var_long.get()} 分钟")
            else:
                self.mode = "short_break"
                send_notification("番茄钟", f"专注完成！休息 {self.var_short.get()} 分钟")
        else:
            self.mode = "work"
            send_notification("番茄钟", "休息结束，继续专注！")
        self.remaining = self._mode_total()
        self._apply_theme()
        self._update_display()
        self.btn_start.configure(text="开始")
        self._set_spinboxes(True)

    def _reset(self):
        if self._job:
            self.after_cancel(self._job)
            self._job = None
        self.running = False
        self.remaining = self._mode_total()  # 读取当前输入框的值，支持修改后立即生效
        self.btn_start.configure(text="开始")
        self._set_spinboxes(True)
        self._update_display()

    def _skip(self):
        if self._job:
            self.after_cancel(self._job)
            self._job = None
        self.running = False
        self._on_complete()  # 直接触发完成逻辑，切换到下一阶段


if __name__ == "__main__":
    app = PomodoroApp()
    app.mainloop()
