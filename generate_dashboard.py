"""
Script pour générer le fichier Excel - Dashboard Suivi Clients
"""

import openpyxl
from openpyxl.styles import (
    PatternFill, Font, Alignment, Border, Side, GradientFill
)
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.chart import BarChart, PieChart, Reference
from openpyxl.chart.series import DataPoint
from openpyxl.formatting.rule import ColorScaleRule, CellIsRule, FormulaRule
import datetime

wb = openpyxl.Workbook()

# ─── Couleurs & Styles ────────────────────────────────────────────────────────
C_DARK_BLUE   = "1E3A5F"
C_MED_BLUE    = "2E6DA4"
C_LIGHT_BLUE  = "D6E4F0"
C_ACCENT      = "F39C12"
C_GREEN       = "27AE60"
C_RED         = "E74C3C"
C_ORANGE      = "E67E22"
C_LIGHT_GRAY  = "F5F5F5"
C_MED_GRAY    = "D0D0D0"
C_WHITE       = "FFFFFF"
C_DARK_GRAY   = "555555"

MONTHS_FR = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
]

CURRENT_YEAR = datetime.datetime.now().year


def thick_border():
    side = Side(style="thin", color="AAAAAA")
    return Border(left=side, right=side, top=side, bottom=side)

def header_border():
    side_h = Side(style="medium", color=C_DARK_BLUE)
    side_t = Side(style="thin", color="AAAAAA")
    return Border(left=side_t, right=side_t, top=side_h, bottom=side_h)

def fill(hex_color):
    return PatternFill("solid", fgColor=hex_color)

def font(bold=False, color=C_DARK_GRAY, size=11, italic=False):
    return Font(bold=bold, color=color, size=size, italic=italic, name="Calibri")

def center():
    return Alignment(horizontal="center", vertical="center", wrap_text=True)

def left():
    return Alignment(horizontal="left", vertical="center", wrap_text=True)

def style_cell(cell, bg=None, fg=C_DARK_GRAY, bold=False, size=11,
               align="center", border=True, italic=False, wrap=True):
    if bg:
        cell.fill = fill(bg)
    cell.font = Font(bold=bold, color=fg, size=size, italic=italic, name="Calibri")
    cell.alignment = Alignment(
        horizontal=align, vertical="center", wrap_text=wrap
    )
    if border:
        cell.border = thick_border()


# ─── Feuille DASHBOARD ────────────────────────────────────────────────────────
ws_dash = wb.active
ws_dash.title = "📊 Dashboard"
ws_dash.sheet_view.showGridLines = False
ws_dash.row_dimensions[1].height = 60
ws_dash.row_dimensions[2].height = 20
ws_dash.row_dimensions[3].height = 16
ws_dash.row_dimensions[4].height = 50

# Largeurs colonnes
col_widths_dash = [2, 20, 14, 14, 14, 14, 14, 2]
for i, w in enumerate(col_widths_dash, 1):
    ws_dash.column_dimensions[get_column_letter(i)].width = w

# Titre principal
ws_dash.merge_cells("B1:G1")
t = ws_dash["B1"]
t.value = "📋  TABLEAU DE BORD — SUIVI CLIENTS"
t.fill = fill(C_DARK_BLUE)
t.font = Font(bold=True, color=C_WHITE, size=22, name="Calibri")
t.alignment = center()

# Sous-titre date
ws_dash.merge_cells("B3:G3")
d = ws_dash["B3"]
d.value = f"Mis à jour le {datetime.datetime.now().strftime('%d/%m/%Y')}  |  Année {CURRENT_YEAR}"
d.fill = fill(C_MED_BLUE)
d.font = Font(italic=True, color=C_WHITE, size=10, name="Calibri")
d.alignment = center()

# ─── Ligne de KPI cards (row 4 à 9) ─────────────────────────────────────────
KPI_START = 5

kpi_labels = [
    ("👥 Clients Actifs",   "=COUNTA('📋 Clients'!A2:A1000)",   C_MED_BLUE,  "clients"),
    ("💰 Revenus Annuels",  "=Dashboard_RevenusAnnuels",         C_GREEN,     "€"),
    ("✅ Factures Payées",  "=Dashboard_FacturesPayees",         C_GREEN,     "ce mois"),
    ("❌ Factures Impayées","=Dashboard_FacturesImpayees",       C_RED,       "ce mois"),
]

kpi_cols = [2, 3, 5, 7]  # colonnes B, C, E, G  (espace col D & F)
kpi_cols_pairs = [(2, 3), (4, 5), (6, 7), (8, 8)]  # merged pairs B-C, D-E, F-G, ...

# On va placer 4 KPI boxes sur 2 lignes × 2 colonnes (B:C / E:F)
kpi_positions = [
    ("B", "C"),
    ("D", "E"),
    ("F", "G"),
    ("B5", None),   # placeholder, replaced below
]

kpi_data = [
    {
        "label": "👥 Clients Actifs",
        "formula": "=COUNTA('📋 Clients'!B2:B10000)",
        "unit": "clients",
        "color": C_MED_BLUE,
        "row": KPI_START,
        "cols": ("B", "C"),
    },
    {
        "label": "💰 Revenus Annuels",
        "formula": "=IFERROR(SUM(" + ",".join(
            [f"'{m}'!F2:F10000" for m in MONTHS_FR]
        ) + "),0)",
        "unit": "€",
        "color": C_GREEN,
        "row": KPI_START,
        "cols": ("E", "F"),
    },
    {
        "label": "✅ Factures Payées",
        "formula": "=IFERROR(COUNTIF('" + MONTHS_FR[datetime.datetime.now().month - 1] + "'!F2:F10000,\"Payé\"),0)",
        "unit": "ce mois",
        "color": "1E8449",
        "row": KPI_START + 7,
        "cols": ("B", "C"),
    },
    {
        "label": "❌ Factures Impayées",
        "formula": "=IFERROR(COUNTIF('" + MONTHS_FR[datetime.datetime.now().month - 1] + "'!F2:F10000,\"Impayé\"),0)",
        "unit": "ce mois",
        "color": C_RED,
        "row": KPI_START + 7,
        "cols": ("E", "F"),
    },
]

# Ajuster les hauteurs pour les KPI rows
for r in range(KPI_START, KPI_START + 18):
    ws_dash.row_dimensions[r].height = 16

for kpi in kpi_data:
    r = kpi["row"]
    c1, c2 = kpi["cols"]
    ws_dash.row_dimensions[r].height = 18
    ws_dash.row_dimensions[r + 1].height = 40
    ws_dash.row_dimensions[r + 2].height = 18
    ws_dash.row_dimensions[r + 3].height = 18
    ws_dash.row_dimensions[r + 4].height = 8

    # Box header (label)
    rng_label = f"{c1}{r}:{c2}{r}"
    ws_dash.merge_cells(rng_label)
    cell_label = ws_dash[f"{c1}{r}"]
    cell_label.value = kpi["label"]
    cell_label.fill = fill(kpi["color"])
    cell_label.font = Font(bold=True, color=C_WHITE, size=11, name="Calibri")
    cell_label.alignment = center()

    # Box valeur
    rng_val = f"{c1}{r+1}:{c2}{r+1}"
    ws_dash.merge_cells(rng_val)
    cell_val = ws_dash[f"{c1}{r+1}"]
    cell_val.value = kpi["formula"]
    cell_val.fill = fill(C_LIGHT_GRAY)
    cell_val.font = Font(bold=True, color=kpi["color"], size=28, name="Calibri")
    cell_val.alignment = center()

    # Box unité
    rng_unit = f"{c1}{r+2}:{c2}{r+2}"
    ws_dash.merge_cells(rng_unit)
    cell_unit = ws_dash[f"{c1}{r+2}"]
    cell_unit.value = kpi["unit"]
    cell_unit.fill = fill(C_LIGHT_GRAY)
    cell_unit.font = Font(italic=True, color="888888", size=9, name="Calibri")
    cell_unit.alignment = center()

    # Bordure basse
    rng_bot = f"{c1}{r+3}:{c2}{r+3}"
    ws_dash.merge_cells(rng_bot)
    cell_bot = ws_dash[f"{c1}{r+3}"]
    cell_bot.fill = fill(kpi["color"])

# ─── Tableau récapitulatif mensuel ────────────────────────────────────────────
RECAP_ROW = KPI_START + 18
ws_dash.row_dimensions[RECAP_ROW] = openpyxl.worksheet.dimensions.RowDimension(
    ws_dash, index=RECAP_ROW, height=8
)
ws_dash.row_dimensions[RECAP_ROW + 1].height = 30
ws_dash.row_dimensions[RECAP_ROW + 2].height = 18

# Titre section
ws_dash.merge_cells(f"B{RECAP_ROW + 1}:G{RECAP_ROW + 1}")
sec = ws_dash[f"B{RECAP_ROW + 1}"]
sec.value = "📅  RÉCAPITULATIF MENSUEL — REVENUS & PAIEMENTS"
sec.fill = fill(C_DARK_BLUE)
sec.font = Font(bold=True, color=C_WHITE, size=13, name="Calibri")
sec.alignment = center()

# En-têtes du tableau récap
headers_recap = ["Mois", "Revenus (€)", "Nb Payés", "Nb Impayés", "Taux de recouvrement"]
hdr_row = RECAP_ROW + 2
hdr_cols = ["B", "C", "D", "E", "F"]
hdr_bg = [C_MED_BLUE, C_MED_BLUE, C_GREEN, C_RED, C_ACCENT]
for col, hdr, bg in zip(hdr_cols, headers_recap, hdr_bg):
    c = ws_dash[f"{col}{hdr_row}"]
    c.value = hdr
    c.fill = fill(bg)
    c.font = Font(bold=True, color=C_WHITE, size=10, name="Calibri")
    c.alignment = center()
    c.border = thick_border()

# Données mensuelles via formules
for i, mois in enumerate(MONTHS_FR):
    data_row = hdr_row + 1 + i
    ws_dash.row_dimensions[data_row].height = 18
    bg = C_LIGHT_BLUE if i % 2 == 0 else C_WHITE

    vals = [
        mois,
        f"=IFERROR(SUM('{mois}'!E2:E10000),0)",
        f"=IFERROR(COUNTIF('{mois}'!F2:F10000,\"Payé\"),0)",
        f"=IFERROR(COUNTIF('{mois}'!F2:F10000,\"Impayé\"),0)",
        f"=IFERROR(C{data_row}/(C{data_row}+D{data_row}),0)",
    ]
    fmts = [None, '#,##0.00 "€"', None, None, "0%"]
    fgs = [C_DARK_BLUE, C_GREEN, "1E8449", C_RED, C_ACCENT]

    for col_letter, val, fmt, fg in zip(hdr_cols, vals, fmts, fgs):
        cell = ws_dash[f"{col_letter}{data_row}"]
        cell.value = val
        cell.fill = fill(bg)
        cell.font = Font(color=fg, size=10, name="Calibri",
                        bold=(col_letter == "B"))
        cell.alignment = center()
        cell.border = thick_border()
        if fmt:
            cell.number_format = fmt

# Navigation vers les feuilles
NAV_ROW = hdr_row + 14
ws_dash.row_dimensions[NAV_ROW].height = 8
ws_dash.row_dimensions[NAV_ROW + 1].height = 30
ws_dash.merge_cells(f"B{NAV_ROW + 1}:G{NAV_ROW + 1}")
nav_t = ws_dash[f"B{NAV_ROW + 1}"]
nav_t.value = "🔗  NAVIGATION RAPIDE — Cliquez sur un onglet en bas pour accéder aux mois"
nav_t.fill = fill(C_LIGHT_BLUE)
nav_t.font = Font(italic=True, color=C_MED_BLUE, size=10, name="Calibri")
nav_t.alignment = center()


# ─── Feuille CLIENTS ─────────────────────────────────────────────────────────
ws_clients = wb.create_sheet("📋 Clients")
ws_clients.sheet_view.showGridLines = False

col_widths_cl = [2, 6, 20, 20, 32, 18, 20, 16, 12, 2]
for i, w in enumerate(col_widths_cl, 1):
    ws_clients.column_dimensions[get_column_letter(i)].width = w

ws_clients.row_dimensions[1].height = 50
ws_clients.row_dimensions[2].height = 14
ws_clients.row_dimensions[3].height = 30

# Titre
ws_clients.merge_cells("B1:I1")
t = ws_clients["B1"]
t.value = "👥  GESTION DES CLIENTS"
t.fill = fill(C_DARK_BLUE)
t.font = Font(bold=True, color=C_WHITE, size=18, name="Calibri")
t.alignment = center()

# En-têtes clients
client_headers = [
    ("ID", C_DARK_BLUE, 6),
    ("Nom", C_MED_BLUE, 20),
    ("Prénom", C_MED_BLUE, 20),
    ("Email", C_MED_BLUE, 32),
    ("Téléphone", C_MED_BLUE, 18),
    ("Date inscription", C_ACCENT, 20),
    ("Statut", C_GREEN, 16),
    ("Notes", C_DARK_GRAY, 12),
]

cl_cols = list(range(2, 10))  # B=2 → I=9
for col_idx, (hdr, bg, _) in zip(cl_cols, client_headers):
    cell = ws_clients.cell(row=3, column=col_idx)
    cell.value = hdr
    cell.fill = fill(bg)
    cell.font = Font(bold=True, color=C_WHITE, size=11, name="Calibri")
    cell.alignment = center()
    cell.border = header_border()

# Validation statut client
dv_statut = DataValidation(
    type="list",
    formula1='"Actif,Inactif,Suspendu,Prospect"',
    allow_blank=True,
    showDropDown=False,
    prompt="Sélectionnez un statut",
    promptTitle="Statut Client",
)
ws_clients.add_data_validation(dv_statut)

# Lignes clients (exemple + zones vides)
example_clients = [
    (1, "Dupont", "Marie", "marie.dupont@email.com", "+33 6 12 34 56 78",
     datetime.date(2024, 1, 15), "Actif", "Client VIP"),
    (2, "Martin", "Jean", "jean.martin@email.com", "+33 7 98 76 54 32",
     datetime.date(2024, 3, 22), "Actif", ""),
    (3, "Leblanc", "Sophie", "s.leblanc@email.com", "+33 6 55 44 33 22",
     datetime.date(2023, 11, 5), "Inactif", "Abonnement résilié"),
]

for r_offset, client in enumerate(example_clients):
    row = 4 + r_offset
    ws_clients.row_dimensions[row].height = 20
    bg = C_LIGHT_BLUE if r_offset % 2 == 0 else C_WHITE
    for col_idx, val in zip(cl_cols, client):
        cell = ws_clients.cell(row=row, column=col_idx)
        cell.value = val
        cell.fill = fill(bg)
        cell.border = thick_border()
        cell.alignment = center()
        cell.font = Font(color=C_DARK_GRAY, size=10, name="Calibri")
        if col_idx == 7:  # Date inscription
            cell.number_format = "DD/MM/YYYY"
        if col_idx == 8:  # Statut — couleur
            if val == "Actif":
                cell.font = Font(bold=True, color=C_GREEN, size=10, name="Calibri")
            elif val == "Inactif":
                cell.font = Font(bold=True, color=C_RED, size=10, name="Calibri")

# Ajouter la validation sur la colonne Statut (col I = 8)
dv_statut.add(f"I4:I10000")

# Lignes vides pour saisie (50 lignes pré-formatées)
next_id = len(example_clients) + 1
for i in range(50):
    row = 4 + len(example_clients) + i
    ws_clients.row_dimensions[row].height = 20
    bg = C_LIGHT_BLUE if i % 2 == 0 else C_WHITE
    for col_idx in cl_cols:
        cell = ws_clients.cell(row=row, column=col_idx)
        cell.fill = fill(bg)
        cell.border = thick_border()
        cell.alignment = center()
        if col_idx == 2:  # ID auto
            cell.value = next_id + i
            cell.font = Font(color="BBBBBB", size=10, name="Calibri", italic=True)
    ws_clients.cell(row=row, column=7).number_format = "DD/MM/YYYY"

# Freeze
ws_clients.freeze_panes = "B4"


# ─── Feuilles MENSUELLES ─────────────────────────────────────────────────────
def create_monthly_sheet(wb, month_name, month_num, year):
    ws = wb.create_sheet(month_name)
    ws.sheet_view.showGridLines = False

    col_widths = [2, 6, 20, 20, 32, 16, 16, 18, 20, 32, 2]
    for i, w in enumerate(col_widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w

    # ── Titre
    ws.row_dimensions[1].height = 50
    ws.merge_cells("B1:J1")
    t = ws["B1"]
    t.value = f"📅  SUIVI MENSUEL — {month_name.upper()} {year}"
    t.fill = fill(C_DARK_BLUE)
    t.font = Font(bold=True, color=C_WHITE, size=16, name="Calibri")
    t.alignment = center()

    # ── Sous-bandeau info
    ws.row_dimensions[2].height = 18
    ws.merge_cells("B2:D2")
    ws["B2"].value = f"Période : 01/{month_num:02d}/{year} — {28+3 if month_num != 2 else 28}/{month_num:02d}/{year}"
    ws["B2"].fill = fill(C_MED_BLUE)
    ws["B2"].font = Font(italic=True, color=C_WHITE, size=9, name="Calibri")
    ws["B2"].alignment = left()

    ws.merge_cells("E2:J2")
    ws["E2"].value = "🔗 Retour : cliquez sur l'onglet 📊 Dashboard"
    ws["E2"].fill = fill(C_MED_BLUE)
    ws["E2"].font = Font(italic=True, color=C_WHITE, size=9, name="Calibri")
    ws["E2"].alignment = Alignment(horizontal="right", vertical="center")

    # ── Mini KPI band (row 3-4)
    ws.row_dimensions[3].height = 22
    ws.row_dimensions[4].height = 26
    ws.row_dimensions[5].height = 10

    kpi_mini = [
        ("💰 Revenus du mois",
         f"=IFERROR(SUM(E7:E10000),0)",
         C_GREEN, "B", "C", '#,##0.00 "€"'),
        ("✅ Payés",
         f"=IFERROR(COUNTIF(F7:F10000,\"Payé\"),0)",
         "1E8449", "D", "E", None),
        ("❌ Impayés",
         f"=IFERROR(COUNTIF(F7:F10000,\"Impayé\"),0)",
         C_RED, "F", "G", None),
        ("📊 Taux recouvrement",
         f"=IFERROR(COUNTIF(F7:F10000,\"Payé\")/(COUNTIF(F7:F10000,\"Payé\")+COUNTIF(F7:F10000,\"Impayé\")),0)",
         C_ACCENT, "H", "I", "0%"),
    ]
    for label, formula, color, c1, c2, fmt in kpi_mini:
        ws.merge_cells(f"{c1}3:{c2}3")
        lbl = ws[f"{c1}3"]
        lbl.value = label
        lbl.fill = fill(color)
        lbl.font = Font(bold=True, color=C_WHITE, size=9, name="Calibri")
        lbl.alignment = center()

        ws.merge_cells(f"{c1}4:{c2}4")
        val = ws[f"{c1}4"]
        val.value = formula
        val.fill = fill(C_LIGHT_GRAY)
        val.font = Font(bold=True, color=color, size=18, name="Calibri")
        val.alignment = center()
        if fmt:
            val.number_format = fmt

    # ── En-têtes de la matrice client
    ws.row_dimensions[6].height = 30
    matrix_headers = [
        ("#",           C_DARK_BLUE),
        ("Nom",         C_MED_BLUE),
        ("Prénom",      C_MED_BLUE),
        ("Email",       C_MED_BLUE),
        ("Montant (€)", C_GREEN),
        ("Statut",      C_RED),
        ("Date paiement", C_ACCENT),
        ("Notes / Commentaires", C_DARK_GRAY),
    ]
    hdr_col_letters = ["B", "C", "D", "E", "F", "G", "H", "I"]
    for col_letter, (hdr, bg) in zip(hdr_col_letters, matrix_headers):
        cell = ws[f"{col_letter}6"]
        cell.value = hdr
        cell.fill = fill(bg)
        cell.font = Font(bold=True, color=C_WHITE, size=10, name="Calibri")
        cell.alignment = center()
        cell.border = header_border()

    # ── Validation liste statut paiement
    dv_pay = DataValidation(
        type="list",
        formula1='"Payé,Impayé,En attente,Partiel"',
        allow_blank=True,
        showDropDown=False,
        prompt="Sélectionnez le statut de paiement",
        promptTitle="Statut Paiement",
    )
    ws.add_data_validation(dv_pay)
    dv_pay.add("G7:G10000")

    # ── Lignes de la matrice (100 lignes pré-formatées, avec formule pour nom/prénom)
    for i in range(100):
        row = 7 + i
        ws.row_dimensions[row].height = 20
        bg = C_LIGHT_BLUE if i % 2 == 0 else C_WHITE

        # Numéro
        cell_num = ws[f"B{row}"]
        cell_num.value = i + 1
        cell_num.fill = fill(bg)
        cell_num.font = Font(color="AAAAAA", size=9, italic=True, name="Calibri")
        cell_num.alignment = center()
        cell_num.border = thick_border()

        # Nom (formule VLOOKUP depuis feuille Clients par ligne)
        cell_nom = ws[f"C{row}"]
        cell_nom.value = f"=IFERROR(INDEX('📋 Clients'!C$4:C$10000,MATCH(B{row},'📋 Clients'!B$4:B$10000,0)),\"\")"
        cell_nom.fill = fill(bg)
        cell_nom.font = Font(color=C_DARK_GRAY, size=10, name="Calibri")
        cell_nom.alignment = center()
        cell_nom.border = thick_border()

        # Prénom
        cell_prenom = ws[f"D{row}"]
        cell_prenom.value = f"=IFERROR(INDEX('📋 Clients'!D$4:D$10000,MATCH(B{row},'📋 Clients'!B$4:B$10000,0)),\"\")"
        cell_prenom.fill = fill(bg)
        cell_prenom.font = Font(color=C_DARK_GRAY, size=10, name="Calibri")
        cell_prenom.alignment = center()
        cell_prenom.border = thick_border()

        # Email
        cell_email = ws[f"E{row}"]
        cell_email.value = f"=IFERROR(INDEX('📋 Clients'!E$4:E$10000,MATCH(B{row},'📋 Clients'!B$4:B$10000,0)),\"\")"
        cell_email.fill = fill(bg)
        cell_email.font = Font(color=C_DARK_GRAY, size=10, name="Calibri")
        cell_email.alignment = center()
        cell_email.border = thick_border()

        # Montant — saisie libre
        cell_mt = ws[f"F{row}"]
        cell_mt.fill = fill(bg)
        cell_mt.border = thick_border()
        cell_mt.alignment = center()
        cell_mt.number_format = '#,##0.00 "€"'
        cell_mt.font = Font(color=C_GREEN, bold=True, size=10, name="Calibri")

        # Statut — dropdown
        cell_stat = ws[f"G{row}"]
        cell_stat.fill = fill(bg)
        cell_stat.border = thick_border()
        cell_stat.alignment = center()
        cell_stat.font = Font(size=10, name="Calibri")

        # Date paiement
        cell_date = ws[f"H{row}"]
        cell_date.fill = fill(bg)
        cell_date.border = thick_border()
        cell_date.alignment = center()
        cell_date.number_format = "DD/MM/YYYY"
        cell_date.font = Font(color=C_ACCENT, size=10, name="Calibri")

        # Notes
        cell_note = ws[f"I{row}"]
        cell_note.fill = fill(bg)
        cell_note.border = thick_border()
        cell_note.alignment = left()
        cell_note.font = Font(color="777777", italic=True, size=9, name="Calibri")

    # Mise en forme conditionnelle colonne Statut (G)
    ws.conditional_formatting.add(
        "G7:G10000",
        CellIsRule(operator="equal", formula=['"Payé"'],
                   fill=PatternFill("solid", fgColor="D5F5E3"),
                   font=Font(bold=True, color=C_GREEN, name="Calibri"))
    )
    ws.conditional_formatting.add(
        "G7:G10000",
        CellIsRule(operator="equal", formula=['"Impayé"'],
                   fill=PatternFill("solid", fgColor="FADBD8"),
                   font=Font(bold=True, color=C_RED, name="Calibri"))
    )
    ws.conditional_formatting.add(
        "G7:G10000",
        CellIsRule(operator="equal", formula=['"En attente"'],
                   fill=PatternFill("solid", fgColor="FEF9E7"),
                   font=Font(bold=True, color=C_ACCENT, name="Calibri"))
    )

    ws.freeze_panes = "C7"
    return ws


for i, mois in enumerate(MONTHS_FR):
    create_monthly_sheet(wb, mois, i + 1, CURRENT_YEAR)


# ─── Feuille MODE D'EMPLOI ────────────────────────────────────────────────────
ws_help = wb.create_sheet("ℹ️ Mode d'emploi")
ws_help.sheet_view.showGridLines = False
ws_help.column_dimensions["A"].width = 2
ws_help.column_dimensions["B"].width = 30
ws_help.column_dimensions["C"].width = 60
ws_help.column_dimensions["D"].width = 2

ws_help.row_dimensions[1].height = 50
ws_help.merge_cells("B1:C1")
t = ws_help["B1"]
t.value = "ℹ️  MODE D'EMPLOI — DASHBOARD SUIVI CLIENTS"
t.fill = fill(C_DARK_BLUE)
t.font = Font(bold=True, color=C_WHITE, size=16, name="Calibri")
t.alignment = center()

steps = [
    ("", ""),
    ("🎯 ÉTAPE 1 — Ajouter des clients",
     "Allez dans l'onglet « 📋 Clients » et remplissez les colonnes :\n"
     "ID · Nom · Prénom · Email · Téléphone · Date d'inscription · Statut · Notes\n"
     "Les clients s'afficheront automatiquement dans les feuilles mensuelles."),
    ("", ""),
    ("📅 ÉTAPE 2 — Saisir le suivi mensuel",
     "Ouvrez la feuille du mois concerné (ex. « Janvier »).\n"
     "Dans la colonne « # », entrez l'ID du client.\n"
     "→ Son Nom, Prénom et Email se remplissent automatiquement.\n"
     "Saisissez ensuite : Montant · Statut (menu déroulant) · Date de paiement · Notes."),
    ("", ""),
    ("📊 ÉTAPE 3 — Consulter le Dashboard",
     "L'onglet « 📊 Dashboard » centralise :\n"
     "• Nombre de clients actifs\n"
     "• Revenus totaux de l'année\n"
     "• Factures payées / impayées du mois courant\n"
     "• Tableau récapitulatif mois par mois avec taux de recouvrement"),
    ("", ""),
    ("🔽 STATUTS DISPONIBLES — Clients",
     "• Actif  • Inactif  • Suspendu  • Prospect"),
    ("", ""),
    ("🔽 STATUTS DISPONIBLES — Paiements",
     "• Payé  • Impayé  • En attente  • Partiel"),
    ("", ""),
    ("💡 ASTUCE — Couleurs automatiques",
     "Les statuts de paiement changent de couleur automatiquement :\n"
     "✅ Vert = Payé   ❌ Rouge = Impayé   🟡 Jaune = En attente"),
]

colors_step = [C_DARK_BLUE, C_MED_BLUE, "1E8449", C_ACCENT, C_DARK_GRAY]
row = 2
for step_title, step_desc in steps:
    ws_help.row_dimensions[row].height = 16 if not step_title else 70
    if step_title:
        c_t = ws_help[f"B{row}"]
        c_t.value = step_title
        c_t.fill = fill(C_MED_BLUE)
        c_t.font = Font(bold=True, color=C_WHITE, size=11, name="Calibri")
        c_t.alignment = Alignment(horizontal="left", vertical="top",
                                   wrap_text=True)
        c_t.border = thick_border()

        c_d = ws_help[f"C{row}"]
        c_d.value = step_desc
        c_d.fill = fill(C_LIGHT_BLUE)
        c_d.font = Font(color=C_DARK_GRAY, size=10, name="Calibri")
        c_d.alignment = Alignment(horizontal="left", vertical="top",
                                   wrap_text=True)
        c_d.border = thick_border()
    row += 1


# ─── Réordonner les feuilles ─────────────────────────────────────────────────
sheet_order = ["📊 Dashboard", "📋 Clients"] + MONTHS_FR + ["ℹ️ Mode d'emploi"]
for i, name in enumerate(sheet_order):
    if name in wb.sheetnames:
        wb.move_sheet(name, offset=wb.sheetnames.index(name) - i)

# ─── Sauvegarder ─────────────────────────────────────────────────────────────
output_path = "/home/user/python-telegram-bot/Dashboard_Suivi_Clients.xlsx"
wb.save(output_path)
print(f"✅ Fichier Excel généré avec succès : {output_path}")
