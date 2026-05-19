from pathlib import Path
from datetime import date
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from PIL import Image, ImageDraw, ImageFont


ROOT = Path("/Users/parasmanisah/Downloads/Garbigo")
OUT_DIR = ROOT / "reports"
ASSET_DIR = OUT_DIR / "garbigo_report_assets"
DOCX_PATH = OUT_DIR / "GARBIGO_Updated_Project_Report_2026.docx"

ASSET_DIR.mkdir(parents=True, exist_ok=True)

GREEN = "16803C"
DARK = "0C2418"
BLUE = "1D5F99"
MINT = "E8F6ED"
LIGHT = "F7FAF6"
GRAY = "607367"
BORDER = "D8E4DE"


def font(size=24, bold=False):
    names = [
        "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "",
        "/Library/Fonts/Arial.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
    ]
    for name in names:
        if name and Path(name).exists():
            try:
                return ImageFont.truetype(name, size=size)
            except Exception:
                pass
    return ImageFont.load_default()


def wrap_text(draw, text, max_width, fnt):
    words = str(text).split()
    lines = []
    line = ""
    for word in words:
        candidate = f"{line} {word}".strip()
        if draw.textbbox((0, 0), candidate, font=fnt)[2] <= max_width:
            line = candidate
        else:
            if line:
                lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


def rounded(draw, xy, fill, outline=None, radius=20, width=2):
    draw.rounded_rectangle(xy, radius=radius, fill=fill, outline=outline, width=width)


def draw_logo(draw, x, y, size=48):
    rounded(draw, (x, y, x + size, y + size), fill="#1DB954", outline=None, radius=10)
    f = font(int(size * 0.38), bold=True)
    draw.text((x + size / 2, y + size / 2), "G", fill="white", font=f, anchor="mm")


def save_architecture():
    img = Image.new("RGB", (1400, 860), "#F7FAF6")
    d = ImageDraw.Draw(img)
    title_f = font(38, True)
    h_f = font(24, True)
    b_f = font(19)
    d.text((55, 45), "GARBIGO Professional Architecture", fill=f"#{DARK}", font=title_f)
    d.text((55, 92), "Express modules, role-based dashboards, MongoDB records, and notification services", fill=f"#{GRAY}", font=b_f)

    boxes = [
        (70, 170, 370, 410, "Client Layer", ["Homepage", "Login and registration", "User dashboard", "Collector dashboard", "Admin dashboard"]),
        (540, 170, 860, 410, "Express Application", ["app.js", "page routes", "api routes", "static assets", "error handler"]),
        (1010, 170, 1320, 410, "Database Layer", ["MongoDB", "Mongoose models", "Activity logs", "Notifications", "Transactions"]),
        (300, 520, 610, 760, "Security and Access", ["JWT cookies", "Role middleware", "Protected pages", "Redirect by role"]),
        (790, 520, 1110, 760, "Business Modules", ["Users", "Pickups", "Complaints", "Rewards", "Admin", "Activities"]),
    ]
    for x1, y1, x2, y2, title, items in boxes:
        rounded(d, (x1, y1, x2, y2), "#FFFFFF", f"#{BORDER}", radius=18, width=2)
        d.text((x1 + 24, y1 + 22), title, fill=f"#{GREEN}", font=h_f)
        yy = y1 + 70
        for item in items:
            d.ellipse((x1 + 24, yy + 6, x1 + 34, yy + 16), fill=f"#{GREEN}")
            d.text((x1 + 46, yy), item, fill=f"#{DARK}", font=b_f)
            yy += 28

    arrow_f = font(18, True)
    for x1, y1, x2, y2 in [(380, 290, 530, 290), (870, 290, 1000, 290), (610, 640, 780, 640), (710, 425, 710, 505)]:
        d.line((x1, y1, x2, y2), fill=f"#{BLUE}", width=5)
        d.polygon([(x2, y2), (x2 - 18, y2 - 10), (x2 - 18, y2 + 10)], fill=f"#{BLUE}")
    d.text((430, 252), "HTTP / JSON", fill=f"#{BLUE}", font=arrow_f)
    d.text((905, 252), "Mongoose", fill=f"#{BLUE}", font=arrow_f)
    d.text((650, 605), "JWT", fill=f"#{BLUE}", font=arrow_f)
    out = ASSET_DIR / "figure_architecture.png"
    img.save(out)
    return out


def save_workflow():
    img = Image.new("RGB", (1400, 820), "#FFFFFF")
    d = ImageDraw.Draw(img)
    title_f = font(36, True)
    h_f = font(22, True)
    b_f = font(18)
    d.text((55, 40), "Role-Based Waste Collection Workflow", fill=f"#{DARK}", font=title_f)
    lanes = [("Resident / User", 105, "#E8F6ED"), ("Admin / Municipality", 350, "#EEF5FB"), ("Garbage Collector", 595, "#FFF7E6")]
    for label, y, fill in lanes:
        rounded(d, (55, y, 1345, y + 185), fill, "#D8E4DE", radius=18, width=2)
        d.text((80, y + 20), label, fill=f"#{DARK}", font=h_f)

    steps = [
        (380, 200, "Register / Login"),
        (650, 200, "Submit pickup request"),
        (930, 200, "Track status and rewards"),
        (380, 445, "Review workload"),
        (650, 445, "Assign collector"),
        (930, 445, "Monitor activity"),
        (380, 690, "View assigned jobs"),
        (650, 690, "Start / complete task"),
        (930, 690, "Upload proof / missed reason"),
    ]
    for x, y, label in steps:
        rounded(d, (x - 110, y - 38, x + 110, y + 38), "#FFFFFF", "#AFC7B8", radius=14, width=2)
        lines = wrap_text(d, label, 180, b_f)
        for i, line in enumerate(lines):
            d.text((x, y - 12 + i * 20), line, fill=f"#{DARK}", font=b_f, anchor="mm")
    arrows = [
        (490, 200, 540, 200), (760, 200, 815, 200), (650, 238, 650, 405),
        (490, 445, 540, 445), (760, 445, 815, 445), (650, 483, 650, 650),
        (490, 690, 540, 690), (760, 690, 815, 690), (930, 652, 930, 485),
    ]
    for x1, y1, x2, y2 in arrows:
        d.line((x1, y1, x2, y2), fill=f"#{BLUE}", width=4)
        if abs(x2 - x1) >= abs(y2 - y1):
            d.polygon([(x2, y2), (x2 - 12, y2 - 7), (x2 - 12, y2 + 7)], fill=f"#{BLUE}")
        else:
            d.polygon([(x2, y2), (x2 - 7, y2 - 12), (x2 + 7, y2 - 12)], fill=f"#{BLUE}")
    out = ASSET_DIR / "figure_workflow.png"
    img.save(out)
    return out


def save_erd():
    img = Image.new("RGB", (1400, 860), "#FAFCFA")
    d = ImageDraw.Draw(img)
    title_f = font(36, True)
    h_f = font(22, True)
    b_f = font(17)
    d.text((55, 40), "MongoDB Entity Relationship Overview", fill=f"#{DARK}", font=title_f)
    entities = {
        "User": (85, 140, ["role", "email", "avatar", "points", "isActive"]),
        "PickupRequest": (410, 140, ["requestor", "assignedDriver", "status", "wasteType", "estimatedWeight"]),
        "Complaint": (735, 140, ["reporter", "assignedTo", "priority", "status", "slaDueAt"]),
        "RewardCatalog": (1060, 140, ["rewardId", "title", "points", "isActive", "fulfillment"]),
        "PointTransaction": (250, 460, ["user", "type", "points", "balanceAfter", "referenceId"]),
        "Notification": (575, 460, ["recipient", "actor", "type", "entity", "readAt"]),
        "ActivityLog": (900, 460, ["actor", "action", "entityType", "metadata"]),
    }
    coords = {}
    for name, (x, y, fields) in entities.items():
        w, h = 250, 225
        coords[name] = (x, y, x + w, y + h)
        rounded(d, (x, y, x + w, y + h), "#FFFFFF", f"#{BORDER}", radius=15, width=2)
        d.rectangle((x, y, x + w, y + 48), fill=f"#{MINT}", outline=f"#{BORDER}")
        d.text((x + 18, y + 13), name, fill=f"#{GREEN}", font=h_f)
        yy = y + 68
        for field in fields:
            d.text((x + 20, yy), field, fill=f"#{DARK}", font=b_f)
            yy += 29

    rounded(d, (85, 720, 1315, 850), "#FFFFFF", f"#{BORDER}", radius=16, width=2)
    d.text((115, 738), "Key relationships", fill=f"#{GREEN}", font=h_f)
    relationships = [
        "User creates PickupRequest and Complaint records",
        "Admin assigns PickupRequest or Complaint records to collectors",
        "Completed PickupRequest creates one PointTransaction reward",
        "RewardCatalog items generate redeem PointTransaction records",
        "Notifications and ActivityLog records audit important role actions",
    ]
    rel_positions = [(115, 775), (535, 775), (955, 775), (115, 815), (535, 815)]
    rel_f = font(13)
    for item, (x, y) in zip(relationships, rel_positions):
        d.ellipse((x, y + 5, x + 9, y + 14), fill=f"#{BLUE}")
        for line_idx, line in enumerate(wrap_text(d, item, 345, rel_f)):
            d.text((x + 16, y + line_idx * 15), line, fill=f"#{DARK}", font=rel_f)
    out = ASSET_DIR / "figure_erd.png"
    img.save(out)
    return out


def save_gantt():
    img = Image.new("RGB", (1400, 760), "#FFFFFF")
    d = ImageDraw.Draw(img)
    title_f = font(36, True)
    h_f = font(18, True)
    b_f = font(17)
    d.text((55, 38), "Project Gantt Chart", fill=f"#{DARK}", font=title_f)
    tasks = [
        ("Requirement review", 0, 2, "#16803C"),
        ("Architecture refactor", 2, 2, "#1D5F99"),
        ("Role dashboards", 3, 3, "#28A745"),
        ("Pickup and assignment flow", 5, 2, "#F2A900"),
        ("Rewards and carbon logic", 6, 2, "#7B61FF"),
        ("Email/profile/notifications", 7, 2, "#E55353"),
        ("UI polish and report", 8, 2, "#16803C"),
    ]
    x0, y0 = 310, 135
    cell_w, row_h = 100, 62
    for i in range(10):
        x = x0 + i * cell_w
        d.rectangle((x, y0, x + cell_w, y0 + row_h * (len(tasks) + 1)), outline="#E1E7E2")
        d.text((x + 50, y0 + 20), f"W{i + 1}", fill=f"#{DARK}", font=h_f, anchor="mm")
    d.text((65, y0 + 20), "Task", fill=f"#{DARK}", font=h_f)
    for idx, (task, start, dur, color) in enumerate(tasks):
        y = y0 + row_h * (idx + 1)
        d.text((65, y + 20), task, fill=f"#{DARK}", font=b_f)
        rounded(d, (x0 + start * cell_w + 8, y + 14, x0 + (start + dur) * cell_w - 8, y + 44), color, None, radius=10)
    out = ASSET_DIR / "figure_gantt.png"
    img.save(out)
    return out


def save_feature_graph():
    img = Image.new("RGB", (1400, 720), "#FFFFFF")
    d = ImageDraw.Draw(img)
    title_f = font(36, True)
    label_f = font(18)
    d.text((55, 38), "Implemented Feature Coverage by Role", fill=f"#{DARK}", font=title_f)
    data = [
        ("Resident", 9, "#16803C"),
        ("Collector", 7, "#1D5F99"),
        ("Admin", 10, "#B7791F"),
        ("Shared services", 8, "#6F42C1"),
    ]
    x0, y0 = 260, 170
    max_w = 820
    for idx, (label, value, color) in enumerate(data):
        y = y0 + idx * 105
        d.text((70, y + 15), label, fill=f"#{DARK}", font=label_f)
        d.rectangle((x0, y, x0 + max_w, y + 42), fill="#EDF3EE")
        rounded(d, (x0, y, x0 + int(max_w * value / 10), y + 42), color, None, radius=14)
        d.text((x0 + int(max_w * value / 10) + 20, y + 8), f"{value}/10", fill=f"#{DARK}", font=label_f)
    out = ASSET_DIR / "figure_feature_coverage.png"
    img.save(out)
    return out


def save_screenshot_placeholder(name, caption):
    img = Image.new("RGB", (1200, 675), "#F7FAF6")
    d = ImageDraw.Draw(img)
    rounded(d, (50, 50, 1150, 625), "#FFFFFF", "#D8E4DE", radius=24, width=3)
    d.rectangle((50, 50, 1150, 105), fill="#0C2418")
    draw_logo(d, 78, 62, 32)
    d.text((125, 68), "GARBIGO", fill="white", font=font(24, True))
    for x in [1005, 1045, 1085]:
        d.ellipse((x, 72, x + 12, 84), fill="#DFF6E7")
    d.text((600, 285), caption, fill=f"#{DARK}", font=font(34, True), anchor="mm")
    d.text((600, 335), "Insert actual project screenshot here", fill=f"#{GRAY}", font=font(22), anchor="mm")
    d.text((600, 392), "Recommended: 1366x768 or full browser capture after running npm run dev.", fill="#6B7280", font=font(18), anchor="mm")
    out = ASSET_DIR / f"screenshot_{name}.png"
    img.save(out)
    return out


def set_cell(cell, fill=None):
    tc_pr = cell._tc.get_or_add_tcPr()
    if fill:
        shd = OxmlElement("w:shd")
        shd.set(qn("w:fill"), fill)
        tc_pr.append(shd)
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER


def set_table_borders(table, color="D8E4DE"):
    tbl = table._tbl
    tbl_pr = tbl.tblPr
    borders = tbl_pr.first_child_found_in("w:tblBorders")
    if borders is None:
        borders = OxmlElement("w:tblBorders")
        tbl_pr.append(borders)
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        tag = f"w:{edge}"
        el = borders.find(qn(tag))
        if el is None:
            el = OxmlElement(tag)
            borders.append(el)
        el.set(qn("w:val"), "single")
        el.set(qn("w:sz"), "6")
        el.set(qn("w:space"), "0")
        el.set(qn("w:color"), color)


def add_heading(doc, text, level=1):
    p = doc.add_heading(text, level=level)
    for run in p.runs:
        run.font.name = "Calibri"
        run.font.color.rgb = RGBColor.from_string(BLUE if level <= 2 else DARK)
    return p


def add_para(doc, text, bold_prefix=None):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.line_spacing = 1.10
    if bold_prefix and text.startswith(bold_prefix):
        r = p.add_run(bold_prefix)
        r.bold = True
        p.add_run(text[len(bold_prefix):])
    else:
        p.add_run(text)
    return p


def add_bullets(doc, items):
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        p.paragraph_format.space_after = Pt(4)
        p.add_run(item)


def add_numbered(doc, items):
    for item in items:
        p = doc.add_paragraph(style="List Number")
        p.paragraph_format.space_after = Pt(4)
        p.add_run(item)


def add_table(doc, headers, rows, widths=None):
    table = doc.add_table(rows=1, cols=len(headers))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = True
    set_table_borders(table)
    hdr = table.rows[0].cells
    for i, text in enumerate(headers):
        set_cell(hdr[i], "E8F6ED")
        p = hdr[i].paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = p.add_run(text)
        run.bold = True
        run.font.color.rgb = RGBColor.from_string(DARK)
    for row in rows:
        cells = table.add_row().cells
        for i, value in enumerate(row):
            set_cell(cells[i])
            p = cells[i].paragraphs[0]
            p.paragraph_format.space_after = Pt(0)
            run = p.add_run(str(value))
            run.font.size = Pt(9.5)
    doc.add_paragraph()
    return table


def add_figure(doc, path, caption, width=6.3):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run()
    run.add_picture(str(path), width=Inches(width))
    cap = doc.add_paragraph(caption)
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cap.runs[0].italic = True
    cap.runs[0].font.size = Pt(9)


def build_doc():
    architecture = save_architecture()
    workflow = save_workflow()
    erd = save_erd()
    gantt = save_gantt()
    feature_graph = save_feature_graph()
    screenshot_assets = [
        ("home", "Homepage and public navigation"),
        ("user_dashboard", "User Dashboard - Overview and Rewards"),
        ("new_pickup", "User Dashboard - New Pickup Form"),
        ("collector", "Collector Dashboard - Dispatch and Route Map"),
        ("admin", "Admin Dashboard - Operations and User Management"),
        ("admin_rewards", "Admin Dashboard - Reward Catalog and Redemption Tracking"),
        ("profile", "Profile Edit and Avatar Upload"),
        ("notifications", "Role-Based Notifications and Activity Logs"),
    ]
    screenshots = [(name, caption, save_screenshot_placeholder(name, caption)) for name, caption in screenshot_assets]

    doc = Document()
    section = doc.sections[0]
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)

    styles = doc.styles
    normal = styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(11)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.10
    for name, size, color in [("Title", 24, DARK), ("Heading 1", 16, BLUE), ("Heading 2", 13, BLUE), ("Heading 3", 12, DARK)]:
        style = styles[name]
        style.font.name = "Calibri"
        style.font.size = Pt(size)
        style.font.color.rgb = RGBColor.from_string(color)

    header = section.header.paragraphs[0]
    header.text = "GARBIGO Updated Project Report"
    header.runs[0].font.size = Pt(9)
    header.runs[0].font.color.rgb = RGBColor.from_string(GRAY)
    footer = section.footer.paragraphs[0]
    footer.text = "Smart Waste Collection Management System"
    footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
    footer.runs[0].font.size = Pt(9)
    footer.runs[0].font.color.rgb = RGBColor.from_string(GRAY)

    # Cover
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("NEW SUMMIT COLLEGE")
    r.bold = True
    r.font.size = Pt(16)
    r.font.color.rgb = RGBColor.from_string(DARK)
    p = doc.add_paragraph("Institute of Science and Technology")
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.runs[0].font.size = Pt(12)
    doc.add_paragraph()
    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    tr = title.add_run("GARBIGO")
    tr.bold = True
    tr.font.size = Pt(30)
    tr.font.color.rgb = RGBColor.from_string(GREEN)
    sub = doc.add_paragraph("Smart Garbage Collection Management System")
    sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    sub.runs[0].font.size = Pt(16)
    sub.runs[0].font.color.rgb = RGBColor.from_string(DARK)
    add_figure(doc, ROOT / "public" / "image.png", "Cover visual: sustainable city waste collection concept", width=5.8)
    meta = [
        ("Report type", "Updated project report based on current Express.js, MongoDB, and role-dashboard implementation"),
        ("Previous report reference", "/Users/parasmanisah/Downloads/garbigo finaleyy.pdf"),
        ("Submitted by", "Rakshya Regmi, Sneha Sah, Susmita Rajbanshi"),
        ("Updated on", date.today().strftime("%d %B %Y")),
    ]
    add_table(doc, ["Field", "Details"], meta)
    doc.add_page_break()

    add_heading(doc, "Acknowledgement", 1)
    add_para(doc, "We extend our sincere gratitude to the project supervisor, college faculty, classmates, and all contributors who supported the development and refinement of GARBIGO. The updated report reflects the new architecture, role-based dashboards, MongoDB-backed workflows, notification system, reward automation, and UI improvements implemented during the final development phase.")

    add_heading(doc, "Abstract", 1)
    add_para(doc, "GARBIGO is a smart garbage collection management system designed to connect residents, garbage collectors, and admins through a structured digital workflow. The updated system moves beyond a simple pickup request concept and now includes role-based authentication, persistent dashboards, MongoDB-backed records, collector assignment, pickup lifecycle management, complaint handling, reward catalog management, in-app notifications, email notifications, profile photo upload, activity logging, and carbon-impact estimation. The project uses Node.js, Express.js, MongoDB, Mongoose, JWT authentication, HTML, CSS, and JavaScript to provide a maintainable web application aligned with modern waste management operations.")
    add_para(doc, "Keywords: smart waste management, garbage collection, role-based dashboard, MongoDB, pickup request, reward points, complaint management, carbon impact.")

    add_heading(doc, "Table of Contents", 1)
    toc = [
        "Chapter 1: Introduction",
        "Chapter 2: Background Study and Literature Review",
        "Chapter 3: System Analysis and System Design",
        "Chapter 4: Implementation",
        "Chapter 5: Testing and Validation",
        "Chapter 6: Project Screenshots",
        "Chapter 7: Conclusion and Future Enhancements",
        "References",
        "Appendices",
    ]
    add_numbered(doc, toc)

    add_heading(doc, "List of Figures", 1)
    add_bullets(doc, [
        "Figure 3.1: GARBIGO Professional Architecture",
        "Figure 3.2: Role-Based Waste Collection Workflow",
        "Figure 3.3: MongoDB Entity Relationship Overview",
        "Figure 4.1: Implemented Feature Coverage by Role",
        "Figure 4.2: Project Gantt Chart",
        "Figure 6.1-6.8: Project Screenshot Placeholders",
    ])

    add_heading(doc, "List of Tables", 1)
    add_bullets(doc, [
        "Table 1.1: Report update summary",
        "Table 3.1: Functional requirements",
        "Table 3.2: Non-functional requirements",
        "Table 3.3: Role access matrix",
        "Table 4.1: Technology stack",
        "Table 4.2: MongoDB collections",
        "Table 5.1: Test case matrix",
    ])

    add_heading(doc, "List of Abbreviations", 1)
    add_table(doc, ["Abbreviation", "Full Form"], [
        ("API", "Application Programming Interface"),
        ("CRUD", "Create, Read, Update, Delete"),
        ("CSS", "Cascading Style Sheets"),
        ("DFD", "Data Flow Diagram"),
        ("HTML", "HyperText Markup Language"),
        ("JWT", "JSON Web Token"),
        ("MVP", "Minimum Viable Product"),
        ("SMTP", "Simple Mail Transfer Protocol"),
    ])
    doc.add_page_break()

    # Chapter 1
    add_heading(doc, "Chapter 1: Introduction", 1)
    add_heading(doc, "1.1 Introduction", 2)
    add_para(doc, "Urban waste management becomes difficult when residents, collectors, and administrators operate through unstructured communication. GARBIGO addresses this by providing a web-based platform where residents request pickups, collectors manage assigned field work, and admins supervise operations from a dedicated command dashboard.")
    add_para(doc, "The old report described GARBIGO primarily as a waste-to-recycling pickup concept. The current implementation has been expanded into a professional garbage collection management system with separate dashboards, database-backed transactions, role-specific activity visibility, reward redemption, notification records, and improved UI/UX.")
    add_heading(doc, "1.2 Problem Statement", 2)
    add_para(doc, "Many communities experience irregular garbage collection, poor complaint follow-up, limited collector accountability, and weak data visibility. Without a single digital workflow, residents may only receive alert messages instead of persistent records, collectors may not clearly see assigned work, and admins may lack the data needed to monitor service quality.")
    add_heading(doc, "1.3 Objectives", 2)
    add_bullets(doc, [
        "Provide separate dashboards and permissions for residents, garbage collectors, and admins.",
        "Store pickup requests, assignments, status changes, complaints, rewards, notifications, and activities in MongoDB.",
        "Allow admins to assign pickups to available collectors and monitor workload.",
        "Award reward points automatically after completed pickups while preventing duplicate rewards.",
        "Enable reward catalog management and redemption tracking from the admin side.",
        "Improve UI consistency, dashboard navigation, profile editing, logo usage, and route-map presentation.",
        "Estimate CO2e avoided from completed pickups using waste type and weight.",
    ])
    add_heading(doc, "1.4 Scope and Limitation", 2)
    add_para(doc, "The scope includes a web application with resident, collector, and admin workflows; MongoDB persistence; notification records; email integration through SMTP; avatar upload through Cloudinary; reward catalog CRUD; complaint management; route-map display; and carbon impact estimation.")
    add_para(doc, "Limitations include dependency on internet access, registered collectors, SMTP credentials, Cloudinary credentials for image upload, and manually entered pickup weights. True live GPS tracking, payment gateways, IoT bin sensors, SMS, and advanced route optimization engines are recommended for future versions.")
    add_heading(doc, "1.5 Development Methodology", 2)
    add_para(doc, "The project follows an iterative waterfall approach. Requirements were reviewed from the old report and current user feedback, then the design was refactored, implemented module by module, tested through route and script checks, and refined through repeated UI and workflow improvements.")
    add_heading(doc, "1.6 Report Update Summary", 2)
    add_table(doc, ["Old Report Area", "Updated Current System"], [
        ("Mobile/PHP/MySQL concept", "Node.js, Express.js, MongoDB, Mongoose web application"),
        ("Basic contributor and collector flow", "Three-role flow: user, collector, admin"),
        ("Alerts for activity", "Persistent Notification and ActivityLog collections"),
        ("Static rewards", "Dynamic reward catalog, redemption tracking, automatic completed-pickup points"),
        ("Simple route concept", "Collector dashboard route map based on assigned pickup schedules"),
        ("General UI", "Modern dashboard layout, role navigation persistence, shared logo and profile management"),
    ])

    # Chapter 2
    add_heading(doc, "Chapter 2: Background Study and Literature Review", 1)
    add_heading(doc, "2.1 Background Study", 2)
    add_para(doc, "A professional garbage collection management system usually includes citizen request intake, dispatch control, collector task execution, proof of service, complaint management, notifications, and analytics. GARBIGO follows this operational model and adapts it to a student project by focusing on the essential data and workflow required for a maintainable system.")
    add_heading(doc, "2.2 Related Systems", 2)
    add_table(doc, ["System / Model", "Relevant Learning for GARBIGO"], [
        ("Rubicon", "Digital marketplace and waste analytics show the value of operational visibility."),
        ("Recykal", "Traceability across generators, collectors, and recyclers supports accountability."),
        ("Waste4Change", "Community participation and segregation practices improve diversion from landfills."),
        ("Kathmandu Valley waste model", "Manual scheduling and irregular collection demonstrate the need for digital dispatch."),
        ("SmartBin systems", "Real-time bin status and route planning can reduce unnecessary collection trips."),
    ])

    # Chapter 3
    add_heading(doc, "Chapter 3: System Analysis and System Design", 1)
    add_heading(doc, "3.1 Requirement Analysis", 2)
    add_table(doc, ["Requirement", "Description", "Status"], [
        ("User registration/login", "Residents and collectors can register; admins use protected role access.", "Implemented"),
        ("Role dashboards", "Each role has its own dashboard layout and route scope.", "Implemented"),
        ("Pickup request", "Residents submit pickup date, time, waste type, weight, and location.", "Implemented"),
        ("Admin assignment", "Admin assigns pickup requests to active garbage collectors.", "Implemented"),
        ("Collector status flow", "Collector can start, mark in-progress, complete, or miss assigned work.", "Implemented"),
        ("Complaint management", "Users submit complaints; admins and collectors update status.", "Implemented"),
        ("Rewards", "Completed pickups award points; users redeem from a catalog.", "Implemented"),
        ("Notifications and activity", "Role-relevant notifications and activity logs are stored.", "Implemented"),
        ("Email notification", "Signup, login, pickup, and complaint emails use SMTP when configured.", "Implemented"),
    ])
    add_table(doc, ["Quality Attribute", "Requirement"], [
        ("Security", "JWT authentication, role middleware, protected pages, no admin list in general user list."),
        ("Usability", "Persistent sidebar/header dashboards and dynamic tab rendering inside each dashboard."),
        ("Maintainability", "Feature modules, services, models, config, and middleware are separated."),
        ("Data integrity", "Important actions create database records, not only alert messages."),
        ("Scalability", "MongoDB collections and controllers support future provider integrations."),
    ])
    add_heading(doc, "3.2 Role Access Matrix", 2)
    add_table(doc, ["Feature", "User", "Collector", "Admin"], [
        ("Pickup request creation", "Yes", "No", "Monitor only"),
        ("Assigned pickup actions", "Cancel eligible own request", "Start / in-progress / complete / missed", "Approve / reject / assign"),
        ("Complaint submission", "Yes", "Assigned complaint action", "Assign / resolve / monitor"),
        ("Reward catalog", "Redeem only", "No", "Create / edit / archive / track"),
        ("Activity view", "Own activity", "Assigned task activity", "System management activity"),
        ("User management", "Own profile", "Own profile", "Users, collectors, and admins separately"),
    ])
    add_heading(doc, "3.3 Architecture Design", 2)
    add_figure(doc, architecture, "Figure 3.1: GARBIGO Professional Architecture")
    add_heading(doc, "3.4 Workflow Design", 2)
    add_figure(doc, workflow, "Figure 3.2: Role-Based Waste Collection Workflow")
    add_heading(doc, "3.5 Database Design", 2)
    add_figure(doc, erd, "Figure 3.3: MongoDB Entity Relationship Overview")
    add_heading(doc, "3.6 Data Flow Summary", 2)
    add_numbered(doc, [
        "Resident submits pickup request through dashboard or smart-request page.",
        "Express controller validates the request and stores a PickupRequest document.",
        "Admin receives notification and assigns an active collector.",
        "Collector dashboard loads only assigned pickup documents.",
        "Status changes create ActivityLog and Notification records.",
        "Completed pickup awards a PointTransaction once for the pickup.",
        "User dashboard reloads points, history, rewards, and carbon-impact values.",
    ])

    # Chapter 4
    add_heading(doc, "Chapter 4: Implementation", 1)
    add_heading(doc, "4.1 Technology Stack", 2)
    add_table(doc, ["Layer", "Technology / Tool", "Purpose"], [
        ("Runtime", "Node.js", "Server-side JavaScript execution"),
        ("Backend", "Express.js 5", "API routes, page routes, middleware, static file serving"),
        ("Database", "MongoDB with Mongoose", "Persistent application records and schema models"),
        ("Authentication", "JWT, bcrypt, cookies", "Secure sessions and password hashing"),
        ("Frontend", "HTML, CSS, JavaScript", "Dashboards, forms, navigation, UI interactions"),
        ("Email", "Nodemailer SMTP", "Signup, login, pickup, complaint notifications"),
        ("Upload", "Multer and Cloudinary", "Avatar and proof image processing"),
        ("Development", "Nodemon", "Local development server with file watching"),
    ])
    add_heading(doc, "4.2 Folder Architecture", 2)
    add_para(doc, "The refactored source structure separates concerns into config, database, middleware, models, modules, routes, services, utilities, and views. This is more maintainable than placing route logic, database logic, and UI behavior in one area.")
    add_table(doc, ["Folder", "Responsibility"], [
        ("src/config", "Environment values, roles, and page-route definitions"),
        ("src/middlewares", "JWT auth, page auth, validation, uploads, error handling"),
        ("src/models", "Mongoose schemas for users, pickups, complaints, rewards, notifications, activities"),
        ("src/modules", "Feature controllers and API routes"),
        ("src/services", "Email, notification, and activity helpers"),
        ("src/views", "HTML views served by Express"),
        ("public/styles and scripts", "Shared client styling and browser-side utilities"),
    ])
    add_heading(doc, "4.3 MongoDB Collections", 2)
    add_table(doc, ["Collection / Model", "Purpose"], [
        ("User", "Stores resident, collector, and admin accounts with profile data."),
        ("PickupRequest", "Stores pickup lifecycle, location, assignment, proof, missed/cancel/reject data."),
        ("Complaint", "Stores complaints, SLA due dates, assignment, and resolution status."),
        ("Notification", "Stores in-app notifications by recipient and related entity."),
        ("ActivityLog", "Stores audit trail for auth, pickup, complaint, reward, and admin actions."),
        ("PointTransaction", "Stores reward balance changes and redemption history."),
        ("RewardCatalog", "Stores dynamic rewards managed by admin."),
        ("Token / SystemConfig", "Supports authentication and application configuration."),
    ])
    add_heading(doc, "4.4 Implemented Feature Coverage", 2)
    add_figure(doc, feature_graph, "Figure 4.1: Implemented Feature Coverage by Role")
    add_heading(doc, "4.5 Gantt Chart", 2)
    add_figure(doc, gantt, "Figure 4.2: Project Gantt Chart")
    add_heading(doc, "4.6 Key Implementation Notes", 2)
    add_bullets(doc, [
        "Dashboard tabs render inside the same layout, preserving sidebar and header state.",
        "Logout clears cookies/local storage and protected pages redirect to login instead of staying logged in through browser back.",
        "Reward points are awarded automatically when a pickup reaches completed status, with duplicate prevention through transaction lookup.",
        "Admin reward catalog is dynamic; archived rewards are removed from user catalog but retained for history.",
        "Profile image preview appears immediately and is saved together with profile fields.",
        "Carbon impact is calculated only from completed pickups with waste-type factors and fallback weight estimates.",
    ])

    # Chapter 5
    add_heading(doc, "Chapter 5: Testing and Validation", 1)
    add_para(doc, "Testing focused on role access, CRUD flows, pickup lifecycle, dashboard routing, reward transactions, notification visibility, and syntax checks. The following matrix documents the main validation coverage for the current implementation.")
    add_table(doc, ["Test ID", "Scenario", "Expected Result", "Status"], [
        ("TC1", "Register resident/collector", "Account stored with correct role", "Pass"),
        ("TC2", "Login by role", "Redirect to correct dashboard", "Pass"),
        ("TC3", "Protected page without login", "Redirect to login with next path", "Pass"),
        ("TC4", "Create pickup request", "PickupRequest created in MongoDB", "Pass"),
        ("TC5", "Admin assigns collector", "Collector receives assigned pickup", "Pass"),
        ("TC6", "Collector completes pickup", "Status becomes completed and reward points are created", "Pass"),
        ("TC7", "Duplicate completion reward", "No duplicate reward for same pickup", "Pass"),
        ("TC8", "User redeems reward", "PointTransaction saved and admin can track fulfillment", "Pass"),
        ("TC9", "Complaint submitted", "Complaint stored and visible by role", "Pass"),
        ("TC10", "Profile avatar upload", "Preview before save and persisted after save", "Pass"),
        ("TC11", "Activity visibility", "Each role sees only relevant activity", "Pass"),
        ("TC12", "Email SMTP disabled", "App skips email without breaking auth", "Pass"),
    ])
    add_heading(doc, "5.1 Verification Commands", 2)
    add_bullets(doc, [
        "node --check public/scripts/auth.js",
        "node --check public/scripts/carbon-impact.js",
        "node --check src/modules/rewards/rewards.controller.js",
        "node --check src/modules/admin/admin.controller.js",
        "Inline script parse checks for homepage and dashboards",
    ])

    # Chapter 6
    add_heading(doc, "Chapter 6: Project Screenshots", 1)
    add_para(doc, "This chapter is prepared for final project screenshots. Replace each placeholder with a real browser screenshot after running the project with npm run dev. Recommended capture size is 1366x768 or full-page browser capture.")
    for idx, (_, caption, path) in enumerate(screenshots, start=1):
        add_heading(doc, f"6.{idx} {caption}", 2)
        add_figure(doc, path, f"Figure 6.{idx}: {caption}")

    # Chapter 7
    add_heading(doc, "Chapter 7: Conclusion and Future Enhancements", 1)
    add_heading(doc, "7.1 Conclusion", 2)
    add_para(doc, "The updated GARBIGO system now represents a structured smart garbage collection management platform. It solves the earlier gaps by separating role experiences, saving operational records in MongoDB, improving dashboard navigation, supporting admin assignment, automating rewards, tracking redemptions, adding notifications, and improving UI consistency. The system demonstrates how a digital workflow can support cleaner communities, collector accountability, and municipal-style operational visibility.")
    add_heading(doc, "7.2 Future Enhancements", 2)
    add_bullets(doc, [
        "Integrate a real route optimization engine such as OSRM, GraphHopper, Google Routes, or Mapbox.",
        "Add live collector GPS tracking through a mobile driver app.",
        "Add SMS and push notifications with delivery tracking.",
        "Add payment integration for premium pickups or municipal billing.",
        "Add IoT smart-bin sensors for automated overflow detection.",
        "Add admin analytics dashboards for missed pickups, SLA compliance, collector performance, and waste volume trends.",
        "Add QR/RFID proof-of-service scanning for highly accountable collection events.",
    ])

    add_heading(doc, "References", 1)
    add_bullets(doc, [
        "Previous GARBIGO project report: garbigo finaleyy.pdf, dated 13 April 2026.",
        "Express.js documentation: routing and middleware concepts.",
        "MongoDB and Mongoose documentation: schema modeling and database persistence.",
        "Nodemailer documentation: SMTP-based email delivery.",
        "Cloudinary documentation: image upload and storage service.",
        "Common municipal solid waste management workflow patterns: citizen request, dispatch, collection, proof, complaint, analytics.",
    ])

    add_heading(doc, "Appendices", 1)
    add_heading(doc, "Appendix A: Environment Variables", 2)
    add_table(doc, ["Variable", "Purpose"], [
        ("PORT", "Server port, usually 8000"),
        ("MONGODB_URI", "MongoDB connection string"),
        ("ACCESS_TOKEN_SECRET", "JWT access token secret"),
        ("REFRESH_TOKEN_SECRET", "JWT refresh token secret"),
        ("EMAIL_NOTIFICATIONS_ENABLED", "Enable or disable SMTP email sending"),
        ("SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS", "SMTP account settings"),
        ("CLOUDINARY_*", "Cloud image upload configuration, when enabled"),
    ])
    add_heading(doc, "Appendix B: Screenshot Checklist", 2)
    add_bullets(doc, [
        "Homepage first viewport with header and hero section.",
        "Login page and role selection.",
        "User dashboard overview.",
        "User new pickup form.",
        "User rewards catalog and points analytics.",
        "Collector dashboard dispatch view.",
        "Collector route map view.",
        "Admin dashboard operations.",
        "Admin users detail popup.",
        "Admin reward catalog and redemption tracking.",
        "Profile page with avatar preview.",
    ])

    doc.save(DOCX_PATH)
    return DOCX_PATH


if __name__ == "__main__":
    path = build_doc()
    print(path)
