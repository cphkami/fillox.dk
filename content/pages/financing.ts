import type { TextPageContent } from "../types";
import { site } from "@/config/site";
import { creditWarning, pricesPage } from "../prices";
import { routes } from "../routes";

/**
 * Copy for /finansiering, "Finansiering med Sundhed+" (no design; rendered by components/text-page).
 * The owner, 2026-12-03: "så synes jeg vi skal lave en knap i bunden hvor der står det med
 * sundhed+.. altså i foter. og lave en hele side med det." The footer's button, the /priser box
 * and the "Priser" dropdown's teaser ("Læs om finansiering", `pricesPage.financing.more`) link here.
 *
 * Sources: Alberte's Sundhed+ text (2026-12-02, the /priser box: `pricesPage.financing.text` is
 * the hero's intro, `textShort` begins the meta description) and the live fillox.dk/finansiering
 * (fetched 2026-12-03): "Hos Fillox Danmark samarbejder vi med Sundhed+ …", "En Sundhed+ Kredit
 * fungerer som en kassekredit …" and its application link (with the clinic's partner code). Short
 * on purpose (the owner finds long texts too long), and left out of the live page: "Det koster
 * ikke noget at blive medlem …" (a cost word, settled by the owner on 2026-12-02), "Få råd til at
 * prioritere din sundhed" (markedsføringsloven § 11 d), "fleksibel", "op til 72 måneder" (no
 * figures anywhere on the site), "rådighedsbeløb" (it reads as the customer's own money) and
 * "patienterne kun betaler for den del af kreditten, de tager i brug" (a claim about the credit's
 * cost that Fillox cannot vouch for). No steps for how the payment works at the clinic: no source
 * says, and the public booking offers no financing. The credit warning (`creditWarning`) stands
 * under the intro, at the intro's size, and in the side card next to the application button, and
 * it ends the meta description (a search result shows it without the page). Names the lender and
 * says that Sundhed+ grants the credit and assesses the application, so the credit is never
 * offered unconditionally (§ 11 c). No photo: a centred hero, as the legal pages.
 * TODO: copy review (2026-12-03)
 */

/** Sundhed+'s application page with Fillox's partner code (from the live fillox.dk/finansiering). */
const sundhedplusApplyUrl = "https://www.sundhedplus.dk/sundhedplus-kredit/?c=S13336";

export const financingPage: TextPageContent = {
  meta: {
    title: "Finansiering med Sundhed+",
    // The /priser mobile box's and the dropdown teaser's text, then the warning (≤ 160 characters,
    // the warning well inside a shortened snippet).
    description: `${pricesPage.financing.textShort} ${creditWarning}`,
  },
  hero: {
    eyebrow: "Betaling",
    title: "Finansiering med Sundhed+",
    intro: pricesPage.financing.text,
    note: creditWarning,
  },
  body: [
    { type: "h2", text: "Hvad er en Sundhed+ Kredit?" },
    {
      type: "paragraph",
      text: "En Sundhed+ Kredit fungerer som en kassekredit. Vi samarbejder med Sundhed+, og det er Sundhed+, der yder kreditten.",
    },
    {
      type: "paragraph",
      text: [
        "Har du spørgsmål om betalingen, så spørg i klinikken eller ",
        { text: "kontakt os", href: routes.contact },
        ".",
      ],
    },
  ],
  aside: {
    eyebrow: "Sundhed+",
    title: "Ansøg om en Sundhed+ Kredit",
    text: "Sundhed+ vurderer din ansøgning.",
    note: creditWarning,
    actions: [
      { label: "Ansøg hos Sundhed+", href: sundhedplusApplyUrl },
      { label: "Book tid", href: site.booking.href },
    ],
  },
};
