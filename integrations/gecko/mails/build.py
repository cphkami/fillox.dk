"""Builds Fillox' Gecko mails (integrations/gecko/README.md, "Mails fra Gecko") from one skeleton.

Run: python3 integrations/gecko/mails/build.py. Writes <name>.html (Danish) and <name>-en.html
(English) next to this file. Paste a file into Gecko's "Kode editor" for that template.
"""
import re
import sys
from pathlib import Path

OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent
F = "Figtree,Arial,Helvetica,sans-serif"
TEXT = "font-size:16px;line-height:1.6;color:#242724;"
LABEL = "font-size:12px;line-height:1.4;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#6b393f;"
PHONE = '<a href="tel:+4535100050" style="color:#6b393f;text-decoration:underline;white-space:nowrap;">35 10 00 50</a>'
MAIL = '<a href="mailto:kontakt@fillox.dk" style="color:#6b393f;text-decoration:underline;">kontakt@fillox.dk</a>'


def header(lang, booking_label):
    right = (
        f'<td align="right" valign="middle" style="font-family:{F};font-size:13px;line-height:1.4;color:#5e4f4d;">{booking_label}</td>\n'
        if booking_label
        else ""
    )
    return (
        f'<div lang="{lang}" style="margin:0;padding:0;background-color:#fafaf8;">\n'
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#fafaf8;">\n'
        "<tr>\n"
        '<td align="center" style="padding:24px 12px;">\n'
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:#ffffff;border-radius:18px;">\n'
        "<tr>\n"
        '<td style="padding:28px 28px 0 28px;">\n'
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">\n'
        "<tr>\n"
        '<td valign="middle"><img src="https://fillox.dk/brand/fillox-logo-bordeaux.png" width="116" height="30" alt="Fillox" style="display:block;border:0;outline:none;text-decoration:none;width:116px;height:auto;" /></td>\n'
        f"{right}"
        "</tr>\n"
        "</table>\n"
        "</td>\n"
        "</tr>\n"
    )


def intro(title, greeting, lines):
    out = (
        "<tr>\n"
        f'<td style="padding:24px 28px 0 28px;font-family:{F};">\n'
        f'<h1 style="margin:0;font-family:{F};font-size:26px;line-height:1.25;font-weight:600;color:#3b2a28;">{title}</h1>\n'
        f'<p style="margin:16px 0 0 0;{TEXT}">{greeting}</p>\n'
    )
    for line in lines:
        out += f'<p style="margin:8px 0 0 0;{TEXT}">{line}</p>\n'
    return out + "</td>\n</tr>\n"


def card(rows, padding_top=20):
    """rows: (label, value, bold). A value of kind 'code' is set large for codes."""
    out = (
        "<tr>\n"
        f'<td style="padding:{padding_top}px 28px 0 28px;">\n'
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#ebe8df;border-radius:14px;">\n'
        "<tr>\n"
        f'<td style="padding:18px 20px;font-family:{F};">\n'
    )
    for i, (label, value, kind) in enumerate(rows):
        margin = "margin:0;" if i == 0 else "margin:14px 0 0 0;"
        out += f'<p style="{margin}{LABEL}">{label}</p>\n'
        if kind == "code":
            out += f'<p style="margin:4px 0 0 0;font-size:28px;line-height:1.3;font-weight:600;letter-spacing:3px;color:#3b2a28;">{value}</p>\n'
        elif kind == "bold":
            out += f'<p style="margin:2px 0 0 0;font-size:16px;line-height:1.5;font-weight:600;color:#3b2a28;">{value}</p>\n'
        else:
            out += f'<p style="margin:2px 0 0 0;font-size:16px;line-height:1.5;color:#3b2a28;">{value}</p>\n'
    return out + "</td>\n</tr>\n</table>\n</td>\n</tr>\n"


def plain_row(html):
    return "<tr>\n" f'<td style="padding:16px 28px 0 28px;font-family:{F};{TEXT}">{html}</td>\n' "</tr>\n"


def section(title, paras, top=16, button=None, after=()):
    out = "<tr>\n" f'<td style="padding:{top}px 28px 0 28px;font-family:{F};">\n'
    if title:
        out += f'<h2 style="margin:0;font-family:{F};font-size:18px;line-height:1.3;font-weight:600;color:#3b2a28;">{title}</h2>\n'
    for i, p in enumerate(paras):
        margin = "margin:8px 0 0 0;" if (title or i) else "margin:0;"
        out += f'<p style="{margin}{TEXT}">{p}</p>\n'
    if button:
        label, href = button
        out += (
            '<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:16px;">\n'
            "<tr>\n"
            '<td align="center" bgcolor="#6b393f" style="border-radius:100px;background-color:#6b393f;">\n'
            f'<a href="{href}" style="display:inline-block;padding:14px 28px;font-family:{F};font-size:16px;line-height:1.2;font-weight:600;color:#ffffff;text-decoration:none;border-radius:100px;">{label}</a>\n'
            "</td>\n"
            "</tr>\n"
            "</table>\n"
        )
    for i, p in enumerate(after):
        margin = "margin:16px 0 0 0;" if i == 0 else "margin:8px 0 0 0;"
        out += f'<p style="{margin}{TEXT}">{p}</p>\n'
    return out + "</td>\n</tr>\n"


def footer(signoff):
    return (
        "<tr>\n"
        f'<td style="padding:24px 28px 28px 28px;font-family:{F};">\n'
        f'<p style="margin:0;{TEXT}">{signoff}</p>\n'
        "</td>\n"
        "</tr>\n"
        "</table>\n"
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">\n'
        "<tr>\n"
        f'<td align="center" style="padding:16px 12px 0 12px;font-family:{F};font-size:13px;line-height:1.5;color:#5e4f4d;">Fillox · <a href="https://fillox.dk" style="color:#5e4f4d;text-decoration:underline;">fillox.dk</a> · <a href="mailto:kontakt@fillox.dk" style="color:#5e4f4d;text-decoration:underline;">kontakt@fillox.dk</a> · <a href="tel:+4535100050" style="color:#5e4f4d;text-decoration:underline;white-space:nowrap;">35 10 00 50</a></td>\n'
        "</tr>\n"
        "</table>\n"
        "</td>\n"
        "</tr>\n"
        "</table>\n"
        "</div>\n"
    )


T = {
    "da": dict(
        booking="Booking nr. [BOOKINGID]",
        treatment="Behandling", time="Tidspunkt", newTime="Ny tid", practitioner="Behandler", clinic="Klinik", code="Din kode",
        when="[WEEKDAY] d. [DATO] kl. [KLOKKEN]",
        good="Godt at vide",
        botox="Lægekonsultationen før rynkebehandling (botox) foregår online via video. Lægen ringer dig op på det aftalte tidspunkt, så du skal ikke møde op i klinikken.",
        filler="Konsultationen før filler og skinbooster foregår i klinikken.",
        change="Ændring og afbud",
        changeText="Du kan ændre eller aflyse din tid, når du logger ind på fillox.dk/booking. Afbud skal ske senest 24 timer før din tid.",
        changeButton="Se eller ændr din tid",
        contactAlso=f"Du kan også skrive til {MAIL} eller ringe på {PHONE}.",
        contactQ=f"Har du spørgsmål, kan du skrive til {MAIL} eller ringe på {PHONE}.",
        fee="Udebliver du, opkræver vi et gebyr: 250 kr. for en konsultation og 500 kr. for en behandling.",
        regards="Venlig hilsen",
        # bekraeftelse
        cTitle="Din tid er bekræftet", cLine="Tak for din booking. Vi glæder os til at se dig.",
        # paamindelse
        rTitle="Påmindelse om din tid", rLine="Vi glæder os til at se dig. Her er din tid:",
        # aendret
        aTitle="Din tid er ændret", aLine="Din booking er ændret. Her er den nye tid:",
        aOld="Din tidligere tid var d. [CHANGEDBOOKING_FROMDATE] kl. [CHANGEDBOOKING_FROMTIME] hos [CHANGEDBOOKING_FROMCALENDARNAME].",
        # aflyst
        xTitle="Din tid er aflyst", xLine="Vi bekræfter, at denne tid er aflyst:",
        xNew="Vil du booke en ny tid?", xNewText="Du kan altid finde en ny tid på fillox.dk/booking.", xButton="Book en ny tid",
        # nulstil adgangskode
        pTitle="Nulstil din adgangskode",
        pLine="Du har bedt om at nulstille adgangskoden til din profil hos [FIRMANAVN]. Brug denne midlertidige kode:",
        pIgnore="Har du ikke bedt om en ny adgangskode, kan du se bort fra denne mail.",
        # kode
        kTitle="Din kode til online booking", kLine="Her er din kode til online booking hos [bookingFirmaNavn]:",
        kEmail="Du er oprettet med e-mailen [EMAIL].",
        dear="Kære",
    ),
    "en": dict(
        booking="Booking no. [BOOKINGID]",
        treatment="Treatment", time="Time", newTime="New time", practitioner="Practitioner", clinic="Clinic", code="Your code",
        when="[WEEKDAY], [DATO] at [KLOKKEN]",
        good="Good to know",
        botox="The doctor’s consultation before wrinkle treatment (botox) takes place online via video. The doctor will call you at the agreed time, so you do not need to come to the clinic.",
        filler="The consultation before filler and skinbooster takes place at the clinic.",
        change="Changes and cancellations",
        changeText="You can change or cancel your appointment when you log in at fillox.dk/booking. Please cancel no later than 24 hours before your appointment.",
        changeButton="View or change your appointment",
        contactAlso=f"You can also email {MAIL} or call {PHONE}.",
        contactQ=f"If you have any questions, email {MAIL} or call {PHONE}.",
        fee="If you do not show up, we charge a fee: DKK 250 for a consultation and DKK 500 for a treatment.",
        regards="Kind regards,",
        cTitle="Your appointment is confirmed", cLine="Thank you for your booking. We look forward to seeing you.",
        rTitle="Reminder of your appointment", rLine="We look forward to seeing you. Here is your appointment:",
        aTitle="Your appointment has been changed", aLine="Your booking has been changed. Here is the new time:",
        aOld="Your previous appointment was [CHANGEDBOOKING_FROMDATE] at [CHANGEDBOOKING_FROMTIME] with [CHANGEDBOOKING_FROMCALENDARNAME].",
        xTitle="Your appointment has been cancelled", xLine="We confirm that this appointment has been cancelled:",
        xNew="Would you like to book a new time?", xNewText="You can always find a new time at fillox.dk/booking.", xButton="Book a new time",
        pTitle="Reset your password",
        pLine="You have asked to reset the password for your profile at [FIRMANAVN]. Use this temporary code:",
        pIgnore="If you did not ask for a new password, you can ignore this email.",
        kTitle="Your code for online booking", kLine="Here is your code for online booking at [COMPANYNAME]:",
        kEmail="Your profile uses the email address [CUSTOMEREMAIL].",
        dear="Dear",
    ),
}


def appointment_rows(t, time_label):
    return [
        (t["treatment"], "[YDELSE]", "bold"),
        (t[time_label], t["when"], "bold"),
        (t["practitioner"], "[KALENDERNAVN]", "bold"),
        (t["clinic"], "[BOOKINGSERVICE_CUSTOMERGROUPDESCRIPTION]", "plain"),
    ]


def change_section(t):
    return section(t["change"], [t["changeText"]], top=24, button=(t["changeButton"], "https://fillox.dk/booking"), after=[t["contactAlso"], t["fee"]])


def bekraeftelse(lang):
    t = T[lang]
    return (
        header(lang, t["booking"])
        + intro(t["cTitle"], f"{t['dear']} [NAVN],", [t["cLine"]])
        + card(appointment_rows(t, "time"))
        + plain_row("[YDELSEBESKRIVELSE]")
        + section(t["good"], [t["botox"], t["filler"]])
        + change_section(t)
        + footer(f"{t['regards']}<br />[bookingFirmaNavn]")
    )


def paamindelse(lang):
    t = T[lang]
    return (
        header(lang, t["booking"])
        + intro(t["rTitle"], f"{t['dear']} [CUSTOMERNAME],", [t["rLine"]])
        + card(appointment_rows(t, "time"))
        + section(t["good"], [t["botox"], t["filler"]], top=24)
        + change_section(t)
        + footer(f"{t['regards']}<br />[bookingFirmaNavn]")
    )


def aendret(lang):
    t = T[lang]
    return (
        header(lang, t["booking"])
        + intro(t["aTitle"], f"{t['dear']} [NAVN],", [t["aLine"]])
        + card(appointment_rows(t, "newTime"))
        + section(None, [t["aOld"]])
        + change_section(t)
        + footer(f"{t['regards']}<br />[bookingFirmaNavn]")
    )


def aflyst(lang):
    t = T[lang]
    rows = appointment_rows(t, "time")[:3]
    return (
        header(lang, t["booking"])
        + intro(t["xTitle"], f"{t['dear']} [NAVN],", [t["xLine"]])
        + card(rows)
        + section(t["xNew"], [t["xNewText"]], top=24, button=(t["xButton"], "https://fillox.dk/booking"), after=[t["contactQ"]])
        + footer(f"{t['regards']}<br />[bookingFirmaNavn]")
    )


def nulstil(lang):
    t = T[lang]
    return (
        header(lang, None)
        + intro(t["pTitle"], f"{t['dear']} [NAVN],", [t["pLine"]])
        + card([(t["code"], "[safetyCode]", "code")])
        + section(None, [t["pIgnore"]], top=20)
        + footer(f"{t['regards']}<br />[FIRMANAVN]")
    )


def kode(lang):
    # Gecko's own defaults use Danish codes in the Danish text and English codes in the English one.
    t = T[lang]
    name, code, company = ("[NAVN]", "[KODE]", "[bookingFirmaNavn]") if lang == "da" else ("[CUSTOMERNAME]", "[CUSTOMERPASSWORD]", "[COMPANYNAME]")
    return (
        header(lang, None)
        + intro(t["kTitle"], f"{t['dear']} {name},", [t["kLine"]])
        + card([(t["code"], code, "code")])
        + section(None, [t["kEmail"], t["contactQ"]], top=20)
        + footer(f"{t['regards']}<br />{company}")
    )


MAILS = {
    "bekraeftelse": bekraeftelse,
    "paamindelse": paamindelse,
    "aendret": aendret,
    "aflyst": aflyst,
    "nulstil-adgangskode": nulstil,
    "kode": kode,
}

for name, fn in MAILS.items():
    for lang in ("da", "en"):
        html = fn(lang)
        path = OUT / (f"{name}.html" if lang == "da" else f"{name}-en.html")
        changed = not path.exists() or path.read_text() != html
        path.write_text(html)
        codes = sorted(set(re.findall(r"\[[A-Za-z_]+\]", html)))
        print(f"{'changed' if changed else 'same   '} {path.name}: {' '.join(codes)}")
