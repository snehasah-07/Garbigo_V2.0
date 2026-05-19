from pathlib import Path
from datetime import date
import importlib.util

from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from PIL import Image, ImageDraw


ROOT = Path("/Users/parasmanisah/Downloads/Garbigo")
BASE_SCRIPT = ROOT / "tmp" / "build_garbigo_report.py"
OUT_DIR = ROOT / "reports"
ASSET_DIR = OUT_DIR / "garbigo_report_assets"
DOCX_PATH = OUT_DIR / "GARBIGO_Updated_Project_Report_Same_Format_2026.docx"

OUT_DIR.mkdir(parents=True, exist_ok=True)
ASSET_DIR.mkdir(parents=True, exist_ok=True)

spec = importlib.util.spec_from_file_location("garbigo_report_base", BASE_SCRIPT)
base = importlib.util.module_from_spec(spec)
spec.loader.exec_module(base)

DARK = "0C2418"
GREEN = "16803C"
BLUE = "1D5F99"
GRAY = "607367"
BORDER = "D8E4DE"
MINT = "E8F6ED"


def draw_actor(draw, x, y, label):
    f = base.font(17, True)
    draw.ellipse((x - 16, y, x + 16, y + 32), outline=f"#{DARK}", width=3)
    draw.line((x, y + 32, x, y + 85), fill=f"#{DARK}", width=3)
    draw.line((x - 38, y + 52, x + 38, y + 52), fill=f"#{DARK}", width=3)
    draw.line((x, y + 85, x - 35, y + 130), fill=f"#{DARK}", width=3)
    draw.line((x, y + 85, x + 35, y + 130), fill=f"#{DARK}", width=3)
    for i, line in enumerate(base.wrap_text(draw, label, 150, f)):
        draw.text((x, y + 145 + i * 21), line, fill=f"#{DARK}", font=f, anchor="mm")


def draw_oval(draw, cx, cy, w, h, text, fill="#FFFFFF"):
    box = (cx - w // 2, cy - h // 2, cx + w // 2, cy + h // 2)
    draw.ellipse(box, fill=fill, outline=f"#{BORDER}", width=3)
    f = base.font(17, True)
    lines = base.wrap_text(draw, text, w - 35, f)
    start = cy - (len(lines) - 1) * 10
    for i, line in enumerate(lines):
        draw.text((cx, start + i * 21), line, fill=f"#{DARK}", font=f, anchor="mm")
    return box


def save_waterfall():
    img = Image.new("RGB", (1400, 760), "#FFFFFF")
    d = ImageDraw.Draw(img)
    d.text((60, 40), "Iterative Waterfall Model", fill=f"#{DARK}", font=base.font(38, True))
    steps = [
        ("Requirement Analysis", "Study old report, user feedback, roles, and workflow gaps"),
        ("Design", "Prepare dashboards, database schemas, APIs, and system diagrams"),
        ("Coding", "Implement Express modules, MongoDB models, UI, and role flows"),
        ("Testing", "Verify authentication, pickup lifecycle, rewards, and admin actions"),
        ("Operation and Maintenance", "Run, review feedback, fix bugs, and improve future modules"),
    ]
    x, y = 95, 150
    for idx, (title, body) in enumerate(steps):
        x1 = x + idx * 240
        y1 = y + idx * 85
        base.rounded(d, (x1, y1, x1 + 285, y1 + 108), "#F7FAF6", f"#{BORDER}", radius=16, width=2)
        d.text((x1 + 20, y1 + 17), title, fill=f"#{GREEN}", font=base.font(20, True))
        for line_i, line in enumerate(base.wrap_text(d, body, 230, base.font(14))[:3]):
            d.text((x1 + 20, y1 + 48 + line_i * 18), line, fill=f"#{DARK}", font=base.font(14))
        if idx < len(steps) - 1:
            x2 = x1 + 285
            y2 = y1 + 54
            d.line((x2 + 8, y2, x2 + 68, y2 + 63), fill=f"#{BLUE}", width=4)
            d.polygon([(x2 + 68, y2 + 63), (x2 + 50, y2 + 57), (x2 + 62, y2 + 43)], fill=f"#{BLUE}")
    d.line((1120, 600, 165, 235), fill="#94A3B8", width=3)
    d.polygon([(165, 235), (188, 235), (174, 255)], fill="#94A3B8")
    d.text((500, 560), "Feedback loop after review and testing", fill="#64748B", font=base.font(18, True))
    out = ASSET_DIR / "figure_iterative_waterfall.png"
    img.save(out)
    return out


def save_usecase():
    img = Image.new("RGB", (1400, 900), "#FFFFFF")
    d = ImageDraw.Draw(img)
    d.text((55, 35), "Use Case Diagram", fill=f"#{DARK}", font=base.font(38, True))
    base.rounded(d, (250, 105, 1150, 820), "#F7FAF6", f"#{BORDER}", radius=22, width=3)
    d.text((700, 132), "GARBIGO System", fill=f"#{GREEN}", font=base.font(24, True), anchor="mm")
    usecases = [
        (455, 210, "Register / Login"),
        (455, 330, "Request Pickup"),
        (455, 450, "Track Pickup Status"),
        (455, 570, "Submit Complaint"),
        (455, 690, "Redeem Rewards"),
        (725, 260, "View Assigned Tasks"),
        (725, 405, "Update Pickup Status"),
        (725, 550, "Upload Proof / Reason"),
        (965, 230, "Manage Users"),
        (965, 350, "Assign Collector"),
        (965, 470, "Manage Reward Catalog"),
        (965, 590, "Monitor Complaints"),
        (965, 710, "View Reports"),
    ]
    centers = {text: (cx, cy) for cx, cy, text in usecases}
    links = [
        ((160, 305), centers["Register / Login"]),
        ((160, 305), centers["Request Pickup"]),
        ((160, 305), centers["Track Pickup Status"]),
        ((160, 305), centers["Submit Complaint"]),
        ((160, 305), centers["Redeem Rewards"]),
        ((160, 655), centers["View Assigned Tasks"]),
        ((160, 655), centers["Update Pickup Status"]),
        ((160, 655), centers["Upload Proof / Reason"]),
        ((1230, 485), centers["Manage Users"]),
        ((1230, 485), centers["Assign Collector"]),
        ((1230, 485), centers["Manage Reward Catalog"]),
        ((1230, 485), centers["Monitor Complaints"]),
        ((1230, 485), centers["View Reports"]),
    ]
    for (x1, y1), (x2, y2) in links:
        d.line((x1, y1, x2, y2), fill="#94A3B8", width=2)
    for cx, cy, text in usecases:
        draw_oval(d, cx, cy, 210, 70, text, "#FFFFFF")
    draw_actor(d, 105, 250, "Resident / User")
    draw_actor(d, 105, 600, "Garbage Collector")
    draw_actor(d, 1285, 430, "Admin")
    out = ASSET_DIR / "figure_usecase.png"
    img.save(out)
    return out


def save_activity():
    img = Image.new("RGB", (1400, 940), "#FFFFFF")
    d = ImageDraw.Draw(img)
    d.text((55, 35), "Activity Diagram", fill=f"#{DARK}", font=base.font(38, True))
    col_x = [80, 465, 850]
    labels = ["Resident / User", "Admin System", "Garbage Collector"]
    fills = ["#E8F6ED", "#EEF5FB", "#FFF7E6"]
    for x, label, fill in zip(col_x, labels, fills):
        base.rounded(d, (x, 105, x + 330, 855), fill, f"#{BORDER}", radius=20, width=2)
        d.text((x + 165, 132), label, fill=f"#{DARK}", font=base.font(21, True), anchor="mm")

    def box(cx, cy, text, color="#FFFFFF"):
        base.rounded(d, (cx - 120, cy - 34, cx + 120, cy + 34), color, "#AFC7B8", radius=14, width=2)
        for i, line in enumerate(base.wrap_text(d, text, 205, base.font(16, True))):
            d.text((cx, cy - 9 + i * 19), line, fill=f"#{DARK}", font=base.font(16, True), anchor="mm")

    def decision(cx, cy, text):
        pts = [(cx, cy - 52), (cx + 120, cy), (cx, cy + 52), (cx - 120, cy)]
        d.polygon(pts, fill="#FFFFFF", outline="#AFC7B8")
        d.line((cx, cy - 52, cx + 120, cy, cx, cy + 52, cx - 120, cy, cx, cy - 52), fill="#AFC7B8", width=2)
        for i, line in enumerate(base.wrap_text(d, text, 150, base.font(15, True))):
            d.text((cx, cy - 8 + i * 18), line, fill=f"#{DARK}", font=base.font(15, True), anchor="mm")

    def arrow(x1, y1, x2, y2):
        d.line((x1, y1, x2, y2), fill=f"#{BLUE}", width=4)
        if abs(x2 - x1) > abs(y2 - y1):
            sign = 1 if x2 > x1 else -1
            d.polygon([(x2, y2), (x2 - sign * 14, y2 - 8), (x2 - sign * 14, y2 + 8)], fill=f"#{BLUE}")
        else:
            sign = 1 if y2 > y1 else -1
            d.polygon([(x2, y2), (x2 - 8, y2 - sign * 14), (x2 + 8, y2 - sign * 14)], fill=f"#{BLUE}")

    d.ellipse((220, 170, 250, 200), fill=f"#{DARK}")
    box(245, 270, "Login / Register")
    box(245, 390, "Submit pickup request")
    arrow(245, 200, 245, 236)
    arrow(245, 304, 245, 356)
    arrow(365, 390, 575, 390)
    box(630, 390, "Create request record")
    arrow(630, 424, 630, 500)
    decision(630, 555, "Collector available?")
    arrow(750, 555, 1015, 555)
    box(1015, 555, "Receive assigned task")
    arrow(1015, 589, 1015, 665)
    box(1015, 700, "Start / complete pickup")
    arrow(895, 700, 750, 700)
    box(630, 700, "Update DB, reward points, notifications")
    arrow(510, 700, 365, 700)
    box(245, 700, "View status and rewards")
    arrow(630, 607, 630, 666)
    d.text((672, 620), "Yes", fill=f"#{BLUE}", font=base.font(15, True))
    d.text((535, 610), "No", fill=f"#{BLUE}", font=base.font(15, True))
    box(630, 805, "Queue for admin assignment", "#FFFFFF")
    arrow(570, 590, 570, 771)
    d.ellipse((230, 800, 260, 830), outline=f"#{DARK}", width=4)
    d.ellipse((237, 807, 253, 823), fill=f"#{DARK}")
    arrow(245, 734, 245, 800)
    out = ASSET_DIR / "figure_activity.png"
    img.save(out)
    return out


def save_context():
    img = Image.new("RGB", (1400, 780), "#FFFFFF")
    d = ImageDraw.Draw(img)
    d.text((55, 35), "Context Diagram", fill=f"#{DARK}", font=base.font(38, True))
    actors = [
        (85, 205, 355, 325, "Resident / User", "Pickup requests, complaints, profile updates"),
        (85, 510, 355, 630, "Garbage Collector", "Task status, proof uploads, availability"),
        (1045, 355, 1315, 475, "Admin", "Assignments, catalog, user management"),
        (530, 575, 870, 695, "Email / SMTP Service", "Signup, login, status emails"),
    ]
    for x1, y1, x2, y2, title, body in actors:
        base.rounded(d, (x1, y1, x2, y2), "#F7FAF6", f"#{BORDER}", radius=16, width=2)
        d.text((x1 + 18, y1 + 20), title, fill=f"#{GREEN}", font=base.font(21, True))
        for i, line in enumerate(base.wrap_text(d, body, x2 - x1 - 34, base.font(15))):
            d.text((x1 + 18, y1 + 55 + i * 18), line, fill=f"#{DARK}", font=base.font(15))
    d.ellipse((510, 220, 890, 520), fill="#FFFFFF", outline=f"#{BLUE}", width=4)
    d.text((700, 345), "GARBIGO", fill=f"#{GREEN}", font=base.font(32, True), anchor="mm")
    d.text((700, 386), "Smart Waste Collection Management System", fill=f"#{DARK}", font=base.font(17, True), anchor="mm")

    def line(x1, y1, x2, y2, label):
        d.line((x1, y1, x2, y2), fill=f"#{BLUE}", width=4)
        d.polygon([(x2, y2), (x2 - 16, y2 - 8), (x2 - 16, y2 + 8)], fill=f"#{BLUE}")
        d.text(((x1 + x2) // 2 - 90, (y1 + y2) // 2 - 24), label, fill=f"#{BLUE}", font=base.font(14, True))

    line(355, 265, 520, 325, "requests")
    line(520, 440, 355, 570, "task updates")
    line(890, 370, 1045, 415, "reports")
    line(700, 520, 700, 575, "email events")
    out = ASSET_DIR / "figure_context.png"
    img.save(out)
    return out


def save_dfd():
    img = Image.new("RGB", (1400, 900), "#FFFFFF")
    d = ImageDraw.Draw(img)
    d.text((55, 35), "Level-1 Data Flow Diagram", fill=f"#{DARK}", font=base.font(38, True))

    def entity(x, y, text):
        base.rounded(d, (x, y, x + 230, y + 90), "#F7FAF6", f"#{BORDER}", radius=12, width=2)
        d.text((x + 115, y + 45), text, fill=f"#{DARK}", font=base.font(18, True), anchor="mm")

    def process(cx, cy, num, text):
        d.ellipse((cx - 120, cy - 58, cx + 120, cy + 58), fill="#FFFFFF", outline=f"#{BLUE}", width=3)
        d.text((cx, cy - 18), num, fill=f"#{GREEN}", font=base.font(18, True), anchor="mm")
        for i, line in enumerate(base.wrap_text(d, text, 185, base.font(15, True))):
            d.text((cx, cy + 8 + i * 17), line, fill=f"#{DARK}", font=base.font(15, True), anchor="mm")

    def datastore(x, y, text):
        d.rectangle((x, y, x + 250, y + 70), fill="#EEF8F1", outline=f"#{BORDER}", width=2)
        d.line((x, y + 20, x + 250, y + 20), fill=f"#{BORDER}", width=2)
        d.text((x + 125, y + 42), text, fill=f"#{DARK}", font=base.font(16, True), anchor="mm")

    def flow(x1, y1, x2, y2, label):
        d.line((x1, y1, x2, y2), fill="#475569", width=3)
        d.polygon([(x2, y2), (x2 - 12, y2 - 7), (x2 - 12, y2 + 7)], fill="#475569")
        d.text(((x1 + x2) // 2 - 58, (y1 + y2) // 2 - 20), label, fill="#475569", font=base.font(13, True))

    entity(65, 150, "Resident / User")
    entity(65, 610, "Collector")
    entity(1110, 365, "Admin")
    process(420, 205, "1.0", "Authenticate and manage profile")
    process(680, 355, "2.0", "Manage pickup request")
    process(680, 575, "3.0", "Assign and update task")
    process(955, 250, "4.0", "Rewards and notifications")
    process(955, 670, "5.0", "Complaints and reports")
    datastore(420, 765, "D1 Users")
    datastore(690, 765, "D2 Pickups")
    datastore(960, 765, "D3 Rewards / Activities")
    flow(295, 195, 300, 195, "")
    flow(540, 235, 600, 320, "user data")
    flow(295, 620, 565, 575, "status")
    flow(800, 355, 1110, 405, "overview")
    flow(1110, 435, 800, 565, "assignment")
    flow(680, 633, 785, 765, "tasks")
    flow(955, 308, 1035, 765, "points")
    flow(955, 728, 1035, 765, "logs")
    flow(420, 263, 495, 765, "accounts")
    out = ASSET_DIR / "figure_dfd.png"
    img.save(out)
    return out


def save_sequence():
    img = Image.new("RGB", (1400, 900), "#FFFFFF")
    d = ImageDraw.Draw(img)
    d.text((55, 35), "Sequence Diagram", fill=f"#{DARK}", font=base.font(38, True))
    actors = [
        (125, "Resident"),
        (365, "GARBIGO Web UI"),
        (610, "Auth / API"),
        (850, "MongoDB"),
        (1090, "Collector"),
        (1270, "Admin"),
    ]
    top = 130
    bottom = 810
    for x, label in actors:
        base.rounded(d, (x - 90, top, x + 90, top + 58), "#F7FAF6", f"#{BORDER}", radius=12, width=2)
        d.text((x, top + 31), label, fill=f"#{DARK}", font=base.font(16, True), anchor="mm")
        d.line((x, top + 58, x, bottom), fill="#94A3B8", width=2)

    def msg(x1, y, x2, text):
        d.line((x1, y, x2, y), fill=f"#{BLUE}", width=3)
        sign = 1 if x2 > x1 else -1
        d.polygon([(x2, y), (x2 - sign * 14, y - 8), (x2 - sign * 14, y + 8)], fill=f"#{BLUE}")
        d.text(((x1 + x2) // 2, y - 23), text, fill=f"#{DARK}", font=base.font(13, True), anchor="mm")

    y = 235
    msg(125, y, 365, "Submit login / pickup request")
    y += 70
    msg(365, y, 610, "Validate token and payload")
    y += 70
    msg(610, y, 850, "Create PickupRequest")
    y += 70
    msg(850, y, 610, "Return saved request")
    y += 70
    msg(1270, y, 610, "Assign collector")
    y += 70
    msg(610, y, 850, "Update assignedDriver")
    y += 70
    msg(610, y, 1090, "Notify assigned task")
    y += 70
    msg(1090, y, 610, "Complete task / upload proof")
    y += 70
    msg(610, y, 850, "Save completion and reward")
    y += 70
    msg(610, y, 365, "Send status and points update")
    out = ASSET_DIR / "figure_sequence.png"
    img.save(out)
    return out


def apply_styles(doc):
    section = doc.sections[0]
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)
    normal = doc.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal.font.size = Pt(12)
    normal.paragraph_format.line_spacing = 1.15
    normal.paragraph_format.space_after = Pt(6)
    for style_name, size in [("Title", 18), ("Heading 1", 16), ("Heading 2", 14), ("Heading 3", 12)]:
        style = doc.styles[style_name]
        style.font.name = "Times New Roman"
        style.font.size = Pt(size)
        style.font.color.rgb = RGBColor.from_string(DARK)


def centered(doc, text, size=12, bold=False, space_after=6):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(space_after)
    r = p.add_run(text)
    r.font.name = "Times New Roman"
    r.font.size = Pt(size)
    r.bold = bold
    return p


def add_caption(doc, text):
    p = doc.add_paragraph(text)
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.runs[0].font.name = "Times New Roman"
    p.runs[0].font.size = Pt(10)
    return p


def add_picture(doc, path, caption, width=6.3):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run()
    r.add_picture(str(path), width=Inches(width))
    add_caption(doc, caption)


def add_toc_line(doc, text):
    p = doc.add_paragraph(text)
    p.paragraph_format.space_after = Pt(2)


def add_heading_same(doc, text, level=1):
    p = doc.add_heading(text, level=level)
    for run in p.runs:
        run.font.name = "Times New Roman"
        run.font.color.rgb = RGBColor.from_string(DARK)
        run.font.size = Pt(16 if level == 1 else 14 if level == 2 else 12)
    return p


base.add_heading = add_heading_same


def build_doc():
    waterfall = save_waterfall()
    usecase = save_usecase()
    activity = save_activity()
    erd = base.save_erd()
    context = save_context()
    dfd = save_dfd()
    sequence = save_sequence()
    gantt = base.save_gantt()
    architecture = base.save_architecture()
    feature_graph = base.save_feature_graph()
    screenshots = [
        ("home", "Home Page"),
        ("login", "Login Page"),
        ("user_dashboard", "User Dashboard"),
        ("new_pickup", "New Pickup Form"),
        ("collector", "Garbage Collector Dashboard"),
        ("admin", "Admin Dashboard"),
        ("admin_rewards", "Reward Catalog and Redemption Tracking"),
        ("profile", "Profile Section"),
    ]
    screenshot_paths = [(caption, base.save_screenshot_placeholder(name, caption)) for name, caption in screenshots]

    doc = Document()
    apply_styles(doc)

    centered(doc, "NEW SUMMIT COLLEGE", 16, True, 20)
    centered(doc, "Institute of Science and Technology", 13, False, 26)
    centered(doc, "Project Report", 14, True, 8)
    centered(doc, "On", 13, False, 8)
    centered(doc, '"Garbigo"', 18, True, 16)
    centered(doc, "Submitted in Partial Fulfillment of the requirement of", 12, False, 4)
    centered(doc, "Bachelors of Science in Computer Science and Information Technology", 12, False, 4)
    centered(doc, "Institute of Science and Technology", 12, False, 4)
    centered(doc, "(BSc. CSIT)", 12, False, 30)
    centered(doc, "New Summit College", 12, False, 34)
    centered(doc, "Submitted by", 12, True, 8)
    centered(doc, "Rakshya Regmi", 12)
    centered(doc, "Sneha Sah", 12)
    centered(doc, "Susmita Rajbanshi", 12, False, 26)
    centered(doc, date.today().strftime("%d %B %Y"), 12)
    doc.add_page_break()

    base.add_heading(doc, "Acknowledgement", 1)
    base.add_para(doc, "It is a great pleasure to extend our gratitude to everyone who helped us throughout the course of this project. We are grateful to our supervisor, college faculty, classmates, and all contributors who provided guidance, suggestions, and support during development.")
    base.add_para(doc, "This updated report is prepared according to the latest version of GARBIGO, including the new Express.js architecture, MongoDB database structure, role-based dashboards, collector assignment flow, reward automation, notification system, profile management, and improved user interface.")
    base.add_para(doc, "With Respect,")
    base.add_para(doc, "Rakshya Regmi\nSneha Sah\nSusmita Rajbanshi")
    doc.add_page_break()

    base.add_heading(doc, "Abstract", 1)
    base.add_para(doc, "Garbigo is a smart garbage collection management system designed to connect residents, garbage collectors, and admins through a structured digital workflow. The system allows users to request waste pickup, track status, submit complaints, earn reward points after successful collection, and redeem available rewards. Garbage collectors can view assigned pickup tasks, update work progress, mark tasks as completed, and manage daily collection activities. Admins can manage users, collectors, assignments, reward catalog records, redemption tracking, complaints, notifications, and operational reports.")
    base.add_para(doc, "The updated system is developed using HTML, CSS, JavaScript, Node.js, Express.js, MongoDB, Mongoose, JWT authentication, Nodemailer, Cloudinary, and role-based middleware. It provides separate dashboards for users, collectors, and admins, stores important records in MongoDB, and supports a more professional waste management workflow.")
    base.add_para(doc, "Keywords: Waste Management, Smart Pickup System, MongoDB, Role-Based Dashboard, Reward Points, Web Application")
    doc.add_page_break()

    base.add_heading(doc, "TABLE OF CONTENTS", 1)
    toc_lines = [
        "Acknowledgement ......................................................................................................... ii",
        "Abstract ........................................................................................................................ iii",
        "List of Figures ............................................................................................................... vi",
        "List of Tables ................................................................................................................ vii",
        "List of Abbreviations .................................................................................................. viii",
        "Chapter 1: Introduction .................................................................................................. 1",
        "1.1. Introduction ......................................................................................................... 1",
        "1.2. Problem Statement .............................................................................................. 1",
        "1.3. Objectives ........................................................................................................... 1",
        "1.4. Scope and Limitation .......................................................................................... 2",
        "1.5. Development Methodology ................................................................................ 2",
        "1.6 Report Organization ............................................................................................. 3",
        "Chapter 2: Background Study And Literature Review .................................................. 4",
        "Chapter 3: System Analysis and System Design ........................................................... 7",
        "Chapter 4: Implementation and Testing ....................................................................... 16",
        "Chapter 5: Conclusion and Enhancement .................................................................... 21",
        "References .................................................................................................................... 23",
        "Appendices ................................................................................................................... 24",
    ]
    for line in toc_lines:
        add_toc_line(doc, line)
    doc.add_page_break()

    base.add_heading(doc, "List of Figures", 1)
    for line in [
        "Figure 1.1: Iterative Waterfall Model",
        "Figure 3.1: Use Case Diagram",
        "Figure 3.2: Activity Diagram",
        "Figure 3.3: ER Diagram",
        "Figure 3.4: Context Diagram",
        "Figure 3.5: Level-1 Data Flow Diagram",
        "Figure 3.6: Sequence Diagram",
        "Figure 4.1: System Architecture Diagram",
        "Figure 4.2: Implemented Feature Coverage Graph",
    ]:
        base.add_para(doc, line)
    doc.add_page_break()

    base.add_heading(doc, "List of Tables", 1)
    base.add_para(doc, "Table 1: Gantt Chart")
    base.add_para(doc, "Table 2: Unit Testing for Garbigo")
    doc.add_page_break()

    base.add_heading(doc, "List of Abbreviations", 1)
    base.add_table(doc, ["Abbreviation", "Full Form"], [
        ("API", "Application Programming Interface"),
        ("CSS", "Cascading Style Sheets"),
        ("DFD", "Data Flow Diagram"),
        ("ERD", "Entity Relationship Diagram"),
        ("HTML", "HyperText Markup Language"),
        ("JS", "JavaScript"),
        ("JWT", "JSON Web Token"),
        ("SMTP", "Simple Mail Transfer Protocol"),
    ])
    doc.add_page_break()

    base.add_heading(doc, "Chapter 1: Introduction", 1)
    base.add_heading(doc, "1.1. Introduction", 2)
    base.add_para(doc, "In many developing communities, waste management remains a major challenge because households do not always have a structured pickup process and garbage collectors do not always receive properly assigned tasks. GARBIGO is a smart garbage collection management system designed to solve this gap by connecting residents, garbage collectors, and admins in one digital platform.")
    base.add_para(doc, "The current version of GARBIGO provides role-based dashboards, pickup scheduling, collector assignment, complaint management, reward points, notification records, profile management, carbon emission estimation, and admin monitoring. It turns the earlier waste-to-recycling idea into a more complete garbage collection management workflow.")
    base.add_heading(doc, "1.2. Problem Statement", 2)
    base.add_para(doc, "The absence of an effective and organized garbage collection process creates problems for residents, collectors, and municipal-style administrators. Residents may not know when waste will be collected, collectors may not receive clear assignments, and admins may not have enough stored data to monitor service quality. Some actions in the previous system only showed alert messages without saving permanent records, which reduced accountability and reporting.")
    base.add_heading(doc, "1.3. Objectives", 2)
    base.add_bullets(doc, [
        "To build a digital platform that simplifies garbage pickup requests and collection management.",
        "To provide separate dashboards for users, garbage collectors, and admins.",
        "To allow admins to assign pickup requests to garbage collectors.",
        "To automatically provide reward points after completed pickups and prevent duplicate rewards.",
        "To store pickup, complaint, activity, notification, reward, and user records in MongoDB.",
        "To improve dashboard routing, navigation, profile management, and UI consistency.",
        "To support cleaner cities by improving waste tracking and carbon-impact awareness.",
    ])
    base.add_heading(doc, "1.4. Scope and Limitation", 2)
    base.add_para(doc, "The scope of GARBIGO includes resident registration, login, pickup requests, pickup history, reward points, reward redemption, complaints, profile update, notifications, collector task management, route-map display, admin user management, collector assignment, reward catalog management, redemption tracking, activity monitoring, and MongoDB-backed data storage.")
    base.add_para(doc, "The system is limited by internet availability, availability of registered collectors, SMTP email configuration, Cloudinary image upload configuration, and manual pickup-weight entry. Advanced GPS live tracking, SMS notifications, IoT smart bins, payment gateway integration, and AI route optimization are future enhancements.")
    base.add_heading(doc, "1.5. Development Methodology", 2)
    base.add_para(doc, "The system is planned based on the iterative waterfall model. Each phase can be reviewed and improved based on feedback, testing results, and system requirements.")
    add_picture(doc, waterfall, "Figure 1.1: Iterative Waterfall Model", 6.3)
    base.add_heading(doc, "1.6 Report Organization", 2)
    base.add_para(doc, "This report is organized into five chapters. Chapter 1 introduces the project, Chapter 2 covers background study and literature review, Chapter 3 explains system analysis and design, Chapter 4 describes implementation and testing, and Chapter 5 presents the conclusion and future enhancements.")

    base.add_heading(doc, "Chapter 2: Background Study And Literature Review", 1)
    base.add_heading(doc, "2.1. Background Study", 2)
    base.add_para(doc, "Rapid urbanization and population growth have increased the pressure on waste collection systems. Many communities still depend on manual communication and irregular collection schedules. A digital system can improve this process by allowing residents to submit requests, collectors to receive assigned work, and admins to monitor the complete workflow.")
    base.add_heading(doc, "2.2. Literature Review", 2)
    base.add_para(doc, "Existing waste-management platforms show that digital tracking, route planning, recycling incentives, and transparent data flow improve operational efficiency. Systems such as Rubicon, Recykal, Waste4Change, Kathmandu Valley municipal models, and SmartBin-style IoT systems demonstrate the importance of dispatch visibility, citizen participation, and accurate reporting.")
    base.add_bullets(doc, [
        "Rubicon uses cloud-based waste and recycling management to connect businesses, municipalities, and haulers.",
        "Recykal supports traceability between waste generators, collectors, recyclers, and brands.",
        "Waste4Change focuses on responsible waste collection, sorting, and recycling with community engagement.",
        "Kathmandu Valley waste-management studies show the need for better scheduling, monitoring, and collection coordination.",
        "SmartBin systems use sensor-based status reporting and route planning to reduce unnecessary collection trips.",
    ])

    base.add_heading(doc, "Chapter 3: System Analysis and System Design", 1)
    base.add_heading(doc, "3.1. System Analysis", 2)
    base.add_para(doc, "System analysis was performed by reviewing the old project report, the current codebase, role responsibilities, dashboard navigation, database models, API routes, and user feedback. The updated system requires strict role separation and persistent database records for all important activities.")
    base.add_heading(doc, "3.1.1. Requirement Analysis", 3)
    base.add_para(doc, "The requirements can be divided into functional and non-functional requirements.")
    base.add_para(doc, "i. Functional Requirement")
    base.add_para(doc, "The functional requirements of the system are described below with the Use Case diagram.")
    add_picture(doc, usecase, "Figure 3.1: Use Case Diagram", 6.3)
    base.add_para(doc, "ii. Non-Functional Requirement")
    base.add_bullets(doc, [
        "Security: The system must protect user accounts with JWT-based authentication and role-based authorization.",
        "Reliability: Pickup, complaint, reward, and notification records must be saved in MongoDB.",
        "Usability: Dashboards must be simple, responsive, and persistent while switching sections.",
        "Maintainability: The folder structure must separate models, routes, modules, services, middleware, and views.",
        "Scalability: The system should support new notification channels, GPS tracking, and route optimization in future versions.",
    ])
    base.add_heading(doc, "3.1.2. Feasibility Analysis", 3)
    base.add_para(doc, "Technical feasibility: The project is technically feasible using Node.js, Express.js, MongoDB, Mongoose, HTML, CSS, and JavaScript. These technologies support the required web application, API, authentication, and database features.")
    base.add_para(doc, "Operational feasibility: The system is operationally feasible because users submit requests, admins assign collectors, and collectors update task progress through clear dashboards.")
    base.add_para(doc, "Economic feasibility: The project can be developed using open-source technologies and free or low-cost development tools.")
    base.add_para(doc, "Schedule feasibility: The project can be completed in phases by prioritizing authentication, dashboard routing, pickup flow, rewards, admin management, and UI polishing.")
    base.add_heading(doc, "3.2 System Design", 2)
    base.add_para(doc, "The system design includes a Gantt chart, activity diagram, ER diagram, context diagram, data flow diagram, sequence diagram, and algorithm used for distance calculation.")
    add_picture(doc, gantt, "Table 1: Gantt Chart", 6.3)
    base.add_heading(doc, "3.2.1. Activity Diagram", 3)
    base.add_para(doc, "The activity diagram shows the flow of actions between the resident, admin system, and garbage collector from login to pickup completion and reward update.")
    add_picture(doc, activity, "Figure 3.2: Activity Diagram", 6.3)
    base.add_heading(doc, "3.2.2 ER Diagram", 3)
    base.add_para(doc, "The ER diagram represents the main MongoDB collections and relationships used by the updated GARBIGO system.")
    add_picture(doc, erd, "Figure 3.3: ER Diagram", 6.3)
    base.add_heading(doc, "3.2.3 Context Diagram", 3)
    base.add_para(doc, "The context diagram shows GARBIGO as one complete system and explains how it communicates with external entities such as residents, collectors, admins, and email services.")
    add_picture(doc, context, "Figure 3.4: Context Diagram", 6.3)
    base.add_heading(doc, "3.2.4 Data flow Diagram", 3)
    base.add_para(doc, "The Level-1 Data Flow Diagram shows how data moves between users, collectors, admins, API processes, and MongoDB data stores.")
    add_picture(doc, dfd, "Figure 3.5: Level-1 Data Flow Diagram", 6.3)
    base.add_heading(doc, "3.2.5 Sequence Diagram", 3)
    base.add_para(doc, "The sequence diagram shows time-ordered interaction between resident, web interface, API, MongoDB, collector, and admin during a pickup request and completion flow.")
    add_picture(doc, sequence, "Figure 3.6: Sequence Diagram", 6.3)
    base.add_heading(doc, "3.2.6 Algorithm", 3)
    base.add_para(doc, "Haversine Formula")
    base.add_para(doc, "The Haversine Formula is used to calculate the distance between two geographic points using latitude and longitude. In GARBIGO, this supports collector-route logic by estimating the distance between pickup locations and available collectors.")
    base.add_para(doc, "Formula: d = 2R * arcsin(sqrt(sin^2((phi2-phi1)/2) + cos(phi1) * cos(phi2) * sin^2((lambda2-lambda1)/2)))")
    base.add_para(doc, "Where d is distance, R is the radius of Earth, phi1 and phi2 are latitudes, and lambda1 and lambda2 are longitudes.")

    base.add_heading(doc, "Chapter 4: Implementation and Testing", 1)
    base.add_heading(doc, "4.1 Implementation", 2)
    base.add_heading(doc, "4.1.1. Tools used", 3)
    base.add_bullets(doc, [
        "HTML was used to structure pages such as home, login, dashboards, profile, request forms, and admin views.",
        "CSS was used for responsive layouts, dashboard styling, cards, spacing, icons, and modern visual design.",
        "JavaScript was used for client-side behavior, dashboard tab rendering, API calls, form validation, map updates, profile preview, and notifications.",
        "Node.js was used as the server-side JavaScript runtime.",
        "Express.js was used for API routes, page routes, middleware, authentication protection, and static file serving.",
        "MongoDB and Mongoose were used to store users, pickups, complaints, notifications, activities, rewards, and transactions.",
        "Nodemailer was used for signup, login, and system email notifications when SMTP is configured correctly.",
        "Cloudinary and Multer were used for profile image upload and avatar management.",
        "Visual Studio Code was used as the development environment.",
    ])
    add_picture(doc, architecture, "Figure 4.1: System Architecture Diagram", 6.3)
    add_picture(doc, feature_graph, "Figure 4.2: Implemented Feature Coverage Graph", 6.3)
    base.add_heading(doc, "4.2. Testing", 2)
    base.add_heading(doc, "4.2.1 Unit Testing", 3)
    base.add_table(doc, ["Tests Code", "Tests", "Preconditions", "Expected Result", "Actual Result", "Status"], [
        ("TC1", "User registration with valid email", "User not registered", "User successfully registered", "User successfully registered", "Pass"),
        ("TC2", "Login with correct credentials", "User registered", "Redirect by role", "Redirect by role", "Pass"),
        ("TC3", "Access dashboard without login", "User not logged in", "Redirect to login page", "Login page displayed", "Pass"),
        ("TC4", "Schedule pickup request", "User logged in", "Pickup request stored", "Pickup request stored", "Pass"),
        ("TC5", "Admin assigns collector", "Pickup request pending", "Assigned collector saved", "Assigned collector saved", "Pass"),
        ("TC6", "Collector views assigned task", "Collector logged in", "Assigned task visible", "Task visible", "Pass"),
        ("TC7", "Collector completes pickup", "Pickup assigned", "Status completed", "Status completed", "Pass"),
        ("TC8", "Automatic reward points", "Pickup completed once", "10 points added once", "Points added once", "Pass"),
        ("TC9", "Reward redemption", "User has enough points", "Redemption saved and balance updated", "Redemption saved", "Pass"),
        ("TC10", "Admin reward catalog CRUD", "Admin logged in", "Catalog add/edit/delete reflected", "Catalog updated", "Pass"),
        ("TC11", "Profile image preview and save", "User logged in", "Avatar preview then persisted", "Avatar saved", "Pass"),
        ("TC12", "Logout and back button", "User logged in", "Session cleared and protected pages blocked", "Protected pages blocked", "Pass"),
    ])

    base.add_heading(doc, "Chapter 5: Conclusion and Enhancement", 1)
    base.add_heading(doc, "5.1 Conclusion", 2)
    base.add_para(doc, "The updated GARBIGO project provides a complete smart garbage collection management workflow. It separates users, garbage collectors, and admins through role-based dashboards, stores important data in MongoDB, supports pickup request management, enables admin assignment, allows collector status updates, automates reward points, tracks reward redemptions, improves profile image upload, and provides notification and activity records.")
    base.add_para(doc, "The project supports sustainable waste management by improving communication, accountability, and digital tracking between residents, collectors, and administrators.")
    base.add_heading(doc, "4.2 Future Recommendations", 2)
    base.add_bullets(doc, [
        "Integrate real GPS tracking and advanced route optimization.",
        "Add SMS and push notification support.",
        "Add IoT smart-bin sensors for automated fill-level reporting.",
        "Add payment gateway support for premium pickup services.",
        "Add municipal reporting dashboards for waste volume, missed pickups, carbon impact, and collector performance.",
        "Add QR or RFID proof-of-service scanning for verified collection records.",
    ])

    base.add_heading(doc, "References", 1)
    base.add_bullets(doc, [
        "Previous GARBIGO project report, garbigo finaleyy.pdf, dated 13 April 2026.",
        "Express.js documentation for routing and middleware.",
        "MongoDB and Mongoose documentation for schema modeling and data persistence.",
        "Nodemailer documentation for SMTP-based email delivery.",
        "Cloudinary documentation for image upload and storage.",
        "Waste management system workflow references including Rubicon, Recykal, Waste4Change, Kathmandu Valley solid waste studies, and SmartBin concepts.",
    ])

    base.add_heading(doc, "Appendices", 1)
    base.add_heading(doc, "Screenshots", 2)
    for idx, (caption, path) in enumerate(screenshot_paths, start=1):
        base.add_para(doc, f"Snapshot {idx}: {caption}")
        add_picture(doc, path, f"Snapshot {idx}: {caption}", 5.9)

    doc.save(DOCX_PATH)
    return DOCX_PATH


if __name__ == "__main__":
    print(build_doc())
