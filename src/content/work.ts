import type { RolePlay, WritingTemplate, InterviewQuestion } from './types'

/*
 * Work studio content: branching role-plays, email/letter templates and interview practice.
 * Role-play rule of thumb: a weak reply keeps you on the same line (so you can try again)
 * or sends you to a recovery line. Every path ends with next: "end".
 */

type Reply = RolePlay['nodes'][number]['replies'][number]

const ok = (de: string, en: string, feedback: string, next: string): Reply => ({ de, en, good: true, feedback, next })
const no = (de: string, en: string, feedback: string, next: string): Reply => ({ de, en, good: false, feedback, next })

/* ====================================================================== */
/* Role-plays                                                              */
/* ====================================================================== */

export const rolePlays: RolePlay[] = [
  /* ---------------------------------------------------------------- */
  {
    slug: "bakery-order",
    title: "Buying bread at the bakery",
    setting: "A busy bakery in Munich on a Saturday morning",
    level: "A1",
    track: "daily",
    partner: "Frau Huber, shop assistant",
    start: "greet",
    nodes: [
      {
        id: "greet",
        line: { de: "Guten Morgen! Was darf es sein?", en: "Good morning! What would you like?" },
        replies: [
          ok("Guten Morgen! Ich hätte gern vier Brötchen, bitte.", "Good morning! I’d like four bread rolls, please.", "Perfect. “Ich hätte gern …” is the polite, standard way to order anything in a shop.", "type"),
          ok("Guten Morgen! Vier Brötchen, bitte.", "Good morning! Four rolls, please.", "Short and fine. With a greeting and “bitte” this is completely normal at a busy counter.", "type"),
          no("Gib mir Brötchen.", "Give me rolls.", "This sounds like an order to a friend. “Gib” is the du-form, and a bare command is rude to a stranger. Try “Ich hätte gern …, bitte.”", "greet"),
        ],
      },
      {
        id: "type",
        line: { de: "Gern. Normale Brötchen oder Vollkornbrötchen?", en: "Sure. Regular rolls or wholegrain rolls?" },
        replies: [
          ok("Vollkorn, bitte.", "Wholegrain, please.", "Good: you answered the either/or question directly.", "more"),
          ok("Normale, bitte.", "Regular ones, please.", "Good: “Normale, bitte” is exactly what people say.", "more"),
          no("Ja.", "Yes.", "She asked you to choose between two things, so “ja” doesn’t answer the question. Pick one: “Normale, bitte” or “Vollkorn, bitte”.", "type"),
        ],
      },
      {
        id: "more",
        line: { de: "Sonst noch etwas?", en: "Anything else?" },
        replies: [
          ok("Ja, ein Stück Apfelkuchen, bitte.", "Yes, a piece of apple cake, please.", "Nice. “Ein Stück …” is how you order a slice of cake.", "pay"),
          ok("Nein, danke. Das ist alles.", "No, thank you. That’s everything.", "Exactly right. “Das ist alles” closes the order politely.", "pay"),
          no("Nein, ich bin noch etwas.", "No, I am still something.", "A word-for-word translation that doesn’t work in German. Say “Nein, danke, das ist alles.”", "more"),
        ],
      },
      {
        id: "pay",
        line: { de: "Das macht 4,80 €. Zahlen Sie bar oder mit Karte?", en: "That’s €4.80. Are you paying cash or by card?" },
        replies: [
          ok("Mit Karte, bitte.", "By card, please.", "Good. Note “mit der Karte” / “mit Karte”: Karte is feminine.", "bag"),
          ok("Bar. Hier sind fünf Euro.", "Cash. Here’s five euros.", "Good. Small bakeries sometimes prefer cash, so it helps to carry some coins.", "bag"),
          no("Ich zahle mit dem Karte.", "I pay with the card.", "Close! Karte is feminine (die Karte), and after “mit” it becomes “mit der Karte”. Simply “Mit Karte, bitte” also works.", "pay"),
        ],
      },
      {
        id: "bag",
        line: { de: "Brauchen Sie eine Tüte?", en: "Do you need a bag?" },
        replies: [
          ok("Nein, danke. Ich habe eine Tasche dabei.", "No, thanks. I have a bag with me.", "Very natural. Many people in Germany bring their own bag.", "bye"),
          ok("Ja, bitte.", "Yes, please.", "Fine. Be aware that some shops charge a few cents for a bag.", "bye"),
          no("Ich brauche keinen Tüte.", "I don’t need a bag.", "Almost there. Tüte is feminine, so it is “keine Tüte”: “Nein, danke, ich brauche keine Tüte.”", "bag"),
        ],
      },
      {
        id: "bye",
        line: { de: "Hier, bitte. Schönes Wochenende!", en: "Here you are. Have a nice weekend!" },
        replies: [
          ok("Danke, Ihnen auch! Tschüss!", "Thanks, you too! Bye!", "Perfect. “Ihnen auch” returns the wish politely. “Tschüss” is fine in a shop.", "end"),
          ok("Danke, gleichfalls! Auf Wiedersehen!", "Thanks, likewise! Goodbye!", "Great. “Gleichfalls” means “the same to you”.", "end"),
          no("Okay.", "Okay.", "A bit abrupt. When someone wishes you a nice weekend, wish it back: “Danke, Ihnen auch!”", "bye"),
        ],
      },
    ],
    takeaways: [
      { de: "Ich hätte gern …, bitte.", en: "I would like …, please." },
      { de: "Sonst noch etwas?", en: "Anything else?" },
      { de: "Das ist alles.", en: "That’s everything." },
      { de: "Zahlen Sie bar oder mit Karte?", en: "Are you paying cash or by card?" },
      { de: "Brauchen Sie eine Tüte?", en: "Do you need a bag?" },
      { de: "Danke, Ihnen auch!", en: "Thanks, you too!" },
      { de: "Schönes Wochenende!", en: "Have a nice weekend!" },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "anmeldung-office",
    title: "Registering your address (Anmeldung)",
    setting: "Your appointment at the Bürgeramt in Hamburg, a week after moving in",
    level: "A2",
    track: "bureaucracy",
    partner: "Herr Schulz, clerk at the Bürgeramt",
    start: "start",
    nodes: [
      {
        id: "start",
        line: { de: "Guten Tag. Bitte setzen Sie sich. Was kann ich für Sie tun?", en: "Good afternoon. Please take a seat. What can I do for you?" },
        replies: [
          ok("Guten Tag. Ich möchte meine Wohnung anmelden. Ich bin vor einer Woche nach Hamburg gezogen.", "Good afternoon. I would like to register my flat. I moved to Hamburg a week ago.", "Clear and polite: greeting, request, short context.", "docs"),
          ok("Guten Tag. Ich möchte mich anmelden, bitte.", "Good afternoon. I would like to register, please.", "Correct. “sich anmelden” is the exact phrase for registering your address.", "docs"),
          no("Hallo, ich will Anmeldung.", "Hi, I want registration.", "Understandable, but it is missing a verb and sounds blunt. “Ich will” is quite direct; “Ich möchte mich anmelden” is the polite version.", "start"),
        ],
      },
      {
        id: "docs",
        line: { de: "Gut. Haben Sie Ihren Reisepass und die Wohnungsgeberbestätigung dabei?", en: "Good. Do you have your passport and the landlord’s confirmation with you?" },
        replies: [
          ok("Ja, hier sind mein Reisepass und die Bestätigung von meinem Vermieter.", "Yes, here are my passport and the confirmation from my landlord.", "Well done. Having both documents ready makes the appointment quick.", "form"),
          ok("Was ist eine Wohnungsgeberbestätigung? Das Wort kenne ich nicht.", "What is a Wohnungsgeberbestätigung? I don’t know that word.", "Asking is absolutely fine. Officials prefer a question to a misunderstanding.", "explain"),
          no("Nein, aber ich habe ein Foto auf dem Handy.", "No, but I have a photo on my phone.", "A realistic situation, but offices usually need the original document. It is better to ask what you can do now.", "missing"),
        ],
      },
      {
        id: "explain",
        line: { de: "Das ist ein Formular von Ihrem Vermieter. Damit bestätigt er, dass Sie dort eingezogen sind. Haben Sie so etwas?", en: "It’s a form from your landlord. With it he confirms that you have moved in there. Do you have something like that?" },
        replies: [
          ok("Ach so, ja! Das hat mir mein Vermieter gegeben. Hier, bitte.", "Oh, I see, yes! My landlord gave me that. Here you are.", "“Ach so” is the perfect way to say “oh, now I understand”.", "form"),
          ok("Nein, das habe ich leider nicht. Was kann ich jetzt machen?", "No, unfortunately I don’t have that. What can I do now?", "Good: honest and polite, and you ask for the next step.", "missing"),
          no("Egal, machen Sie einfach.", "Whatever, just do it.", "This sounds rude, and the clerk cannot skip a required document. Stay polite and ask what you can do instead.", "explain"),
        ],
      },
      {
        id: "missing",
        line: { de: "Ohne die Bestätigung kann ich Sie heute leider nicht anmelden. Bitte bringen Sie sie zu einem neuen Termin mit.", en: "Without the confirmation I unfortunately can’t register you today. Please bring it to a new appointment." },
        replies: [
          ok("Verstehe. Dann frage ich meinen Vermieter und buche einen neuen Termin. Vielen Dank!", "I understand. Then I’ll ask my landlord and book a new appointment. Thank you very much!", "That is the right reaction. Ask your landlord for the form; they are expected to provide it.", "end"),
          no("Das ist nicht fair! Ich habe so lange auf den Termin gewartet.", "That’s not fair! I waited so long for this appointment.", "Frustrating, we know. But complaining won’t change the rule and makes the conversation harder. Accept it calmly and plan the next step.", "missing"),
        ],
      },
      {
        id: "form",
        line: { de: "Danke. Bitte prüfen Sie Ihre Daten auf dem Bildschirm: Name, Geburtsdatum, neue Adresse. Ist alles richtig?", en: "Thank you. Please check your details on the screen: name, date of birth, new address. Is everything correct?" },
        replies: [
          ok("Moment … Nein, die Hausnummer stimmt nicht. Es ist die 12, nicht die 21.", "One moment … No, the house number isn’t right. It’s 12, not 21.", "Excellent. Always check carefully. A wrong detail on your registration certificate can cause trouble later.", "done"),
          ok("Ja, alles ist richtig.", "Yes, everything is correct.", "Good, as long as you really checked every line, including the spelling of your name.", "done"),
          no("Ja, ja, egal.", "Yeah, yeah, whatever.", "Please take a moment to check. The bank, your employer and other offices will use this certificate, so errors matter.", "form"),
        ],
      },
      {
        id: "done",
        line: { de: "Hier ist Ihre Meldebescheinigung. Bewahren Sie sie bitte gut auf. Haben Sie noch Fragen?", en: "Here is your registration certificate. Please keep it safe. Do you have any other questions?" },
        replies: [
          ok("Nein, das ist alles. Vielen Dank und auf Wiedersehen!", "No, that’s everything. Thank you very much and goodbye!", "Perfect, polite ending.", "end"),
          ok("Nein, danke. Vielen Dank für Ihre Hilfe! Schönen Tag noch.", "No, thanks. Thank you for your help! Have a nice day.", "Lovely. “Schönen Tag noch” is a friendly way to leave.", "end"),
          no("Kein.", "No (wrong word).", "“Kein” goes before a noun (kein Problem). As an answer on its own, say “Nein, danke.”", "done"),
        ],
      },
    ],
    takeaways: [
      { de: "Ich möchte mich anmelden.", en: "I would like to register (my address)." },
      { de: "Ich bin vor einer Woche nach Hamburg gezogen.", en: "I moved to Hamburg a week ago." },
      { de: "die Wohnungsgeberbestätigung", en: "the landlord’s confirmation that you moved in" },
      { de: "Was kann ich jetzt machen?", en: "What can I do now?" },
      { de: "Die Hausnummer stimmt nicht.", en: "The house number isn’t right." },
      { de: "die Meldebescheinigung", en: "the registration certificate" },
      { de: "Vielen Dank für Ihre Hilfe!", en: "Thank you for your help!" },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "flat-viewing",
    title: "Viewing a flat",
    setting: "A two-room flat in Stuttgart; the landlady shows you around",
    level: "A2",
    track: "daily",
    partner: "Frau Krüger, landlady",
    start: "start",
    nodes: [
      {
        id: "start",
        line: { de: "Guten Tag! Sie kommen sicher wegen der Wohnung. Kommen Sie herein.", en: "Hello! You must be here about the flat. Come in." },
        replies: [
          ok("Guten Tag, Frau Krüger. Ja, ich bin Arjun Mehta. Wir haben gestern telefoniert.", "Hello, Mrs Krüger. Yes, I’m Arjun Mehta. We spoke on the phone yesterday.", "Great first impression: greeting with her name, your full name, and a reminder of your call.", "tour"),
          ok("Guten Tag! Vielen Dank, dass ich die Wohnung besichtigen darf.", "Hello! Thank you for letting me view the flat.", "Very polite. Landlords often have many applicants, so friendliness counts.", "tour"),
          no("Hi! Ja, die Wohnung. Wo ist das Schlafzimmer?", "Hi! Yes, the flat. Where is the bedroom?", "Too fast and too casual. Introduce yourself first: in Germany, the viewing is also an interview for you as a tenant.", "start"),
        ],
      },
      {
        id: "tour",
        line: { de: "Also, hier ist das Wohnzimmer, dort die Küche und hinten das Bad. Die Wohnung hat 55 Quadratmeter.", en: "So, here is the living room, there the kitchen and at the back the bathroom. The flat is 55 square metres." },
        replies: [
          ok("Die Wohnung ist sehr hell. Gehört die Einbauküche zur Wohnung?", "The flat is very bright. Is the fitted kitchen included?", "Smart question: many German flats are rented without a kitchen.", "kitchen"),
          ok("Sehr schön! Wie hoch sind die Nebenkosten?", "Very nice! How much are the additional costs?", "Good. The running costs (Nebenkosten) are an important part of the total rent.", "costs"),
          no("Das ist aber klein.", "That’s small, though.", "Honest, but it sounds negative and the landlady may lose interest in you. Say something positive or ask a neutral question.", "tour"),
        ],
      },
      {
        id: "kitchen",
        line: { de: "Ja, die Einbauküche ist dabei. Herd, Kühlschrank und Spülmaschine sind neu.", en: "Yes, the fitted kitchen is included. The cooker, fridge and dishwasher are new." },
        replies: [
          ok("Super, das ist praktisch. Und wie hoch sind die Nebenkosten?", "Great, that’s practical. And how much are the additional costs?", "Good flow: a short positive reaction, then the next important question.", "costs"),
          no("Gut. Kann ich die Küche mitnehmen, wenn ich ausziehe?", "Good. Can I take the kitchen with me when I move out?", "A misunderstanding: the fitted kitchen belongs to the flat. You may only take a kitchen you bought yourself.", "kitchen"),
        ],
      },
      {
        id: "costs",
        line: { de: "Die Kaltmiete beträgt 780 Euro, dazu kommen 200 Euro Nebenkosten. Die Kaution beträgt drei Kaltmieten.", en: "The basic rent is 780 euros, plus 200 euros for additional costs. The deposit is three months’ basic rent." },
        replies: [
          ok("Verstehe. Sind Heizung und Wasser in den Nebenkosten enthalten?", "I see. Are heating and water included in the additional costs?", "Very good question. Always ask what the Nebenkosten cover.", "about"),
          ok("In Ordnung. Ab wann ist die Wohnung frei?", "All right. From when is the flat available?", "Good. The move-in date is essential for planning.", "about"),
          no("Das ist zu teuer. 500 Euro, okay?", "That’s too expensive. 500 euros, okay?", "Haggling over rent is unusual in Germany and can sound rude. If it is too expensive, thank her and keep looking.", "costs"),
        ],
      },
      {
        id: "about",
        line: { de: "Heizung und Wasser sind enthalten, und die Wohnung ist ab dem ersten März frei. Erzählen Sie doch mal: Was machen Sie beruflich?", en: "Heating and water are included, and the flat is free from the first of March. Tell me: what do you do for a living?" },
        replies: [
          ok("Ich arbeite als Softwareentwickler bei einer Firma hier in Stuttgart. Ich habe einen unbefristeten Arbeitsvertrag.", "I work as a software developer at a company here in Stuttgart. I have a permanent contract.", "Exactly what landlords want to hear: a stable job and a permanent contract (only say it if it is true).", "docs"),
          ok("Ich bin Softwareentwickler und arbeite bei einer Firma in Stuttgart. Ich rauche nicht und bin eher ruhig.", "I’m a software developer at a company in Stuttgart. I don’t smoke and I’m fairly quiet.", "Good. Not smoking and being quiet are real plus points for German landlords.", "docs"),
          no("Warum wollen Sie das wissen?", "Why do you want to know that?", "This question about your job is normal in Germany: the landlord wants to know you can pay the rent. Answer briefly and positively.", "about"),
        ],
      },
      {
        id: "docs",
        line: { de: "Schön. Bitte schicken Sie mir Ihre letzten drei Gehaltsabrechnungen, eine Kopie Ihres Passes und eine SCHUFA-Auskunft.", en: "Lovely. Please send me your last three payslips, a copy of your passport and a SCHUFA credit report." },
        replies: [
          ok("Gern, ich schicke Ihnen alles bis morgen per E-Mail. Vielen Dank für die Besichtigung!", "Of course, I’ll email you everything by tomorrow. Thank you for the viewing!", "Fast and reliable: sending documents quickly can win you the flat.", "end"),
          ok("Gern. Ich bin erst seit Kurzem in Deutschland. Kann ich Ihnen statt der Gehaltsabrechnungen meinen Arbeitsvertrag schicken?", "Of course. I’ve only been in Germany a short time. Can I send you my employment contract instead of payslips?", "A good, honest solution. New arrivals often don’t have three German payslips yet.", "end"),
          no("Nein, das ist zu privat.", "No, that’s too private.", "Landlords in Germany usually ask for these documents. Refusing outright will likely cost you the flat. If something is missing, offer an alternative.", "docs"),
        ],
      },
    ],
    takeaways: [
      { de: "Vielen Dank, dass ich die Wohnung besichtigen darf.", en: "Thank you for letting me view the flat." },
      { de: "Gehört die Einbauküche zur Wohnung?", en: "Is the fitted kitchen included?" },
      { de: "Wie hoch sind die Nebenkosten?", en: "How much are the additional costs?" },
      { de: "Sind Heizung und Wasser enthalten?", en: "Are heating and water included?" },
      { de: "Ab wann ist die Wohnung frei?", en: "From when is the flat available?" },
      { de: "die Kaltmiete / die Warmmiete", en: "basic rent / rent including heating and costs" },
      { de: "Ich schicke Ihnen alles per E-Mail.", en: "I’ll send you everything by email." },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "doctor-appointment-call",
    title: "Calling the doctor for an appointment",
    setting: "Phoning a GP practice (Hausarztpraxis) in Frankfurt",
    level: "A2",
    track: "daily",
    partner: "Frau Wagner, practice receptionist",
    start: "start",
    nodes: [
      {
        id: "start",
        line: { de: "Praxis Dr. Hoffmann, Wagner am Apparat. Was kann ich für Sie tun?", en: "Dr Hoffmann’s practice, Wagner speaking. What can I do for you?" },
        replies: [
          ok("Guten Tag, hier spricht Priya Nair. Ich möchte gern einen Termin vereinbaren.", "Hello, this is Priya Nair. I would like to make an appointment.", "Perfect phone opening: greeting, your name, your request.", "reason"),
          ok("Guten Tag, mein Name ist Priya Nair. Ich brauche einen Termin bei Dr. Hoffmann.", "Hello, my name is Priya Nair. I need an appointment with Dr Hoffmann.", "Good. On the phone, always say your name first.", "reason"),
          no("Hallo, Termin, bitte.", "Hi, appointment, please.", "Too short for a phone call. Germans expect you to say who is calling: “Guten Tag, hier spricht …”.", "start"),
        ],
      },
      {
        id: "reason",
        line: { de: "Worum geht es denn? Haben Sie akute Beschwerden?", en: "What is it about? Do you have acute symptoms?" },
        replies: [
          ok("Ja, ich habe seit drei Tagen Halsschmerzen und Fieber.", "Yes, I’ve had a sore throat and a fever for three days.", "Very clear. “seit + time” is the right way to say how long you have had symptoms.", "today"),
          ok("Nein, ich möchte nur einen Check-up machen lassen.", "No, I’d just like a check-up.", "Fine. Routine appointments are usually booked further ahead.", "later"),
          no("Ich bin Halsschmerzen.", "I am sore throat.", "Use “haben” for symptoms: “Ich habe Halsschmerzen.” “Ich bin …” only works with adjectives: “Ich bin krank.”", "reason"),
        ],
      },
      {
        id: "today",
        line: { de: "Dann kommen Sie heute in die offene Sprechstunde, zwischen 10 und 12 Uhr. Sind Sie zum ersten Mal bei uns?", en: "Then come to the walk-in hours today, between 10 and 12. Is this your first time with us?" },
        replies: [
          ok("Ja, ich bin neu hier. Was muss ich mitbringen?", "Yes, I’m new here. What do I need to bring?", "Good question to ask as a new patient.", "insurance"),
          ok("Ja, zum ersten Mal. Ich komme dann gegen elf Uhr.", "Yes, the first time. I’ll come at about eleven then.", "Good: you confirmed a time within the walk-in hours.", "insurance"),
          no("Okay, ich komme um 13 Uhr.", "Okay, I’ll come at 1 p.m.", "Listen carefully: the walk-in hours are between 10 and 12. At 13 Uhr they may be closed.", "today"),
        ],
      },
      {
        id: "later",
        line: { de: "Für einen Check-up ist der nächste freie Termin am 14. Januar um 9 Uhr. Passt Ihnen das?", en: "For a check-up, the next free appointment is on 14 January at 9 a.m. Does that suit you?" },
        replies: [
          ok("Ja, das passt mir gut. Ich bin übrigens zum ersten Mal bei Ihnen.", "Yes, that suits me well. By the way, it’s my first time with you.", "Good: you accepted and gave useful information.", "insurance"),
          ok("Um 9 Uhr arbeite ich leider. Geht es auch später am Tag?", "Unfortunately I’m working at 9. Is a later time possible?", "Polite and clear. “Geht es auch …?” is a great way to ask for an alternative.", "laterslot"),
          no("Nein. Morgen.", "No. Tomorrow.", "Too abrupt, and routine check-ups are rarely available the next day. Ask politely: “Haben Sie vielleicht einen früheren Termin?”", "later"),
        ],
      },
      {
        id: "laterslot",
        line: { de: "Am selben Tag hätte ich noch um 16:30 Uhr etwas frei. Geht das?", en: "On the same day I still have something at 4:30 p.m. Does that work?" },
        replies: [
          ok("Ja, 16:30 Uhr passt mir perfekt. Vielen Dank!", "Yes, 4:30 p.m. suits me perfectly. Thank you!", "Great. “Das passt mir” is the standard way to accept a time.", "insurance"),
          no("Ja, ich komme am halb fünf.", "Yes, I’ll come on half past four.", "Times use “um”: “um halb fünf” or “um 16:30 Uhr”. “am” is for days and dates (am Montag, am 14. Januar).", "laterslot"),
        ],
      },
      {
        id: "insurance",
        line: { de: "Gut, ich trage Sie ein. Bei welcher Krankenkasse sind Sie versichert? Bitte bringen Sie Ihre Versichertenkarte mit.", en: "Good, I’ll put you down. Which health insurance fund are you with? Please bring your insurance card." },
        replies: [
          ok("Ich bin bei der AOK versichert. Die Karte bringe ich mit.", "I’m insured with the AOK. I’ll bring the card.", "Correct: “bei der … versichert sein”.", "bye"),
          ok("Ich bin bei der Techniker Krankenkasse. Muss ich sonst noch etwas mitbringen?", "I’m with the Techniker Krankenkasse. Do I need to bring anything else?", "Good. Asking what else to bring avoids surprises.", "bye"),
          no("Ich habe kein Krankenkasse, ich habe eine Karte.", "I have no health fund, I have a card.", "Two problems: Krankenkasse is feminine (keine Krankenkasse), and the card comes from your Krankenkasse. Say which fund you are with: “Ich bin bei der … versichert.”", "insurance"),
        ],
      },
      {
        id: "bye",
        line: { de: "Nur die Karte und, falls Sie Medikamente nehmen, eine Liste. Dann bis bald, Frau Nair. Auf Wiederhören!", en: "Just the card and, if you take any medication, a list. See you soon, Ms Nair. Goodbye!" },
        replies: [
          ok("Vielen Dank! Auf Wiederhören!", "Thank you very much! Goodbye!", "Perfect. On the phone, Germans say “Auf Wiederhören” (hear you again), not “Auf Wiedersehen”.", "end"),
          no("Danke, tschüss, Wagner!", "Thanks, bye, Wagner!", "Calling someone by their bare surname sounds rude. Use “Frau Wagner”, or simply “Vielen Dank, auf Wiederhören!”", "bye"),
        ],
      },
    ],
    takeaways: [
      { de: "Guten Tag, hier spricht …", en: "Hello, this is … speaking." },
      { de: "Ich möchte gern einen Termin vereinbaren.", en: "I would like to make an appointment." },
      { de: "Ich habe seit drei Tagen Fieber.", en: "I have had a fever for three days." },
      { de: "Passt Ihnen das? – Ja, das passt mir gut.", en: "Does that suit you? – Yes, that suits me well." },
      { de: "Geht es auch später?", en: "Is a later time possible?" },
      { de: "Ich bin bei der AOK versichert.", en: "I am insured with the AOK." },
      { de: "Auf Wiederhören!", en: "Goodbye! (on the phone)" },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "call-in-sick",
    title: "Calling in sick",
    setting: "8 a.m., you wake up with a high fever and phone your team lead",
    level: "A2",
    track: "office",
    partner: "Herr Weber, your team lead",
    start: "start",
    nodes: [
      {
        id: "start",
        line: { de: "Weber.", en: "Weber. (He answers with his surname, as many Germans do.)" },
        replies: [
          ok("Guten Morgen, Herr Weber. Hier ist Rahul Sharma.", "Good morning, Mr Weber. This is Rahul Sharma.", "Good: greeting plus your name. When someone answers with just their surname, that is your cue.", "illness"),
          ok("Guten Morgen, Herr Weber, hier spricht Rahul Sharma. Haben Sie kurz Zeit?", "Good morning, Mr Weber, Rahul Sharma speaking. Do you have a moment?", "Very polite. “Haben Sie kurz Zeit?” is a nice way to start a call.", "illness"),
          no("Hallo, ich bin krank, ich komme nicht.", "Hi, I’m sick, I’m not coming.", "Say who is calling first, and greet him properly. Then explain.", "start"),
        ],
      },
      {
        id: "illness",
        line: { de: "Guten Morgen, Herr Sharma. Was gibt es?", en: "Good morning, Mr Sharma. What’s up?" },
        replies: [
          ok("Ich muss mich leider krankmelden. Ich habe hohes Fieber und Kopfschmerzen.", "Unfortunately I have to call in sick. I have a high fever and a headache.", "Exactly the phrase: “sich krankmelden”. Short and clear.", "howlong"),
          ok("Es geht mir leider nicht gut. Ich habe Fieber und kann heute nicht arbeiten.", "Unfortunately I’m not well. I have a fever and can’t work today.", "Clear and polite.", "howlong"),
          no("Ich bin krank, weil gestern ich habe Pizza gegessen.", "I’m sick because yesterday I have eaten pizza.", "Two things: after “weil” the verb goes to the end (“weil ich gestern Pizza gegessen habe”), and you don’t need to give details about your illness.", "illness"),
        ],
      },
      {
        id: "howlong",
        line: { de: "Oh, das tut mir leid. Wissen Sie schon, wie lange Sie ausfallen?", en: "Oh, I’m sorry. Do you already know how long you’ll be off?" },
        replies: [
          ok("Ich gehe heute zum Arzt. Danach weiß ich mehr und melde mich bei Ihnen.", "I’m going to the doctor today. After that I’ll know more and get back to you.", "Ideal: honest, and you promise an update.", "note"),
          ok("Wahrscheinlich zwei oder drei Tage. Ich gebe Ihnen nach dem Arztbesuch Bescheid.", "Probably two or three days. I’ll let you know after I’ve seen the doctor.", "Good: an estimate plus a promise to confirm.", "note"),
          no("Keine Ahnung, mal sehen.", "No idea, we’ll see.", "Too casual for your manager. Even if you don’t know, say when you will tell him: “Ich melde mich nach dem Arztbesuch.”", "howlong"),
        ],
      },
      {
        id: "note",
        line: { de: "Okay. Denken Sie bitte an die Krankmeldung, falls Sie länger krank sind.", en: "Okay. Please remember the sick note if you are ill for longer." },
        replies: [
          ok("Ja, natürlich. Ich kümmere mich darum.", "Yes, of course. I’ll take care of it.", "Good. “Ich kümmere mich darum” is a very useful work phrase.", "tasks"),
          ok("Mache ich. Ich frage heute beim Arzt danach.", "Will do. I’ll ask the doctor about it today.", "Good and natural.", "tasks"),
          no("Nein, das brauche ich nicht.", "No, I don’t need that.", "Your employer can ask for a sick note, and the rules are in your contract. Agree politely and check your contract.", "note"),
        ],
      },
      {
        id: "tasks",
        line: { de: "Gut. Gibt es heute etwas Dringendes, das jemand übernehmen muss?", en: "Good. Is there anything urgent today that someone needs to take over?" },
        replies: [
          ok("Ja, um 14 Uhr habe ich einen Termin mit einem Kunden. Könnte Ananya ihn übernehmen? Sie kennt das Projekt.", "Yes, at 2 p.m. I have a meeting with a client. Could Ananya take it over? She knows the project.", "Very professional: you name the task and suggest a solution.", "bye"),
          ok("Nein, heute ist nichts Dringendes. Meine Aufgaben stehen alle im Ticketsystem.", "No, there’s nothing urgent today. All my tasks are in the ticket system.", "Good: you reassure him and tell him where to find your work.", "bye"),
          no("Das ist nicht mein Problem, ich bin krank.", "That’s not my problem, I’m sick.", "You are right that you should rest, but this sounds rude. Help briefly with a handover; it takes one minute.", "tasks"),
        ],
      },
      {
        id: "bye",
        line: { de: "Alles klar, ich kümmere mich darum. Gute Besserung, Herr Sharma!", en: "All right, I’ll take care of it. Get well soon, Mr Sharma!" },
        replies: [
          ok("Vielen Dank! Ich melde mich morgen wieder. Auf Wiederhören!", "Thank you very much! I’ll be in touch again tomorrow. Goodbye!", "Perfect ending.", "end"),
          no("Danke, gleichfalls!", "Thanks, likewise!", "A classic mistake: “gleichfalls” or “Ihnen auch” would wish him to get well too, but he is not ill. Just say “Danke!”", "bye"),
        ],
      },
    ],
    takeaways: [
      { de: "Ich muss mich leider krankmelden.", en: "Unfortunately I have to call in sick." },
      { de: "Ich habe hohes Fieber.", en: "I have a high fever." },
      { de: "Ich melde mich nach dem Arztbesuch.", en: "I’ll get in touch after seeing the doctor." },
      { de: "Ich kümmere mich darum.", en: "I’ll take care of it." },
      { de: "Könnte … das übernehmen?", en: "Could … take that over?" },
      { de: "Gute Besserung! – Danke!", en: "Get well soon! – Thank you!" },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "bank-account",
    title: "Opening a bank account",
    setting: "A bank branch in Düsseldorf, your first week in Germany",
    level: "A2",
    track: "daily",
    partner: "Herr Yılmaz, bank adviser",
    start: "start",
    nodes: [
      {
        id: "start",
        line: { de: "Guten Tag! Bitte nehmen Sie Platz. Wie kann ich Ihnen helfen?", en: "Hello! Please take a seat. How can I help you?" },
        replies: [
          ok("Guten Tag. Ich möchte ein Girokonto eröffnen.", "Hello. I would like to open a current account.", "Exactly the right words: “ein Girokonto eröffnen”.", "docs"),
          ok("Guten Tag. Ich bin neu in Deutschland und brauche ein Konto für mein Gehalt.", "Hello. I’m new in Germany and need an account for my salary.", "Good: clear context and need.", "docs"),
          no("Ich will Geld haben.", "I want to have money.", "This sounds like you want a loan or cash. Say what you need: “Ich möchte ein Girokonto eröffnen.”", "start"),
        ],
      },
      {
        id: "docs",
        line: { de: "Sehr gern. Dafür brauche ich Ihren Reisepass und Ihre Meldebescheinigung.", en: "With pleasure. For that I need your passport and your registration certificate." },
        replies: [
          ok("Hier ist mein Reisepass. Die Meldebescheinigung habe ich auch dabei.", "Here is my passport. I have the registration certificate with me too.", "Well prepared.", "card"),
          ok("Ich habe noch keine Meldebescheinigung. Mein Termin beim Bürgeramt ist nächste Woche.", "I don’t have a registration certificate yet. My appointment at the Bürgeramt is next week.", "Honest and clear. This is a common situation for new arrivals.", "noreg"),
          no("Brauchen Sie wirklich alles? Mein Pass reicht doch.", "Do you really need everything? My passport is enough.", "Banks have to check your identity and address. Arguing won’t help; ask what is possible instead.", "docs"),
        ],
      },
      {
        id: "noreg",
        line: { de: "Ohne Meldeadresse ist das bei uns leider schwierig. Kommen Sie gern nach Ihrem Termin wieder.", en: "Without a registered address it’s unfortunately difficult with us. You’re welcome to come back after your appointment." },
        replies: [
          ok("Kein Problem. Dann komme ich nächste Woche mit der Bescheinigung wieder. Vielen Dank!", "No problem. Then I’ll come back next week with the certificate. Thank you!", "Good: calm and polite. You keep a good relationship with the bank.", "end"),
          no("Das ist doch blöd!", "That’s stupid!", "Understandable frustration, but “blöd” is rude here. Stay friendly: you may need this adviser again.", "noreg"),
        ],
      },
      {
        id: "card",
        line: { de: "Danke. Möchten Sie zum Konto eine Debitkarte und Online-Banking?", en: "Thank you. Would you like a debit card and online banking with the account?" },
        replies: [
          ok("Ja, bitte, beides. Gibt es eine Kontoführungsgebühr?", "Yes, please, both. Is there an account fee?", "Very good question. Many German accounts charge a monthly fee.", "fees"),
          ok("Ja, gern. Kann ich auch mit dem Handy bezahlen?", "Yes, please. Can I also pay with my phone?", "Good, practical question.", "fees"),
          no("Ja, ich möchte eine Kreditkarte, weil ich keine Geld habe.", "Yes, I want a credit card because I have no money.", "Geld is neuter: “kein Geld”. And telling a bank you have no money is not a good idea when opening an account!", "card"),
        ],
      },
      {
        id: "fees",
        line: { de: "Für das Konto gibt es eine kleine monatliche Gebühr. Alle Details stehen in diesem Preisblatt. Mit der App können Sie auch mobil bezahlen.", en: "There is a small monthly fee for the account. All details are on this price sheet. With the app you can also pay by phone." },
        replies: [
          ok("Danke. Ich lese das Preisblatt kurz durch. Wo muss ich dann unterschreiben?", "Thanks. I’ll quickly read the price sheet. Where do I sign then?", "Good habit: read first, then sign.", "sign"),
          ok("Können Sie mir das Preisblatt mitgeben? Ich möchte es zu Hause in Ruhe lesen.", "Can I take the price sheet with me? I’d like to read it at home in peace.", "Completely acceptable. You never have to sign on the spot.", "sign"),
          no("Okay, ich unterschreibe alles ohne Lesen.", "Okay, I’ll sign everything without reading.", "Grammar: “ohne zu lesen”. And please never sign a contract you haven’t read.", "fees"),
        ],
      },
      {
        id: "sign",
        line: { de: "Natürlich. Ihre Karte und die PIN bekommen Sie in ein paar Tagen getrennt per Post.", en: "Of course. You will receive your card and the PIN separately by post in a few days." },
        replies: [
          ok("Super, vielen Dank für Ihre Hilfe!", "Great, thank you for your help!", "Perfect.", "end"),
          ok("Alles klar. Und an welche Adresse schicken Sie die Post?", "All right. And to which address will you send the post?", "Sensible: make sure your name is on the letterbox so the post arrives.", "end"),
          no("Können Sie mir die PIN jetzt sagen?", "Can you tell me the PIN now?", "Banks never tell you a PIN in person or on the phone; it always comes separately for security. Be suspicious if anyone asks for or offers your PIN.", "sign"),
        ],
      },
    ],
    takeaways: [
      { de: "Ich möchte ein Girokonto eröffnen.", en: "I would like to open a current account." },
      { de: "Ich habe noch keine Meldebescheinigung.", en: "I don’t have a registration certificate yet." },
      { de: "Gibt es eine Kontoführungsgebühr?", en: "Is there an account fee?" },
      { de: "Kann ich auch mit dem Handy bezahlen?", en: "Can I also pay with my phone?" },
      { de: "Ich möchte es zu Hause in Ruhe lesen.", en: "I’d like to read it at home in peace." },
      { de: "Wo muss ich unterschreiben?", en: "Where do I need to sign?" },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "daily-standup",
    title: "Daily stand-up in a dev team",
    setting: "Morning stand-up on a video call at a Berlin start-up; the team uses du",
    level: "B1",
    track: "it",
    partner: "Lena, Scrum Master",
    start: "start",
    nodes: [
      {
        id: "start",
        line: { de: "Guten Morgen zusammen! Deepak, magst du anfangen? Was hast du gestern gemacht?", en: "Good morning, everyone! Deepak, would you like to start? What did you do yesterday?" },
        replies: [
          ok("Guten Morgen! Gestern habe ich das Login-Ticket abgeschlossen und den Code zum Review geschickt.", "Good morning! Yesterday I finished the login ticket and sent the code for review.", "Clear and concise, with the verb in second position. That is stand-up German.", "today"),
          ok("Morgen! Gestern habe ich am Login-Feature gearbeitet. Die Unit-Tests laufen schon.", "Morning! Yesterday I worked on the login feature. The unit tests are already passing.", "Good. “an etwas arbeiten” takes the dative: am Login-Feature.", "today"),
          no("Gestern ich habe gearbeitet am Login.", "Yesterday I have worked on the login.", "Word order: when “gestern” comes first, the verb comes next: “Gestern habe ich am Login gearbeitet.” The participle goes to the end.", "start"),
        ],
      },
      {
        id: "today",
        line: { de: "Super. Und was steht heute bei dir an?", en: "Great. And what’s on for you today?" },
        replies: [
          ok("Heute kümmere ich mich um den Fehler in der Zahlungsschnittstelle.", "Today I’m dealing with the bug in the payment API.", "Good use of “sich kümmern um”.", "blocker"),
          ok("Heute fange ich mit dem Ticket zum Zurücksetzen des Passworts an.", "Today I’m starting on the password reset ticket.", "Correct separable verb: fange … an.", "blocker"),
          no("Heute ich mache Bug.", "Today I make bug.", "Two fixes: verb second (“Heute mache ich …”) and an article: “Heute behebe ich einen Bug.”", "today"),
        ],
      },
      {
        id: "blocker",
        line: { de: "Okay. Gibt es irgendwelche Blocker?", en: "Okay. Any blockers?" },
        replies: [
          ok("Ja, leider. Ich habe noch keinen Zugriff auf die Testdatenbank. Wer kann mir den geben?", "Yes, unfortunately. I still don’t have access to the test database. Who can give it to me?", "Clear blocker with a direct question. That’s what stand-ups are for.", "access"),
          ok("Nein, im Moment läuft alles gut.", "No, everything is going well at the moment.", "Short and fine.", "after"),
          no("Ja, das Problem ist sehr kompliziert. Also, zuerst habe ich die Logs geöffnet, dann habe ich …", "Yes, the problem is very complicated. So, first I opened the logs, then I …", "Stand-ups are short. Name the blocker in one sentence and offer to discuss details afterwards: “Können wir das nach dem Stand-up besprechen?”", "blocker"),
        ],
      },
      {
        id: "access",
        line: { de: "Das kann Jonas machen, aber er ist heute Nachmittag in einem Workshop. Reicht es dir bis morgen früh?", en: "Jonas can do that, but he’s in a workshop this afternoon. Is tomorrow morning soon enough for you?" },
        replies: [
          ok("Ja, das reicht. Bis dahin schreibe ich die Unit-Tests.", "Yes, that’s fine. Until then I’ll write the unit tests.", "Flexible and productive.", "after"),
          ok("Leider nicht ganz, sonst verschiebt sich das Release. Könnte Jonas es vielleicht noch vor dem Workshop machen?", "Not quite, unfortunately, or the release will slip. Could Jonas maybe do it before the workshop?", "Good: you explain the impact and suggest a solution politely, using “könnte” and “vielleicht”.", "after"),
          no("Nein. Das muss sofort passieren!", "No. That has to happen immediately!", "Too demanding for a team setting. Explain why it is urgent and ask politely with “Könnte …?”", "access"),
        ],
      },
      {
        id: "after",
        line: { de: "Perfekt, danke dir. Dann ist Ananya dran. Ach, Deepak, kannst du nach dem Stand-up kurz bleiben? Ich habe eine Frage zur Schätzung.", en: "Perfect, thanks. Then it’s Ananya’s turn. Oh, Deepak, can you stay on briefly after the stand-up? I have a question about the estimate." },
        replies: [
          ok("Klar, ich bleibe dran.", "Sure, I’ll stay on.", "Natural, friendly team language.", "estimate"),
          ok("Ja, gern. Ich habe danach eine Viertelstunde Zeit.", "Yes, happy to. I have fifteen minutes afterwards.", "Good: you agree and set a time frame.", "estimate"),
          no("Jetzt nicht, ich habe keine Lust.", "Not now, I don’t feel like it.", "“Keine Lust” is very blunt at work. If you really can’t, offer another time: “Gerade passt es schlecht. Geht es um elf?”", "after"),
        ],
      },
      {
        id: "estimate",
        line: { de: "Danke. Wie viele Story Points würdest du für das neue Ticket schätzen?", en: "Thanks. How many story points would you estimate for the new ticket?" },
        replies: [
          ok("Ich würde fünf Punkte schätzen, weil wir die externe Schnittstelle noch nicht kennen.", "I’d estimate five points, because we don’t know the external API yet.", "Excellent: an estimate with a reason, and the verb correctly at the end after “weil”.", "end"),
          ok("Schwer zu sagen. Darf ich mir zuerst die Anforderungen genauer anschauen und dir bis heute Nachmittag Bescheid geben?", "Hard to say. May I look at the requirements more closely first and let you know by this afternoon?", "Professional: you don’t guess, you commit to a time.", "end"),
          no("Ein Punkt, das ist einfach.", "One point, that’s easy.", "Maybe, but give a reason. Over-optimistic estimates without explanation worry German teams. Try: “Ich würde … schätzen, weil …”.", "estimate"),
        ],
      },
    ],
    takeaways: [
      { de: "Gestern habe ich … abgeschlossen.", en: "Yesterday I finished …" },
      { de: "Heute kümmere ich mich um …", en: "Today I’m dealing with …" },
      { de: "Ich habe noch keinen Zugriff auf …", en: "I don’t have access to … yet." },
      { de: "Können wir das nach dem Stand-up besprechen?", en: "Can we discuss that after the stand-up?" },
      { de: "Sonst verschiebt sich das Release.", en: "Otherwise the release will slip." },
      { de: "Ich würde … schätzen, weil …", en: "I would estimate …, because …" },
      { de: "Ich gebe dir bis heute Nachmittag Bescheid.", en: "I’ll let you know by this afternoon." },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "nursing-handover",
    title: "Shift handover on the ward",
    setting: "6 a.m. handover from the night shift on an internal medicine ward in Cologne",
    level: "B1",
    track: "nursing",
    partner: "Sabine, night-shift nurse",
    start: "start",
    nodes: [
      {
        id: "start",
        line: { de: "Guten Morgen, Lakshmi! Fangen wir mit Zimmer 12 an: Herr Braun, 78 Jahre, Lungenentzündung. Er hatte heute Nacht Fieber, 38,9 Grad.", en: "Good morning, Lakshmi! Let’s start with room 12: Mr Braun, 78, pneumonia. He had a fever last night, 38.9 degrees." },
        replies: [
          ok("Guten Morgen! Hat er etwas gegen das Fieber bekommen?", "Good morning! Did he get anything for the fever?", "Exactly the right follow-up question.", "fever"),
          ok("Guten Morgen! Wann wurde das Fieber zuletzt gemessen?", "Good morning! When was his temperature last taken?", "Good: you ask for the latest value. Note the passive “wurde … gemessen”.", "fever"),
          no("Okay, Fieber ist bei alten Leuten normal.", "Okay, fever is normal in old people.", "This is medically wrong and sounds dismissive. Fever in an elderly patient with pneumonia needs close monitoring.", "start"),
        ],
      },
      {
        id: "fever",
        line: { de: "Um drei Uhr hat er nach ärztlicher Anordnung Paracetamol bekommen. Um fünf waren es noch 38,1 Grad. Das ist alles dokumentiert.", en: "At three he was given paracetamol as prescribed. At five it was still 38.1 degrees. That’s all documented." },
        replies: [
          ok("Gut, dann messe ich um sieben noch einmal und sage es bei der Visite dem Arzt.", "Good, then I’ll take it again at seven and tell the doctor on the ward round.", "Professional plan: monitor, then report.", "pain"),
          ok("Danke. Trinkt er genug?", "Thanks. Is he drinking enough?", "Good clinical thinking: fluids matter with fever.", "pain"),
          no("Ich gebe ihm sicherheitshalber noch eine Tablette.", "I’ll give him another tablet, just to be safe.", "Never give medication without a doctor’s order. Monitor and report instead.", "fever"),
        ],
      },
      {
        id: "pain",
        line: { de: "Achte bitte darauf, dass er genug trinkt. Jetzt Zimmer 14: Frau Öztürk, gestern an der Hüfte operiert. Sie hat Schmerzen, ungefähr sechs von zehn.", en: "Please make sure he drinks enough. Now room 14: Mrs Öztürk, hip surgery yesterday. She is in pain, about six out of ten." },
        replies: [
          ok("Wann hat sie zuletzt ein Schmerzmittel bekommen?", "When did she last get a painkiller?", "The key question for the next dose.", "mobil"),
          ok("Ist eine Bedarfsmedikation angeordnet?", "Is there as-needed medication prescribed?", "Good: “Bedarfsmedikation” is the medication given as needed, within the doctor’s order.", "mobil"),
          no("Sechs ist nicht so schlimm.", "Six isn’t that bad.", "Pain is what the patient says it is. A six after surgery needs a plan: ask about her medication.", "pain"),
        ],
      },
      {
        id: "mobil",
        line: { de: "Um vier hat sie etwas bekommen, laut Plan darf sie ab sechs wieder etwas haben. Der Verband ist trocken. Heute soll sie zum ersten Mal mit der Physiotherapie aufstehen.", en: "She got something at four; according to the plan she can have more from six. The dressing is dry. Today she is supposed to get up for the first time with physiotherapy." },
        replies: [
          ok("Alles klar. Ich frage sie gleich nach ihren Schmerzen und gebe ihr das Schmerzmittel nach Plan, damit sie bei der Physio fit ist.", "Got it. I’ll ask her about her pain straight away and give her the painkiller according to plan so she’s ready for physio.", "Excellent: you connect pain control with mobilisation.", "family"),
          ok("Verstanden. Ich notiere mir: Physio heute, Verband trocken, Schmerzmittel ab sechs Uhr.", "Understood. I’m noting: physio today, dressing dry, painkiller from six.", "Repeating the key points back is a great safety habit.", "family"),
          no("Muss sie wirklich heute aufstehen? Ich habe viel zu tun.", "Does she really have to get up today? I have a lot to do.", "Early mobilisation is part of her treatment plan. Workload is real, but say it differently: “Wann kommt die Physiotherapie?”", "mobil"),
        ],
      },
      {
        id: "family",
        line: { de: "Genau. Ach ja, die Tochter von Herrn Braun ruft heute bestimmt an und möchte wissen, wie es ihm geht.", en: "Exactly. Oh, and Mr Braun’s daughter will probably call today and want to know how he is." },
        replies: [
          ok("Darf ich ihr Auskunft geben? Liegt eine Schweigepflichtentbindung vor?", "Am I allowed to give her information? Is there a confidentiality waiver?", "Exactly right. Without his consent you must not share medical details.", "close"),
          ok("Gut. Ich sage ihr, dass der Arzt ihr bei der Visite genauere Informationen geben kann.", "Good. I’ll tell her that the doctor can give her more detailed information at the ward round.", "Safe answer: medical information usually comes from the doctor.", "close"),
          no("Kein Problem, ich erzähle ihr alles über die Lungenentzündung.", "No problem, I’ll tell her everything about the pneumonia.", "Careful: medical confidentiality (Schweigepflicht) also applies to relatives. Check first whether the patient has agreed.", "family"),
        ],
      },
      {
        id: "close",
        line: { de: "Gut, dass du fragst. Hast du sonst noch Fragen, bevor ich nach Hause gehe?", en: "Good that you ask. Any other questions before I go home?" },
        replies: [
          ok("Nein, alles klar. Danke für die Übergabe und schlaf gut!", "No, all clear. Thanks for the handover and sleep well!", "Warm and professional. Colleagues appreciate this after a night shift.", "end"),
          ok("Nur eine: Wann ist heute die Visite?", "Just one: when is the ward round today?", "Good, practical question to plan your shift.", "end"),
          no("Nein. Tschüss.", "No. Bye.", "Not wrong, but a bit cold. A short “Danke für die Übergabe!” makes a big difference in a team.", "close"),
        ],
      },
    ],
    takeaways: [
      { de: "Wann wurde zuletzt gemessen?", en: "When was it last measured?" },
      { de: "nach ärztlicher Anordnung", en: "as prescribed by the doctor" },
      { de: "Wann hat sie zuletzt ein Schmerzmittel bekommen?", en: "When did she last get a painkiller?" },
      { de: "die Bedarfsmedikation", en: "as-needed medication" },
      { de: "Ich notiere mir …", en: "I’m noting down …" },
      { de: "Liegt eine Schweigepflichtentbindung vor?", en: "Is there a confidentiality waiver?" },
      { de: "Danke für die Übergabe!", en: "Thanks for the handover!" },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "interview-it",
    title: "Video interview for a developer job",
    setting: "First-round video interview with a software company in Munich",
    level: "B1",
    track: "it",
    partner: "Frau Becker, HR",
    start: "start",
    nodes: [
      {
        id: "start",
        line: { de: "Guten Tag, Herr Rao. Können Sie mich gut hören und sehen?", en: "Good afternoon, Mr Rao. Can you hear and see me well?" },
        replies: [
          ok("Guten Tag, Frau Becker. Ja, ich kann Sie gut hören und sehen. Vielen Dank für die Einladung.", "Good afternoon, Mrs Becker. Yes, I can hear and see you well. Thank you for the invitation.", "A perfect start: her name, a clear answer, and thanks for the invitation.", "intro"),
          ok("Guten Tag! Ja, alles funktioniert. Ich freue mich auf das Gespräch.", "Good afternoon! Yes, everything works. I’m looking forward to our conversation.", "Friendly and positive.", "intro"),
          no("Ja, ja, alles gut, wir können anfangen.", "Yeah, yeah, all good, we can start.", "Too rushed and informal for an interview. Greet her first and use her name.", "start"),
        ],
      },
      {
        id: "intro",
        line: { de: "Schön. Erzählen Sie doch bitte kurz etwas über sich.", en: "Good. Please tell me a little about yourself." },
        replies: [
          ok("Gern. Ich heiße Arjun Rao und bin Backend-Entwickler aus Bengaluru. Seit fünf Jahren arbeite ich mit Java und Spring, zurzeit bei einem Fintech-Unternehmen.", "Sure. My name is Arjun Rao and I’m a backend developer from Bengaluru. I’ve been working with Java and Spring for five years, currently at a fintech company.", "Good structure: who you are, your experience, where you work now.", "why"),
          no("Ich bin 29, ledig, habe zwei Geschwister, und mein Vater ist Ingenieur.", "I’m 29, single, have two siblings, and my father is an engineer.", "German interviewers expect your professional story, not family details. Talk about your role, skills and experience.", "intro"),
          no("Ich bin ein Entwickler, der hat viel Erfahrung.", "I am a developer who has a lot of experience.", "In a relative clause the verb goes to the end: “ein Entwickler, der viel Erfahrung hat”. Better still, be specific about your experience.", "intro"),
        ],
      },
      {
        id: "why",
        line: { de: "Warum möchten Sie in Deutschland arbeiten, und warum bei uns?", en: "Why do you want to work in Germany, and why with us?" },
        replies: [
          ok("Ich habe gelesen, dass Sie Ihre Plattform gerade in die Cloud migrieren. Genau daran habe ich in meinem letzten Projekt gearbeitet.", "I read that you are currently migrating your platform to the cloud. That’s exactly what I worked on in my last project.", "Excellent: you show you researched the company and link it to your experience.", "story"),
          ok("Ich möchte in einem internationalen Team an Produkten mit vielen Nutzern arbeiten. Ihr Fokus auf Qualität und Datenschutz passt sehr gut zu mir.", "I’d like to work in an international team on products with many users. Your focus on quality and data protection suits me very well.", "Good: motivation plus a reason that fits the company.", "story"),
          no("In Deutschland verdient man mehr Geld.", "You earn more money in Germany.", "Probably true for many, but as your only reason it sounds weak. Talk about the work, the team and the company.", "why"),
        ],
      },
      {
        id: "story",
        line: { de: "Erzählen Sie mir von einer schwierigen Situation in einem Projekt. Wie haben Sie sie gelöst?", en: "Tell me about a difficult situation in a project. How did you solve it?" },
        replies: [
          ok("Bei einem Release ist unsere Zahlungsschnittstelle ausgefallen. Ich habe das Problem analysiert, das Team informiert und innerhalb von zwei Stunden einen Fix bereitgestellt. Danach haben wir das Monitoring verbessert.", "During a release our payment API went down. I analysed the problem, informed the team and deployed a fix within two hours. Afterwards we improved our monitoring.", "Great answer: situation, action, result, and what you learned. German interviewers love the last part.", "german"),
          no("Ich hatte nie schwierige Situationen. Ich mache keine Fehler.", "I’ve never had difficult situations. I don’t make mistakes.", "Nobody believes this, and it sounds arrogant. Choose a real example and show how you handled it.", "story"),
        ],
      },
      {
        id: "german",
        line: { de: "Danke. Wie gut ist Ihr Deutsch, und lernen Sie weiter?", en: "Thank you. How good is your German, and are you still learning?" },
        replies: [
          ok("Ich habe das B1-Zertifikat und lerne jeden Tag weiter. In Meetings verstehe ich schon viel, und mein Ziel ist B2 bis Ende des Jahres.", "I have the B1 certificate and keep learning every day. I already understand a lot in meetings, and my goal is B2 by the end of the year.", "Honest, concrete and ambitious.", "startdate"),
          ok("Ehrlich gesagt bin ich noch auf A2-Niveau. Ich besuche aber einen Abendkurs und übe jeden Tag.", "To be honest, I’m still at A2 level. But I’m taking an evening course and practise every day.", "Honesty plus a clear learning plan is a good answer.", "startdate"),
          no("Mein Deutsch ist nicht so gut, aber im Team spricht man ja sowieso Englisch.", "My German isn’t that good, but the team speaks English anyway.", "Even in English-speaking teams, German matters for colleagues, customers and daily life. Show that you are willing to learn.", "german"),
        ],
      },
      {
        id: "startdate",
        line: { de: "Gut zu wissen. Wann könnten Sie bei uns anfangen?", en: "Good to know. When could you start with us?" },
        replies: [
          ok("Ich habe drei Monate Kündigungsfrist und brauche noch ein Visum. Deshalb wäre ein Start in etwa vier Monaten realistisch.", "I have a three-month notice period and still need a visa. So a start in about four months would be realistic.", "Very good: realistic and transparent. Companies hiring from abroad expect this.", "questions"),
          no("Morgen!", "Tomorrow!", "Enthusiastic, but unrealistic with a notice period and a visa. Give an honest time frame.", "startdate"),
        ],
      },
      {
        id: "questions",
        line: { de: "Vielen Dank. Haben Sie noch Fragen an uns?", en: "Thank you. Do you have any questions for us?" },
        replies: [
          ok("Ja, gern. Wie sieht die Einarbeitung in den ersten Wochen aus?", "Yes, please. What does onboarding look like in the first weeks?", "Great question: it shows you are already thinking about starting.", "end"),
          ok("Wie groß ist das Team, und mit welchen Technologien arbeitet es?", "How big is the team, and which technologies does it work with?", "Good, relevant question.", "end"),
          no("Nein, keine Fragen.", "No, no questions.", "This can seem like a lack of interest. Prepare two or three questions about the team, onboarding or the next steps.", "questions"),
        ],
      },
    ],
    takeaways: [
      { de: "Vielen Dank für die Einladung.", en: "Thank you for the invitation." },
      { de: "Seit fünf Jahren arbeite ich mit …", en: "I have been working with … for five years." },
      { de: "Genau daran habe ich gearbeitet.", en: "That’s exactly what I worked on." },
      { de: "Danach haben wir … verbessert.", en: "Afterwards we improved …" },
      { de: "Mein Ziel ist B2 bis Ende des Jahres.", en: "My goal is B2 by the end of the year." },
      { de: "Ich habe drei Monate Kündigungsfrist.", en: "I have a three-month notice period." },
      { de: "Wie sieht die Einarbeitung aus?", en: "What does onboarding look like?" },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    slug: "swiss-smalltalk",
    title: "Small talk with a colleague in Zürich",
    setting: "Coffee break on your first day at an office in Zürich",
    level: "A2",
    track: "swiss",
    partner: "Reto Meier, colleague from accounting",
    start: "start",
    nodes: [
      {
        id: "start",
        line: { de: "Grüezi! Sie sind sicher die neue Kollegin, oder? Ich bin Reto Meier aus der Buchhaltung.", en: "Hello! You must be the new colleague, right? I’m Reto Meier from accounting.", note: "Grüezi is the Swiss greeting for people you say Sie to." },
        replies: [
          ok("Grüezi, Herr Meier! Ja, ich bin Ananya Iyer. Ich habe heute angefangen.", "Hello, Mr Meier! Yes, I’m Ananya Iyer. I started today.", "Perfect: you used the Swiss greeting and his surname.", "du"),
          ok("Grüezi! Ja, genau, ich bin Ananya Iyer. Freut mich!", "Hello! Yes, exactly, I’m Ananya Iyer. Nice to meet you!", "Friendly and natural.", "du"),
          no("Hallo Reto! Ja, ich bin die Neue.", "Hi Reto! Yes, I’m the new one.", "He introduced himself with his full name, so use “Herr Meier” until he offers du. Many Swiss teams switch to du quickly, but let them offer it.", "start"),
        ],
      },
      {
        id: "du",
        line: { de: "Freut mich auch! Bei uns im Team sagen alle du. Ich bin Reto.", en: "Nice to meet you too! Everyone in our team says du. I’m Reto." },
        replies: [
          ok("Gern! Ich bin Ananya. Danke, Reto.", "Happily! I’m Ananya. Thanks, Reto.", "Accepting the du offer warmly is the normal reaction.", "coffee"),
          ok("Sehr gern, dann sagen wir du.", "Gladly, then let’s say du.", "Good, and now stay with du.", "coffee"),
          no("Okay, aber ich möchte lieber Sie sagen.", "Okay, but I’d rather say Sie.", "You can, but refusing an offered du can feel cold in a team. It is normal to accept.", "du"),
        ],
      },
      {
        id: "coffee",
        line: { de: "Möchtest du einen Kaffee? Die Maschine ist gleich da vorne.", en: "Would you like a coffee? The machine is just over there." },
        replies: [
          ok("Ja, gern, merci! Wo finde ich die Tassen?", "Yes, please, thanks! Where can I find the cups?", "Nice: “merci” is a very common way to say thank you in Switzerland.", "origin"),
          ok("Nein, danke, ich trinke lieber Tee. Gibt es auch Tee?", "No, thanks, I prefer tea. Is there tea too?", "Polite and clear.", "origin"),
          no("Ja, gib mir einen Kaffee.", "Yes, give me a coffee.", "A command sounds rude, even with du. Say “Ja, gern!” or “Ja, das wäre super.”", "coffee"),
        ],
      },
      {
        id: "origin",
        line: { de: "Hier, bitte. Woher kommst du eigentlich?", en: "Here you go. Where are you from, actually?" },
        replies: [
          ok("Ich komme aus Chennai, in Südindien. Und du? Bist du aus Zürich?", "I’m from Chennai, in South India. And you? Are you from Zürich?", "Great small talk: answer, then ask back.", "weekend"),
          ok("Aus Indien, aus Chennai. Jetzt wohne ich in Oerlikon.", "From India, from Chennai. Now I live in Oerlikon.", "Good, and mentioning your Zürich neighbourhood gives him something to talk about.", "weekend"),
          no("Ich komme von Indien.", "I come from of India.", "For countries and cities use “aus”: “Ich komme aus Indien.”", "origin"),
        ],
      },
      {
        id: "weekend",
        line: { de: "Ich komme aus Winterthur. Hast du am Wochenende schon etwas vor? Viele fahren in die Berge.", en: "I’m from Winterthur. Do you have any plans for the weekend? Lots of people go to the mountains." },
        replies: [
          ok("Ja, vielleicht fahre ich nach Luzern. Hast du einen Tipp?", "Yes, maybe I’ll go to Lucerne. Do you have a tip?", "Asking for tips is a great way to connect with colleagues.", "tip"),
          ok("Noch nicht. Was würdest du empfehlen?", "Not yet. What would you recommend?", "Good, polite question with “würdest”.", "tip"),
          no("Ich bleibe zu Hause. Die Schweiz ist viel zu teuer.", "I’m staying at home. Switzerland is far too expensive.", "Grammatically fine, but complaining about the country on day one sets a negative tone. Keep first conversations positive.", "weekend"),
        ],
      },
      {
        id: "tip",
        line: { de: "Hol dir ein Halbtax-Abo, dann kostet das Billett nur etwa die Hälfte. Und nimm eine Jacke mit, in den Bergen ist es kühl.", en: "Get a Halbtax travel card; then the ticket costs only about half. And take a jacket, it’s cool in the mountains." },
        replies: [
          ok("Danke für den Tipp! Das mache ich. Bis später!", "Thanks for the tip! I’ll do that. See you later!", "Friendly close to the conversation.", "end"),
          ok("Merci vielmal! Billett heisst Fahrkarte, oder?", "Thanks a lot! Billett means ticket, right?", "Yes: das Billett is the Swiss word for die Fahrkarte. Asking is the best way to learn.", "end"),
          no("Ich brauche kein Jacke.", "I don’t need jacket.", "Jacke is feminine: “Ich brauche keine Jacke.” And maybe take one anyway!", "tip"),
        ],
      },
    ],
    takeaways: [
      { de: "Grüezi, Herr Meier!", en: "Hello, Mr Meier! (Swiss, polite)" },
      { de: "Bei uns sagen alle du.", en: "Everyone here says du." },
      { de: "Merci vielmal!", en: "Thank you very much! (Swiss)" },
      { de: "Woher kommst du eigentlich?", en: "Where are you from, actually?" },
      { de: "Hast du am Wochenende schon etwas vor?", en: "Do you have any plans for the weekend?" },
      { de: "Was würdest du empfehlen?", en: "What would you recommend?" },
      { de: "das Billett / das Halbtax-Abo", en: "the ticket / the half-fare travel card (Swiss)" },
    ],
  },
]

/* ====================================================================== */
/* Writing templates                                                       */
/* ====================================================================== */

const formalTips = {
  greeting: "Formal greeting: “Sehr geehrte Frau …,” for a woman, “Sehr geehrter Herr …,” for a man, “Sehr geehrte Damen und Herren,” if you don’t know the name.",
  comma: "Put a comma after the greeting and start the next line with a lowercase letter (unless it begins with a noun or Sie/Ihr).",
  closing: "End with “Mit freundlichen Grüßen” on its own line, with no comma, and your name on the next line.",
  sie: "Always capitalise Sie, Ihnen, Ihr and Ihre when you address someone formally.",
}

export const templates: WritingTemplate[] = [
  {
    slug: "application-email",
    title: "Sending your CV for a job",
    level: "B1",
    situation: "You found a job advert and want to send your application documents by email.",
    template: `Betreff: Bewerbung als {position} – Referenznummer {reference}

{salutation},

mit großem Interesse habe ich Ihre Stellenanzeige für die Position als {position} auf {source} gelesen. Hiermit sende ich Ihnen meine Bewerbungsunterlagen.

Seit {years} Jahren arbeite ich als {currentRole} bei {currentCompany} in {city}. Dort bin ich vor allem für {mainTask} verantwortlich. Meine Deutschkenntnisse liegen auf dem Niveau {germanLevel}, und ich lerne weiter.

Im Anhang finden Sie mein Anschreiben, meinen Lebenslauf und meine Zeugnisse. Ich könnte ab {startDate} bei Ihnen anfangen.

Über eine Einladung zu einem Vorstellungsgespräch freue ich mich sehr.

Mit freundlichen Grüßen
{yourName}`,
    fields: [
      { key: "position", label: "Job title", example: "Backend-Entwickler" },
      { key: "reference", label: "Reference number from the advert", example: "IT-2027-045" },
      { key: "salutation", label: "Greeting", example: "Sehr geehrte Frau Becker" },
      { key: "source", label: "Where you saw the advert", example: "Ihrer Karriereseite" },
      { key: "years", label: "Years of experience", example: "fünf" },
      { key: "currentRole", label: "Your current role", example: "Softwareentwickler" },
      { key: "currentCompany", label: "Your current employer", example: "einem Fintech-Unternehmen" },
      { key: "city", label: "City", example: "Bengaluru" },
      { key: "mainTask", label: "Your main responsibility", example: "die Entwicklung von Zahlungsschnittstellen" },
      { key: "germanLevel", label: "German level", example: "B1" },
      { key: "startDate", label: "Earliest start date", example: "dem 1. Juli" },
      { key: "yourName", label: "Your full name", example: "Arjun Rao" },
    ],
    en: "Subject: Application as {position} – reference {reference}. {salutation}, I read your job advert for the position of {position} on {source} with great interest. I am hereby sending you my application documents. I have been working as {currentRole} at {currentCompany} in {city} for {years} years, where I am mainly responsible for {mainTask}. My German is at {germanLevel} level and I am still learning. Attached you will find my cover letter, CV and references. I could start with you from {startDate}. I would be very pleased to be invited to an interview. Kind regards, {yourName}",
    tips: [
      formalTips.greeting,
      formalTips.comma,
      formalTips.closing,
      "In Germany the documents usually go in one PDF: cover letter (Anschreiben), CV (Lebenslauf) and references (Zeugnisse).",
      "“ab dem 1. Juli” uses the dative: ab dem ersten Juli.",
    ],
  },
  {
    slug: "sick-email",
    title: "Telling your manager you are ill",
    level: "A2",
    situation: "You are ill and cannot come to work. You write to your manager early in the morning.",
    template: `Betreff: Krankmeldung – {yourName}

{salutation},

leider bin ich krank und kann heute, am {date}, nicht zur Arbeit kommen. Ich gehe heute zum Arzt und gebe Ihnen danach Bescheid, wie lange ich voraussichtlich ausfalle.

Dringend ist heute nur {urgentTask}. {colleague} kennt den Stand und kann das übernehmen.

Falls nötig, reiche ich die Krankmeldung vom Arzt nach.

Mit freundlichen Grüßen
{yourName}`,
    fields: [
      { key: "yourName", label: "Your name", example: "Rahul Sharma" },
      { key: "salutation", label: "Greeting", example: "Sehr geehrter Herr Weber" },
      { key: "date", label: "Today’s date", example: "12. März" },
      { key: "urgentTask", label: "Anything urgent today", example: "der Kundentermin um 14 Uhr" },
      { key: "colleague", label: "Colleague who can help", example: "Ananya" },
    ],
    en: "Subject: Sick notice – {yourName}. {salutation}, unfortunately I am ill and cannot come to work today, {date}. I am going to the doctor today and will let you know afterwards how long I will probably be off. The only urgent thing today is {urgentTask}. {colleague} knows the status and can take it over. If necessary, I will send the doctor’s sick note later. Kind regards, {yourName}",
    tips: [
      "Tell your employer before your working day starts. Many teams expect a phone call as well; check your contract or ask.",
      "You don’t have to say what illness you have. “Ich bin krank” is enough.",
      "In a friendly team, “Hallo Herr Weber,” or “Liebe Frau Schmidt,” is also fine. Keep the comma.",
      formalTips.comma,
      formalTips.closing,
    ],
  },
  {
    slug: "appointment-request",
    title: "Asking an office for an appointment",
    level: "A2",
    situation: "You can’t find a free appointment online at the Bürgeramt or another office, so you write an email.",
    template: `Betreff: Terminanfrage – {topic}

Sehr geehrte Damen und Herren,

ich bin am {moveDate} nach {city} gezogen und möchte {matter}. Leider finde ich online keinen freien Termin.

Könnten Sie mir bitte einen Termin anbieten? An folgenden Tagen bin ich flexibel: {availability}.

Bitte teilen Sie mir auch mit, welche Unterlagen ich mitbringen muss.

Vielen Dank im Voraus.

Mit freundlichen Grüßen
{yourName}
{address}
{phone}`,
    fields: [
      { key: "topic", label: "Subject in a few words", example: "Anmeldung einer Wohnung" },
      { key: "moveDate", label: "Date you moved", example: "1. Februar" },
      { key: "city", label: "City", example: "Hamburg" },
      { key: "matter", label: "What you want to do", example: "meine neue Wohnung anmelden" },
      { key: "availability", label: "When you are free", example: "montags und mittwochs ab 14 Uhr" },
      { key: "yourName", label: "Your name", example: "Priya Nair" },
      { key: "address", label: "Your address", example: "Musterstraße 12, 20095 Hamburg" },
      { key: "phone", label: "Your phone number", example: "0151 12345678" },
    ],
    en: "Subject: Appointment request – {topic}. Dear Sir or Madam, I moved to {city} on {moveDate} and would like to {matter}. Unfortunately I can’t find a free appointment online. Could you please offer me an appointment? I am flexible on the following days: {availability}. Please also let me know which documents I need to bring. Thank you in advance. Kind regards, {yourName}, {address}, {phone}",
    tips: [
      "“Sehr geehrte Damen und Herren,” is the standard greeting when you write to an office and don’t know a name.",
      formalTips.comma,
      "Put the verb at the end in “und möchte meine Wohnung anmelden”: the infinitive always goes last.",
      "Add your address and phone number under your name so the office can reach you.",
      formalTips.closing,
    ],
  },
  {
    slug: "landlord-inquiry",
    title: "Writing to a landlord about a flat",
    level: "A2",
    situation: "You saw a flat advert online and want to ask for a viewing.",
    template: `Betreff: Anfrage zur Wohnung {listing}

{salutation},

ich habe Ihre Anzeige auf {website} gesehen und interessiere mich sehr für die Wohnung in der {street}.

Kurz zu mir: Ich heiße {yourName} und arbeite als {job} bei {company}. {aboutMe}

Ich würde die Wohnung gern besichtigen. Am besten passt es mir {availability}. Gehaltsnachweise und eine Kopie meines Passes schicke ich Ihnen gern zu.

Ich freue mich auf Ihre Antwort.

Mit freundlichen Grüßen
{yourName}
{phone}`,
    fields: [
      { key: "listing", label: "Advert title or number", example: "2-Zimmer-Wohnung, Nr. 4821" },
      { key: "salutation", label: "Greeting", example: "Sehr geehrte Frau Krüger" },
      { key: "website", label: "Website", example: "einem Wohnungsportal" },
      { key: "street", label: "Street (feminine, after “in der”)", example: "Lindenstraße" },
      { key: "yourName", label: "Your name", example: "Arjun Mehta" },
      { key: "job", label: "Your job", example: "Softwareentwickler" },
      { key: "company", label: "Your employer", example: "einer IT-Firma in Stuttgart" },
      { key: "aboutMe", label: "A sentence about you", example: "Ich rauche nicht, habe keine Haustiere und bin ein ruhiger Mieter." },
      { key: "availability", label: "When you can view it", example: "unter der Woche ab 17 Uhr" },
      { key: "phone", label: "Phone number", example: "0151 12345678" },
    ],
    en: "Subject: Enquiry about the flat {listing}. {salutation}, I saw your advert on {website} and am very interested in the flat on {street}. Briefly about me: my name is {yourName} and I work as {job} at {company}. {aboutMe} I would like to view the flat. The best time for me is {availability}. I will gladly send you proof of income and a copy of my passport. I look forward to your reply. Kind regards, {yourName}, {phone}",
    tips: [
      "Landlords get many emails. Keep it short, friendly and complete, and send it quickly.",
      "Mention your job and contract: landlords want to know you can pay the rent.",
      "Only write what is true about yourself (non-smoker, no pets and so on).",
      formalTips.comma,
      formalTips.closing,
    ],
  },
  {
    slug: "cancel-contract",
    title: "Cancelling a contract (Kündigung)",
    level: "B1",
    situation: "You want to cancel your gym membership or phone contract in writing.",
    template: `{yourName}
{yourAddress}

{companyName}
{companyAddress}

{city}, den {date}

Kündigung meines Vertrags – Kundennummer {customerNumber}

Sehr geehrte Damen und Herren,

hiermit kündige ich meinen Vertrag ({contractType}) fristgerecht zum nächstmöglichen Zeitpunkt.

Bitte bestätigen Sie mir die Kündigung schriftlich und nennen Sie mir das Datum, an dem der Vertrag endet.

Bitte buchen Sie nach dem Vertragsende keine Beträge mehr von meinem Konto ab.

Mit freundlichen Grüßen
{yourName}`,
    fields: [
      { key: "yourName", label: "Your name", example: "Deepak Kumar" },
      { key: "yourAddress", label: "Your address", example: "Bergstraße 5, 80331 München" },
      { key: "companyName", label: "Company", example: "FitPlus GmbH" },
      { key: "companyAddress", label: "Company address", example: "Hauptstraße 20, 80333 München" },
      { key: "city", label: "Your city", example: "München" },
      { key: "date", label: "Today’s date", example: "15.04.2027" },
      { key: "customerNumber", label: "Customer or contract number", example: "123456" },
      { key: "contractType", label: "Type of contract", example: "Fitnessstudio-Mitgliedschaft" },
    ],
    en: "{yourName}, {yourAddress} / {companyName}, {companyAddress} / {city}, {date} / Cancellation of my contract – customer number {customerNumber}. Dear Sir or Madam, I hereby give notice to cancel my contract ({contractType}) at the earliest possible date. Please confirm the cancellation in writing and tell me the date on which the contract ends. Please do not debit any more amounts from my account after the contract ends. Kind regards, {yourName}",
    tips: [
      "“fristgerecht zum nächstmöglichen Zeitpunkt” means “with the proper notice, at the earliest possible date”. You don’t need to calculate the date yourself.",
      "Check your contract for how to cancel (letter, email or online form) and keep proof that you sent it.",
      "Always include your customer or contract number.",
      "In a letter, the place and date go on the right or above the subject: “München, den 15.04.2027”.",
      formalTips.closing,
    ],
  },
  {
    slug: "thank-you-interview",
    title: "Thank-you email after an interview",
    level: "B1",
    situation: "You had a job interview yesterday and want to thank the interviewer.",
    template: `Betreff: Vielen Dank für das Gespräch am {date}

{salutation},

vielen Dank für das freundliche Gespräch am {date} und die interessanten Einblicke in Ihr Team. Besonders interessant fand ich {highlight}.

Das Gespräch hat mich in meinem Wunsch bestärkt, als {position} bei {company} zu arbeiten. Meine Erfahrung mit {skill} würde ich gern in Ihr Team einbringen.

Wenn Sie noch weitere Unterlagen oder Informationen benötigen, melden Sie sich gern jederzeit.

Ich freue mich darauf, von Ihnen zu hören.

Mit freundlichen Grüßen
{yourName}`,
    fields: [
      { key: "date", label: "Date of the interview", example: "10. Mai" },
      { key: "salutation", label: "Greeting", example: "Sehr geehrte Frau Becker" },
      { key: "highlight", label: "Something you liked (accusative)", example: "die Vorstellung Ihrer Cloud-Migration" },
      { key: "position", label: "Job title", example: "Backend-Entwickler" },
      { key: "company", label: "Company", example: "der Nordlicht Software GmbH" },
      { key: "skill", label: "Your key skill", example: "Java und Microservices" },
      { key: "yourName", label: "Your name", example: "Arjun Rao" },
    ],
    en: "Subject: Thank you for the interview on {date}. {salutation}, thank you very much for the friendly conversation on {date} and the interesting insights into your team. I found {highlight} particularly interesting. The conversation strengthened my wish to work as {position} at {company}. I would like to bring my experience with {skill} to your team. If you need any further documents or information, please feel free to contact me at any time. I look forward to hearing from you. Kind regards, {yourName}",
    tips: [
      "Send it within one working day. Keep it short: a thank-you, one specific detail, your motivation.",
      "Mention something concrete from the conversation so it doesn’t look like a copy-paste email.",
      "Company names with GmbH are feminine: “bei der … GmbH”.",
      formalTips.comma,
      formalTips.closing,
    ],
  },
  {
    slug: "leave-request",
    title: "Asking for annual leave (Urlaubsantrag)",
    level: "A2",
    situation: "You want to take a holiday and ask your manager for approval by email.",
    template: `Betreff: Urlaubsantrag vom {fromDate} bis {toDate}

{salutation},

ich möchte gern vom {fromDate} bis zum {toDate} Urlaub nehmen. Das sind {days} Arbeitstage.

{reason}

Meine Aufgaben habe ich mit {colleague} abgesprochen. Vor meinem Urlaub erledige ich noch {beforeLeave}.

Über eine kurze Bestätigung würde ich mich freuen.

Viele Grüße
{yourName}`,
    fields: [
      { key: "fromDate", label: "First day of leave", example: "20. März" },
      { key: "toDate", label: "Last day of leave", example: "3. April" },
      { key: "salutation", label: "Greeting", example: "Hallo Herr Weber" },
      { key: "days", label: "Number of working days", example: "zehn" },
      { key: "reason", label: "Optional: a short reason", example: "Ich fliege zur Hochzeit meiner Schwester nach Kochi." },
      { key: "colleague", label: "Colleague covering for you", example: "Lakshmi" },
      { key: "beforeLeave", label: "What you will finish before", example: "den Monatsbericht" },
      { key: "yourName", label: "Your name", example: "Rahul Sharma" },
    ],
    en: "Subject: Leave request from {fromDate} to {toDate}. {salutation}, I would like to take leave from {fromDate} to {toDate}. That is {days} working days. {reason} I have agreed my tasks with {colleague}. Before my leave I will finish {beforeLeave}. I would be glad to receive a short confirmation. Best regards, {yourName}",
    tips: [
      "Ask early, especially for long trips home: many teams plan holidays months ahead.",
      "You don’t have to give a reason, but a short one is friendly.",
      "“Hallo Herr Weber,” is fine with your own manager in many companies. Keep the comma and continue in lowercase.",
      "“Viele Grüße” is a little less formal than “Mit freundlichen Grüßen”; both are written without a comma.",
      "Check your company’s leave system: often the email is followed by a request in HR software.",
    ],
  },
]

/* ====================================================================== */
/* Interview questions                                                     */
/* ====================================================================== */

export const interviewQuestions: InterviewQuestion[] = [
  {
    de: "Erzählen Sie etwas über sich.",
    en: "Tell us about yourself.",
    model: {
      de: "Gern. Ich heiße Priya Nair und komme aus Kochi. Ich habe Informatik studiert und arbeite seit vier Jahren als Datenanalystin in Bengaluru. In meinem aktuellen Job erstelle ich Berichte für das Management und automatisiere Prozesse mit Python. Jetzt möchte ich den nächsten Schritt machen und in einem internationalen Team in Deutschland arbeiten.",
      en: "Sure. My name is Priya Nair and I’m from Kochi. I studied computer science and have been working as a data analyst in Bengaluru for four years. In my current job I create reports for management and automate processes with Python. Now I’d like to take the next step and work in an international team in Germany.",
    },
    tip: "Keep it to about one minute: education, current job, one strength, why this move. Leave out family and age.",
    track: "general",
  },
  {
    de: "Warum möchten Sie in Deutschland arbeiten?",
    en: "Why do you want to work in Germany?",
    model: {
      de: "Mich interessiert die Arbeitsweise in Deutschland: strukturiert, zuverlässig und mit viel Wert auf Qualität. Außerdem möchte ich meine Erfahrung in einem internationalen Umfeld erweitern. Ich lerne seit zwei Jahren Deutsch, weil ich hier langfristig leben und arbeiten möchte.",
      en: "I’m interested in the way people work in Germany: structured, reliable and with a strong focus on quality. I also want to broaden my experience in an international environment. I’ve been learning German for two years because I want to live and work here in the long term.",
    },
    tip: "Show a long-term plan. Learning German is strong proof that you are serious. Don’t make money your main reason.",
    track: "general",
  },
  {
    de: "Was sind Ihre Stärken?",
    en: "What are your strengths?",
    model: {
      de: "Eine meiner Stärken ist, dass ich sehr strukturiert arbeite. In meinem letzten Projekt habe ich zum Beispiel einen klaren Testplan eingeführt, und danach hatten wir deutlich weniger Fehler im Release. Außerdem kann ich komplizierte Themen einfach erklären.",
      en: "One of my strengths is that I work in a very structured way. In my last project, for example, I introduced a clear test plan, and afterwards we had far fewer bugs in the release. I can also explain complicated topics simply.",
    },
    tip: "Name one or two strengths and prove each with a short real example. German interviewers trust examples more than adjectives.",
    track: "general",
  },
  {
    de: "Was sind Ihre Schwächen?",
    en: "What are your weaknesses?",
    model: {
      de: "Früher habe ich zu viele Aufgaben gleichzeitig angenommen, weil ich niemandem absagen wollte. Inzwischen plane ich meine Woche genauer und sage offen, wenn eine Frist nicht realistisch ist. Das hilft mir und dem Team.",
      en: "I used to take on too many tasks at once because I didn’t want to say no to anyone. Now I plan my week more carefully and say openly when a deadline isn’t realistic. That helps me and the team.",
    },
    tip: "Choose a real but harmless weakness and show what you are doing about it. Avoid fake answers like “I’m a perfectionist”.",
    track: "general",
  },
  {
    de: "Wie gehen Sie mit Stress um?",
    en: "How do you deal with stress?",
    model: {
      de: "Wenn es stressig wird, mache ich zuerst eine Liste und setze Prioritäten. Ich kläre mit meinem Vorgesetzten, was wirklich dringend ist. Nach der Arbeit gehe ich gern laufen; das hilft mir, abzuschalten.",
      en: "When things get stressful, I first make a list and set priorities. I clarify with my manager what is really urgent. After work I like to go running; that helps me switch off.",
    },
    tip: "Show a method (prioritise, communicate) and a healthy way to recover. That is exactly what employers want to hear.",
    track: "general",
  },
  {
    de: "Wann können Sie anfangen?",
    en: "When can you start?",
    model: {
      de: "Ich habe eine Kündigungsfrist von drei Monaten. Außerdem muss ich noch mein Visum beantragen. Deshalb wäre ein Start in etwa vier Monaten realistisch. Wenn es schneller geht, sage ich Ihnen sofort Bescheid.",
      en: "I have a notice period of three months. I also still have to apply for my visa. So a start in about four months would be realistic. If it can happen faster, I’ll let you know straight away.",
    },
    tip: "Be honest about your notice period and the visa process. Employers who hire from India know these steps take time.",
    track: "general",
  },
  {
    de: "Was sind Ihre Gehaltsvorstellungen?",
    en: "What are your salary expectations?",
    model: {
      de: "Ich habe mich über die üblichen Gehälter für diese Position in der Region informiert. Ich stelle mir ein Bruttojahresgehalt von etwa … Euro vor. Für mich sind aber auch die Weiterbildungsmöglichkeiten und das Team sehr wichtig.",
      en: "I have looked into the usual salaries for this position in the region. I am thinking of a gross annual salary of about … euros. But training opportunities and the team are also very important to me.",
    },
    tip: "In Germany you name a gross annual figure (brutto pro Jahr). Research it first with salary surveys and the collective agreement (Tarifvertrag) for your field, then fill in your own number.",
    track: "general",
  },
  {
    de: "Wie gut sind Ihre Deutschkenntnisse?",
    en: "How good is your German?",
    model: {
      de: "Ich habe das B1-Zertifikat und besuche zurzeit einen B2-Kurs. Im Alltag komme ich gut zurecht, und bei Fachbegriffen frage ich nach, wenn ich etwas nicht verstehe. Ich lerne jeden Tag, weil ich mich im Team gut verständigen möchte.",
      en: "I have the B1 certificate and am currently taking a B2 course. I get by well in everyday life, and with technical terms I ask if I don’t understand something. I study every day because I want to communicate well in the team.",
    },
    tip: "Give your level honestly, name a certificate if you have one, and show your plan. Asking when you don’t understand is seen as professional.",
    track: "general",
  },
  {
    de: "Haben Sie noch Fragen an uns?",
    en: "Do you have any questions for us?",
    model: {
      de: "Ja, gern. Wie sieht die Einarbeitung in den ersten Wochen aus? Und gibt es Unterstützung beim Umzug oder beim Deutschlernen?",
      en: "Yes, please. What does the onboarding look like in the first weeks? And is there support with relocating or learning German?",
    },
    tip: "Always prepare two or three questions. Questions about onboarding, the team and support for relocation are welcome and practical.",
    track: "general",
  },
  {
    de: "Mit welchen Technologien arbeiten Sie am liebsten?",
    en: "Which technologies do you most like working with?",
    model: {
      de: "Am liebsten arbeite ich mit Java und Spring Boot, weil ich damit stabile Backends bauen kann. In den letzten zwei Jahren habe ich außerdem viel mit Docker und Kubernetes gearbeitet. Ich lerne aber gern Neues und habe mir gerade Go angeschaut.",
      en: "I most like working with Java and Spring Boot, because they let me build stable backends. In the last two years I have also worked a lot with Docker and Kubernetes. But I enjoy learning new things and have just been looking at Go.",
    },
    tip: "Match your answer to the job advert’s tech stack, and show you are open to learning.",
    track: "it",
  },
  {
    de: "Erzählen Sie von einem Fehler, den Sie bei der Arbeit gemacht haben.",
    en: "Tell us about a mistake you made at work.",
    model: {
      de: "Einmal habe ich eine Änderung an der Datenbank ohne ausreichende Tests bereitgestellt, und ein Bericht hat falsche Zahlen gezeigt. Ich habe den Fehler sofort gemeldet, die Änderung zurückgesetzt und danach automatische Tests für solche Fälle eingeführt. Seitdem ist das nicht mehr passiert.",
      en: "Once I deployed a database change without enough testing, and a report showed wrong figures. I reported the mistake immediately, rolled back the change and then introduced automated tests for such cases. It hasn’t happened since.",
    },
    tip: "German companies value open error culture: admit the mistake, explain how you fixed it, and what you changed afterwards.",
    track: "it",
  },
  {
    de: "Warum haben Sie sich für die Pflege entschieden?",
    en: "Why did you choose nursing?",
    model: {
      de: "Ich möchte Menschen in schwierigen Situationen helfen. Schon während meiner Ausbildung in Kochi habe ich gemerkt, wie wichtig gute Pflege für die Genesung ist. Besonders gefällt mir die Arbeit im Team mit Ärzten und Therapeuten.",
      en: "I want to help people in difficult situations. During my training in Kochi I already noticed how important good nursing care is for recovery. I especially like working in a team with doctors and therapists.",
    },
    tip: "Combine personal motivation with a concrete experience. Mention teamwork: German wards rely on it.",
    track: "nursing",
  },
  {
    de: "Wie gehen Sie mit schwierigen Patienten oder Angehörigen um?",
    en: "How do you deal with difficult patients or relatives?",
    model: {
      de: "Ich bleibe ruhig und höre zuerst zu. Oft haben Patienten oder Angehörige Angst, und dann hilft es, Verständnis zu zeigen und klar zu erklären, was als Nächstes passiert. Wenn es um medizinische Fragen geht, verweise ich an den Arzt. Wenn eine Situation eskaliert, hole ich Unterstützung aus dem Team.",
      en: "I stay calm and listen first. Patients or relatives are often afraid, and then it helps to show understanding and explain clearly what happens next. For medical questions I refer them to the doctor. If a situation escalates, I get support from the team.",
    },
    tip: "Show empathy, clear communication and that you know your limits (medical questions go to the doctor).",
    track: "nursing",
  },
  {
    de: "Wie weit ist die Anerkennung Ihrer Ausbildung?",
    en: "How far along is the recognition of your qualification?",
    model: {
      de: "Ich habe alle Unterlagen bei der zuständigen Stelle eingereicht und warte jetzt auf den Bescheid. Parallel bereite ich mich auf die Kenntnisprüfung vor, falls sie nötig ist. Meine Deutschkenntnisse habe ich mit einem B2-Zertifikat nachgewiesen.",
      en: "I have submitted all documents to the responsible authority and am now waiting for the decision. At the same time I am preparing for the knowledge test in case it is needed. I have proven my German with a B2 certificate.",
    },
    tip: "Know exactly where your recognition process stands and which steps are next. Employers often help with this, so be precise.",
    track: "nursing",
  },
  {
    de: "Wie stellen Sie die Qualität Ihrer Arbeit sicher?",
    en: "How do you make sure your work is of high quality?",
    model: {
      de: "Ich arbeite immer nach der Zeichnung und den Normen und prüfe meine Ergebnisse mit geeigneten Messgeräten. Bei Abweichungen informiere ich sofort die Qualitätssicherung. In meinem letzten Job in Pune haben wir mit einer Fehleranalyse den Ausschuss deutlich reduziert.",
      en: "I always work to the drawing and the standards and check my results with suitable measuring instruments. If there are deviations, I inform quality assurance immediately. In my last job in Pune we significantly reduced scrap through a failure analysis.",
    },
    tip: "Mention standards, measurement and documentation, plus one concrete improvement you were part of.",
    track: "engineering",
  },
  {
    de: "Beschreiben Sie ein technisches Projekt, auf das Sie stolz sind.",
    en: "Describe a technical project you are proud of.",
    model: {
      de: "In Chennai habe ich die Konstruktion einer neuen Halterung für eine Verpackungsmaschine geleitet. Das Bauteil war zwanzig Prozent leichter und trotzdem stabiler. Ich habe die Zeichnungen erstellt, mit der Fertigung abgestimmt und die Inbetriebnahme begleitet.",
      en: "In Chennai I led the design of a new bracket for a packaging machine. The component was twenty per cent lighter and still more stable. I created the drawings, coordinated with manufacturing and supported the commissioning.",
    },
    tip: "Use the structure task, your role, result. Numbers (lighter, faster, cheaper) make the result convincing.",
    track: "engineering",
  },
]
