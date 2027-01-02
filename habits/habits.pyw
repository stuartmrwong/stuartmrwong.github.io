"""Habit check-in. Keep this file in your website's habits folder."""
import json, os, random, sqlite3, subprocess, tkinter as tk
from datetime import date, datetime, timedelta
from pathlib import Path
from tkinter import messagebox

FOLDER = Path(__file__).resolve().parent
DATA = FOLDER / "data.json"
HABITS = ["Brushed teeth (AM)", "Brushed teeth (PM)", "Did PT", "Exercised", "Ate a vegetable",
          "Ate a fruit", "Ate a whole grain", "Ate a nut", "Ate a bean",
          "Ate a berry", "Studied Japanese",
          "Took vitamins", "Moved the car"]
GROUPS = {"Body": HABITS[:4] + HABITS[11:], "Food": HABITS[4:10], "Mind": HABITS[10:11]}
CUES = dict(zip(HABITS, [
    "after I get out of bed", "after dinner", "whenever I'm in the kitchen",
    "after I change out of work clothes", "with lunch", "with breakfast",
    "at breakfast", "as an afternoon snack", "with dinner",
    "with yogurt or cereal", "with my morning coffee",
    "with breakfast", "Wednesday night before street cleaning"]))
LABELS = {"Did PT": "Did Physical Therapy", "Exercised": "Exercise or Rest"}
PRIZES = {"Small toy": 100, "Video game": 200, "Large toy": 500, "New PC": 3000}
ALL_BONUS = 10

def git(*args):
    flags = getattr(subprocess, "CREATE_NO_WINDOW", 0)
    r = subprocess.run(["git", *args], cwd=FOLDER, capture_output=True, text=True, creationflags=flags)
    if r.returncode:
        raise RuntimeError(r.stderr or r.stdout)

def sync_anki(data):
    """Adds up Anki reviews per day. Returns a short note for the save message."""
    files = list(Path(os.environ.get("APPDATA", ""), "Anki2").glob("*/collection.anki2"))
    if not files:
        return "Anki collection not found."
    totals = {}
    cards = dict.fromkeys(["New", "Learning", "Relearning", "Young", "Mature", "Suspended"], 0)
    try:
        for file in files:
            db = sqlite3.connect(file.as_uri() + "?mode=ro", uri=True, timeout=2)
            try:
                rows = db.execute("select id, time from revlog where ease > 0").fetchall()
                for kind, queue, interval in db.execute("select type, queue, ivl from cards"):
                    if queue == -1:
                        cards["Suspended"] += 1
                    elif kind == 2:  # review cards: mature from 21 days
                        cards["Mature" if interval >= 21 else "Young"] += 1
                    else:
                        cards[{0: "New", 1: "Learning", 3: "Relearning"}[kind]] += 1
            finally:
                db.close()
            for stamp, ms in rows:  # Anki's day starts at 4am
                day = (datetime.fromtimestamp(stamp / 1000) - timedelta(hours=4)).date().isoformat()
                total = totals.setdefault(day, [0, 0])
                total[0] += ms / 60000
                total[1] += 1
    except sqlite3.Error as e:
        return f"Anki stats NOT refreshed (close Anki and save again): {e}"
    data["anki_cards"] = cards
    data["anki"] = {d: [round(m, 1), n] for d, (m, n) in sorted(totals.items())}
    # Auto-tick only from the day the tracker started, so old history earns no points.
    start = min(data["log"], default=date.today().isoformat())
    for day in data["anki"]:
        if day >= start:
            done = data["log"].setdefault(day, [])
            if "Studied Japanese" not in done:
                done.append("Studied Japanese")
    return "Anki stats refreshed."

def applies(habit, day):
    """The car only counts the night before the 2nd or 4th Thursday; vitamins start 2027."""
    if habit == "Moved the car":
        t = date.fromisoformat(day) + timedelta(1)
        return t.weekday() == 3 and (8 <= t.day <= 14 or 22 <= t.day <= 28)
    return habit != "Took vitamins" or day >= "2027-01-01"

def load():
    data = json.loads(DATA.read_text(encoding="utf-8")) if DATA.exists() else {}
    if "log" not in data:  # first run: replaces the sample data
        data = {"log": {}, "bought": []}
    return data

def summarize(data):
    log = data["log"]
    days = {}
    for d, h in log.items():
        needed = [x for x in HABITS if applies(x, d)]
        days[d] = sum(2 if x == "Moved the car" else 0.5 if x in GROUPS["Food"] else 1 for x in h if x in needed)
        if all(x in h for x in needed):
            days[d] += ALL_BONUS
    # Streak counts days you showed up. One missed day is allowed, two in a row ends it.
    streak, misses, day = 0, 0, date.today()
    if not log.get(day.isoformat()):
        day -= timedelta(1)  # today isn't over yet
    while misses < 2 and log and day.isoformat() >= min(log):
        if log.get(day.isoformat()):
            streak, misses = streak + 1, 0
        else:
            misses += 1
        day -= timedelta(1)
    spent = sum(p["cost"] for p in data["bought"])
    data.update(days=days, balance=sum(days.values()) - spent, streak=streak,
                prizes=PRIZES, updated=date.today().isoformat())

def publish(message):
    note = sync_anki(data)
    summarize(data)
    DATA.write_text(json.dumps(data, indent=2), encoding="utf-8")
    try:
        git("add", "data.json")
        git("commit", "--allow-empty", "-m", message, "--", "data.json")
        git("pull", "--rebase", "--autostash")
        git("push")
        messagebox.showinfo("Saved", f"Published! {data['balance']:g} points, streak {data['streak']}.\n{note}")
    except Exception as e:
        messagebox.showerror("Saved on this PC, but not published", str(e))
    refresh()

def chosen_date():
    return (date.today() - timedelta(which.get())).isoformat()

def refresh():
    done = data["log"].get(chosen_date(), [])
    for name, var in checks.items():
        var.set(name in done)
        boxes[name].config(state="normal" if applies(name, chosen_date()) else "disabled")
    summarize(data)
    status.set(f"{data['balance']:g} points  |  streak: {data['streak']} days")

def save():
    data["log"][chosen_date()] = [n for n, v in checks.items() if v.get() and applies(n, chosen_date())]
    publish("Habit check-in")

def buy(name, cost):
    summarize(data)
    if data["balance"] < cost:
        messagebox.showinfo("Not yet", f"{cost - data['balance']:g} more points to go.")
    elif messagebox.askyesno("Buy prize", f"Spend {cost} points on {name}?"):
        data["bought"].append({"name": name, "cost": cost, "date": date.today().isoformat()})
        publish("Bought a prize")

root = tk.Tk()
root.title("HABIT//MATRIX")
BG, GREEN, CYAN, PINK, DARK = "#05080a", "#39ff14", "#00f0ff", "#ff2bd6", "#10201a"
root.configure(bg=BG)
for key, value in {"*Background": BG, "*Foreground": GREEN, "*Font": "Consolas 10",
        "*activeBackground": DARK, "*activeForeground": CYAN, "*selectColor": BG,
        "*highlightThickness": 0, "*Button.background": DARK, "*Button.foreground": CYAN,
        "*Button.relief": "flat", "*Button.cursor": "hand2",
        "*Checkbutton.cursor": "hand2"}.items():
    root.option_add(key, value)

def rain():
    canvas.move("drop", 0, 12)
    for item in canvas.find_withtag("drop"):
        if canvas.coords(item)[1] > 80:
            canvas.delete(item)
    for _ in range(6):
        canvas.create_text(random.randrange(0, 460, 12), 0, tags="drop",
                           text=random.choice("01アイウエオカキクケコ$#%&"),
                           fill=random.choice(["#0b6b1e", "#17a32e", GREEN]))
    canvas.tag_raise("title")
    root.after(90, rain)
try:
    git("pull", "--rebase", "--autostash")
except Exception as e:
    messagebox.showwarning("Couldn't sync", str(e))
data = load()
sync_anki(data)
which, status = tk.IntVar(value=0), tk.StringVar()
checks = {name: tk.BooleanVar() for name in HABITS}
boxes = {}

def add(widget):
    widget.pack(anchor="w", padx=20, pady=3)

canvas = tk.Canvas(root, width=460, height=80)
canvas.pack(fill="x")
canvas.create_rectangle(90, 22, 370, 58, fill=BG, outline=PINK, tags="title")
canvas.create_text(230, 40, text="HABIT//MATRIX", fill=CYAN,
                   font=("Consolas", 22, "bold"), tags="title")
rain()
add(tk.Label(root, textvariable=status, fg=PINK, font=("Consolas", 13, "bold")))
for text, value in (("Today", 0), ("Yesterday", 1)):
    add(tk.Radiobutton(root, text=text, variable=which, value=value, command=refresh))
for group, names in GROUPS.items():
    add(tk.Label(root, text=f"> {group.upper()}", fg=CYAN, font=("Consolas", 12, "bold")))
    for name in names:
        boxes[name] = tk.Checkbutton(root, text=f"{LABELS.get(name, name)}  -  {CUES[name]}", variable=checks[name])
        add(boxes[name])
add(tk.Button(root, text="[ SAVE AND PUBLISH ]", command=save, bg=PINK, fg=BG, font=("Consolas", 12, "bold")))
add(tk.Label(root, justify="left", fg="#6f9f7f", font=("Consolas", 9), text=(
    "Foods are worth 0.5 point, car night 2, others 1.\n"
    f"Bonus: tick all {len(HABITS)} in one day for {ALL_BONUS} extra points.\n"
    "Streak: counts days with at least one habit. One missed day is OK,\n"
    "but two in a row resets it. The streak gives no extra points.")))
add(tk.Label(root, text="> PRIZE SHOP", fg=CYAN))
shop = tk.Frame(root)
add(shop)
for i, (name, cost) in enumerate(PRIZES.items()):
    tk.Button(shop, text=f"{name} ({cost})", command=lambda n=name, c=cost: buy(n, c)).grid(
        row=i // 2, column=i % 2, padx=3, pady=3, sticky="ew")
refresh()
root.mainloop()
