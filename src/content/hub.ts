import type { Guide, ChecklistItem } from './types'

/**
 * Germany hub: practical guides for Indians moving to Germany or Switzerland for work.
 * Every concrete fact (deadline, amount, legal minimum, authority) was checked on the official page
 * listed in that guide's `sources` on the date in `checked`. Where a number could not be confirmed,
 * the guide points to the official page instead of giving one.
 * Text uses typographic apostrophes (’) so strings can stay single-quoted.
 */

const CHECKED = '2026-12-25'
const NOTE =
  'This is general information, checked on 25 December 2026. Rules change; always confirm with the official source or a qualified adviser.'

export const guides: Guide[] = [
  /* ============================ Before you go ============================ */
  {
    slug: 'work-visa-routes',
    title: 'Work visa routes into Germany',
    category: 'Before you go',
    country: 'DE',
    summary:
      'The main ways to come to Germany for work: skilled worker visa, EU Blue Card, IT specialists without a degree, the experience-based route and the Opportunity Card (Chancenkarte) — plus what happens with your family.',
    sections: [
      {
        heading: 'Start with one question: do you already have a job offer?',
        body: [
          'Most work routes need a **concrete job offer** from a German employer. If you have one, look at the skilled worker visa and the EU Blue Card. If you do not have one yet, the **Opportunity Card** lets you come to Germany to look for work.',
          'Your degree or vocational training matters a lot. For many routes it must be recognised in Germany, or at least comparable to a German qualification. Read the Recognition guide before you apply.',
        ],
      },
      {
        heading: 'Skilled worker visa and EU Blue Card',
        body: [
          '**Skilled worker (Fachkraft):** for people with a university degree or at least two years of vocational training that is recognised in Germany. If you meet all requirements, you are entitled to the residence permit, and you are no longer limited to jobs that match your qualification — except in regulated professions such as nursing or medicine.',
          '**EU Blue Card:** for university graduates with a job offer of at least six months that matches their qualification and pays at least a minimum gross salary. There is a lower salary threshold for shortage occupations (the list includes IT roles, nurses and teachers) and for recent graduates. The salary thresholds are **adjusted every year** — check the current figures on Make it in Germany before you negotiate.',
          'For a degree in a non-regulated job, the anabin database (or a ZAB Statement of Comparability) shows whether it is comparable to a German degree.',
        ],
      },
      {
        heading: 'IT specialists without a degree, and the experience-based route',
        body: [
          '**IT specialists** can get a Blue Card without a formal qualification if they prove relevant professional IT experience — the Federal Employment Agency’s 2026 page names at least three years within the last seven — together with a job at the required salary. Language skills are not required for this visa.',
          '**Experience-based route:** for non-regulated jobs, people with a vocational qualification of at least two years (or a degree) recognised in the country where they earned it, plus at least two years of work experience in the job, can come without formal German recognition — if the salary meets the threshold or the job is under a collective agreement.',
        ],
      },
      {
        heading: 'Opportunity Card (Chancenkarte) — to look for a job',
        body: [
          'If your qualification is fully recognised in Germany, you qualify directly. Otherwise you need a degree or a vocational qualification of at least two years recognised in your home country, **German at A1 or English at B2**, and at least **6 points** (for things like partial recognition, work experience, German level, age and earlier stays in Germany).',
          'It is valid for up to one year. You may work part-time up to 20 hours a week and do trial work. You must prove you can pay your living costs, for example with a blocked account (see the Blocked account guide).',
        ],
      },
      {
        heading: 'Family, and what to do after you land',
        body: [
          'Spouses and minor children of skilled workers can usually join you; for skilled workers, Make it in Germany says no proof of German is required from the family member, though learning German is strongly advised.',
          'Your entry visa is usually limited in time. After you arrive and register your address, book an appointment early at the local foreigners’ authority (Ausländerbehörde) to get your residence permit before the visa ends. Appointments can take weeks in big cities.',
          NOTE,
        ],
        words: [
          { de: 'das Visum', en: 'visa', hi: 'वीज़ा' },
          { de: 'die Aufenthaltserlaubnis', en: 'residence permit', hi: 'निवास परमिट' },
          { de: 'die Fachkraft', en: 'skilled worker' },
          { de: 'das Arbeitsangebot', en: 'job offer' },
          { de: 'die Ausländerbehörde', en: 'foreigners’ authority (immigration office)' },
        ],
      },
    ],
    sources: [
      { label: 'Make it in Germany — the Skilled Immigration Act at a glance', url: 'https://www.make-it-in-germany.com/en/visa-recognition/the-skilled-immigration-act' },
      { label: 'Bundesagentur für Arbeit (ZAV) — EU Blue Card', url: 'https://www.arbeitsagentur.de/vor-ort/zav/working-and-living-in-germany/iss-en/issue-03-2026/blue-card' },
      { label: 'Make it in Germany — Opportunity Card for jobseekers', url: 'https://www.make-it-in-germany.com/en/visa-recognition/opportunity-card/job-search' },
      { label: 'Make it in Germany — spouses joining non-EU citizens', url: 'https://www.make-it-in-germany.com/en/visa-recognition/family-reunification/spouses-joining-non-eu-citizens' },
    ],
    checked: CHECKED,
  },
  {
    slug: 'recognition',
    title: 'Getting your degree or profession recognised (Anerkennung)',
    category: 'Before you go',
    country: 'DE',
    summary:
      'How Germany checks foreign qualifications: anabin for degrees, the ZAB Statement of Comparability, and full recognition (Anerkennung) for regulated professions like nursing and medicine.',
    sections: [
      {
        heading: 'Regulated or not regulated?',
        body: [
          'In Germany some professions are **regulated**: you may only work in them with official recognition or a licence. Nursing and medicine are well-known examples. For these, an anabin entry or a ZAB certificate is **not enough** — you need the formal recognition procedure.',
          'Most other jobs, including most IT and engineering roles in companies, are **not regulated**. There, your degree only needs to be shown as comparable to a German degree for the visa.',
        ],
      },
      {
        heading: 'Check your degree on anabin',
        steps: [
          'Search your university in the anabin database (run by the ZAB).',
          'Your university must be rated **H+** (or H+/- with your specific degree listed).',
          'Check that your degree is listed and matches a German degree type.',
          'If your university or degree is missing, apply for a ZAB Statement of Comparability.',
        ],
        body: [
          'anabin is a database of how foreign universities and degrees are evaluated in Germany. Many Indian universities are listed, but check your exact degree, not just the university name.',
        ],
      },
      {
        heading: 'ZAB Statement of Comparability (Zeugnisbewertung)',
        body: [
          'The Central Office for Foreign Education (ZAB) issues an official certificate that says which German degree your foreign degree is comparable to (for example a bachelor’s or master’s). It is for higher education qualifications, at least at bachelor’s level.',
          'You apply online. If your documents are complete, the official site says it takes **up to three months**, so start early. There is a fee — check the current amount on the ZAB or Recognition in Germany page.',
        ],
      },
      {
        heading: 'Regulated professions: nursing (Pflege) and medicine',
        body: [
          '**Nurses** apply for recognition with the responsible authority of the federal state where they want to work. If your training differs from the German one, you can close the gap with a knowledge test or an adaptation period. For recognition, Make it in Germany states you need German at least at **B2**.',
          '**Doctors** need the Approbation (licence to practise). Make it in Germany says the minimum in all federal states is general German at **B2**, plus usually a special medical language test based on **C1**.',
          'Use the official “Recognition Finder” on anerkennung-in-deutschland.de to see which authority is responsible for your profession and city.',
          NOTE,
        ],
        words: [
          { de: 'die Anerkennung', en: 'recognition (of a qualification)', hi: 'मान्यता' },
          { de: 'der Abschluss', en: 'degree, qualification' },
          { de: 'reglementierter Beruf', en: 'regulated profession' },
          { de: 'die Kenntnisprüfung', en: 'knowledge test' },
          { de: 'der Anpassungslehrgang', en: 'adaptation course' },
          { de: 'die Approbation', en: 'licence to practise medicine' },
        ],
      },
    ],
    sources: [
      { label: 'Recognition in Germany — assessment of foreign higher education qualifications', url: 'https://www.anerkennung-in-deutschland.de/html/en/pro/assessment-higher-education-qualifications.php' },
      { label: 'Make it in Germany — nursing professionals', url: 'https://www.make-it-in-germany.com/en/working-in-germany/professions-in-demand/nursing' },
      { label: 'Make it in Germany — working as a doctor', url: 'https://www.make-it-in-germany.com/en/working-in-germany/job-search-application/professions-in-demand/physicians' },
      { label: 'Bundesagentur für Arbeit (ZAV) — EU Blue Card and anabin', url: 'https://www.arbeitsagentur.de/vor-ort/zav/working-and-living-in-germany/iss-en/issue-03-2026/blue-card' },
    ],
    checked: CHECKED,
  },
  {
    slug: 'german-requirements',
    title: 'How much German do you need?',
    category: 'Before you go',
    country: 'DE',
    summary:
      'Which German level is legally required for which visa or profession — and why employers often expect more than the law does.',
    sections: [
      {
        heading: 'The legal minimum is often zero — but that is not the whole story',
        body: [
          'For the skilled worker visa, the EU Blue Card and the route for experienced professionals (including IT specialists), Make it in Germany lists **no legal German requirement**.',
          'But many employers expect German even when the law does not. Daily life — the landlord, the doctor, the Bürgeramt — is much easier with at least A2, and colleagues will warm up to you faster. German also helps with permanent residence: the EU Blue Card path to a settlement permit is shorter with B1.',
        ],
      },
      {
        heading: 'Common levels by situation (CEFR)',
        steps: [
          'Opportunity Card (points route): German A1 **or** English B2 — more German earns more points.',
          'Recognition of foreign qualifications / recognition partnership: often A2.',
          'Vocational training (Ausbildung): often B1.',
          'Nursing: B1 or B2 depending on the federal state; for recognition, Make it in Germany states B2.',
          'Doctors: general B2 plus a medical language test based on C1, usually.',
          'University study: often B2 or higher, depending on the programme.',
        ],
        body: [
          'These are the levels Make it in Germany gives as typical. Always check the exact requirement with your employer, the recognition authority or the German mission handling your visa.',
        ],
      },
      {
        heading: 'Which certificate counts?',
        body: [
          'For visas, only certificates from approved providers count — for example Goethe-Institut, telc, ÖSD, ECL, DSD and TestDaF (TestDaF only from B2). A certificate from an unknown course provider is usually not accepted.',
          'Book your exam early: popular centres in India fill up weeks ahead. Kommpass’s exam section helps you practise in the style of these exams.',
          NOTE,
        ],
        words: [
          { de: 'die Sprachkenntnisse', en: 'language skills' },
          { de: 'das Sprachzertifikat', en: 'language certificate', hi: 'भाषा प्रमाणपत्र' },
          { de: 'die Prüfung', en: 'exam', hi: 'परीक्षा' },
          { de: 'Niveau B1', en: 'level B1' },
        ],
      },
    ],
    sources: [
      { label: 'Make it in Germany — do I need to know German?', url: 'https://www.make-it-in-germany.com/en/arriving-living/learn-german-integration/knowledge' },
      { label: 'Make it in Germany — nursing professionals', url: 'https://www.make-it-in-germany.com/en/working-in-germany/professions-in-demand/nursing' },
      { label: 'Make it in Germany — working as a doctor', url: 'https://www.make-it-in-germany.com/en/working-in-germany/job-search-application/professions-in-demand/physicians' },
      { label: 'Bundesagentur für Arbeit (ZAV) — EU Blue Card', url: 'https://www.arbeitsagentur.de/vor-ort/zav/working-and-living-in-germany/iss-en/issue-03-2026/blue-card' },
    ],
    checked: CHECKED,
  },
  {
    slug: 'blocked-account',
    title: 'The blocked account (Sperrkonto)',
    category: 'Before you go',
    country: 'DE',
    summary:
      'What a Sperrkonto is, who needs one (students, Opportunity Card applicants) and how to avoid mistakes. Amounts change — always take the figure from the official page.',
    sections: [
      {
        heading: 'What it is',
        body: [
          'A blocked account is a German bank account into which you pay a fixed sum before your visa. You can then only withdraw a set amount each month. It proves to the visa office that you can pay for your living costs while you study or look for work.',
          'People with a work contract usually do not need one, because the salary proves their income. It is mainly used by **students** and by people applying for the **Opportunity Card** (who can alternatively bring a formal declaration of commitment from someone in Germany).',
        ],
      },
      {
        heading: 'How much?',
        body: [
          'The amount is set by the authorities and **changes, often every year**, and it differs by purpose. When we checked (25 Dec 2026), Make it in Germany gave **€1,091 net per month** as the 2026 amount for the Opportunity Card. For students, the Federal Foreign Office page sets the yearly sum and the monthly withdrawal limit.',
          'Before you transfer money, read the current amount on the Federal Foreign Office page and on the page of the German mission handling your visa. A wrong amount can delay your visa.',
        ],
      },
      {
        heading: 'Avoid these mistakes',
        steps: [
          'Use a provider that the German mission accepts — check the mission’s current list, not an agent’s advice.',
          'Transfer the full required amount and keep the confirmation for your visa file.',
          'Never send blocked-account money to a private person or an “agent” account.',
          'Keep the provider’s documents: you will need them again in Germany.',
        ],
        body: [NOTE],
        words: [
          { de: 'das Sperrkonto', en: 'blocked account' },
          { de: 'der Finanzierungsnachweis', en: 'proof of finances', hi: 'आर्थिक प्रमाण' },
          { de: 'die Verpflichtungserklärung', en: 'formal declaration of commitment (sponsor letter)' },
        ],
      },
    ],
    sources: [
      { label: 'Federal Foreign Office — blocked account', url: 'https://www.auswaertiges-amt.de/en/sperrkonto/388600' },
      { label: 'Make it in Germany — Opportunity Card (proof of finances)', url: 'https://www.make-it-in-germany.com/en/visa-recognition/opportunity-card/job-search' },
    ],
    checked: CHECKED,
  },
  {
    slug: 'aps-india',
    title: 'APS certificate for students from India',
    category: 'Before you go',
    country: 'DE',
    summary:
      'Planning to study in Germany first? The APS certificate verifies your Indian academic documents and is generally required for the German student visa.',
    sections: [
      {
        heading: 'What APS is',
        body: [
          'APS India (Akademische Prüfstelle) checks that your Indian academic documents and qualifications are genuine and meet the requirements. The **APS certificate** confirms the result of that check.',
          'The official APS India site says the certificate is generally required for the **German student visa** procedure if your relevant academic documents come from Indian institutions. Some applicants are exempt, for example certain scholarship holders. It is about study, not a work visa.',
        ],
      },
      {
        heading: 'How it works',
        steps: [
          'Go to the official site aps-india.de and use its requirements quiz and checklist for your case.',
          'Pay the processing fee (it is not refunded, whatever the result).',
          'Send legible A4 colour photocopies by post or courier to APS India in New Delhi — personal drop-off is not offered.',
          'Documents in a regional language need notarised English translations.',
          'Track your application in the online portal; you get an email when it is done.',
        ],
        body: [
          'Start early: there is no fixed processing time, and you need the certificate before your university application or visa.',
        ],
      },
      {
        heading: 'Avoid common pitfalls',
        steps: [
          'Use only the official APS India website and portal — not an agent’s copy of the form.',
          'Check that names and dates match across all your documents before you send them.',
          'A new evaluation needs a new payment, so get the checklist right the first time.',
          'Moving for a job, not for study? APS is about the student visa; your work visa route is in the Work visa routes guide.',
        ],
        body: [NOTE],
      },
    ],
    sources: [{ label: 'APS India — official site (APS certificate)', url: 'https://aps-india.de/?p=25527' }],
    checked: CHECKED,
  },
  {
    slug: 'job-search',
    title: 'Finding a job safely',
    category: 'Before you go',
    country: 'both',
    summary:
      'Where to search (official portals, company sites, professional networks), how recruiters work, and how to spot the fake job offers that target Indians every year.',
    sections: [
      {
        heading: 'Where to look',
        steps: [
          'Make it in Germany — the federal government’s portal for skilled workers, with a job listing and free advice.',
          'Federal Employment Agency job search (arbeitsagentur.de/jobsuche) — Germany’s largest public job board.',
          'EURES — the European Job Mobility Portal, with vacancies across Europe.',
          'For Switzerland: the Swiss public employment service and company career pages.',
          'Company career pages and professional networks such as LinkedIn and XING.',
        ],
        body: [
          'Apply directly where you can. A German CV (Lebenslauf) is usually short and factual, and a cover letter (Anschreiben) is still common. Kommpass’s Work studio has templates.',
        ],
      },
      {
        heading: 'Recruiters and placement agencies',
        body: [
          'Good agencies exist, especially in nursing. In Germany, an agency may charge a job seeker **only after** a placement leads to a work contract, and Make it in Germany says **payments in advance are not permitted**. For simple placement the fee is capped. Under fair-recruitment rules the employer should pay.',
          'For nursing there is a voluntary quality seal, “Faire Anwerbung Pflege Deutschland”, with a public list of certified agencies.',
        ],
      },
      {
        heading: 'Red flags: walk away if you see these',
        steps: [
          'Anyone asking for money up front for a “job offer”, visa or appointment.',
          'A promise that you will “definitely” get a visa — no agency can promise that.',
          'Requests to hand over your original passport or certificates (send copies).',
          'A contract only in German that nobody explains, or pressure to sign fast.',
          'Huge penalty or repayment clauses if you leave early.',
          'Claims of being “from Make it in Germany” — that portal does not place people in jobs.',
          'Offers only over WhatsApp or Telegram, with no company website or real interview.',
        ],
        body: [
          'In Switzerland too, the employer applies for your work permit — you never pay a private person for a permit. The Indian embassy in Bern also warns about agents offering fake overseas jobs.',
          NOTE,
        ],
        words: [
          { de: 'die Stellenanzeige', en: 'job advert' },
          { de: 'die Bewerbung', en: 'application', hi: 'आवेदन' },
          { de: 'der Lebenslauf', en: 'CV / résumé' },
          { de: 'das Vorstellungsgespräch', en: 'job interview', hi: 'साक्षात्कार' },
          { de: 'die Arbeitsvermittlung', en: 'job placement (agency)' },
        ],
      },
    ],
    sources: [
      { label: 'Make it in Germany — placement agencies', url: 'https://www.make-it-in-germany.com/en/working-in-germany/job/placement-agencies' },
      { label: 'EURES — European Job Mobility Portal', url: 'https://eures.europa.eu/index_en' },
      { label: 'ch.ch — working in Switzerland as a foreign national', url: 'https://www.ch.ch/en/foreign-nationals-in-switzerland/working-in-switzerland/' },
      { label: 'Embassy of India, Bern — news and advisories', url: 'https://www.indembassybern.gov.in/news' },
    ],
    checked: CHECKED,
  },
  {
    slug: 'before-you-fly',
    title: 'Before you fly: documents, insurance and money',
    category: 'Before you go',
    country: 'both',
    summary:
      'What to pack in your document folder, why Indian apostilles are not used for Germany, travel health insurance for the first weeks, and how much cash to plan for.',
    sections: [
      {
        heading: 'Your document folder',
        steps: [
          'Passport (valid well beyond your planned stay) and your visa.',
          'Job contract or admission letter, and the visa approval papers.',
          'Degree certificates, mark sheets and any recognition or ZAB documents — originals plus copies.',
          'Birth certificate, and marriage certificate if your family joins you.',
          'Language certificates.',
          'Passport photos (biometric) for later applications.',
          'Digital scans of everything in a secure cloud folder.',
        ],
        body: [
          'Carry originals in your hand luggage, never in checked baggage.',
        ],
      },
      {
        heading: 'Apostille and translations: Germany is different',
        body: [
          'India joined the Hague Apostille Convention, but **Germany objected, so the apostille does not apply between Germany and India**, and Germany does not legalise Indian public documents. Instead, a German authority that receives your Indian document may ask the German mission in India to verify it, case by case. Check the German missions in India website before you pay anyone for an “apostille for Germany”.',
          'Authorities may ask for German translations of civil documents. Use a sworn translator when they ask for one. For Switzerland, ask the Swiss authority or your employer which certification they need.',
        ],
      },
      {
        heading: 'Health insurance for the gap',
        body: [
          'Make it in Germany advises taking travel health insurance from your home country for the time between arrival and the start of your job, because cover must be continuous. Once you start work, you are normally insured through your employer’s scheme (see Health insurance).',
          'The German mission handling your visa tells you what cover it requires — follow their list.',
        ],
      },
      {
        heading: 'Money for the first weeks',
        body: [
          'Your first salary may only arrive at the end of your first month. Plan for temporary accommodation, a rental deposit (in Germany up to three months’ basic rent), transport, food and setting up a flat.',
          'Bring an internationally usable debit or credit card and some euros or francs in cash. Tell your Indian bank you are travelling so it does not block the card. Do not carry large sums in cash.',
          NOTE,
        ],
        words: [
          { de: 'die Urkunde', en: 'official certificate (birth, marriage)' },
          { de: 'die beglaubigte Übersetzung', en: 'certified translation', hi: 'प्रमाणित अनुवाद' },
          { de: 'die Reisekrankenversicherung', en: 'travel health insurance' },
          { de: 'der Reisepass', en: 'passport', hi: 'पासपोर्ट' },
        ],
      },
    ],
    sources: [
      { label: 'German missions in India — verification of Indian documents', url: 'https://india.diplo.de/in-en/service/2775256-2775256' },
      { label: 'Make it in Germany — health insurance', url: 'https://www.make-it-in-germany.com/en/arriving-living/getting-started/health-insurance' },
      { label: 'Gesetze im Internet — § 551 BGB (rental deposit)', url: 'https://www.gesetze-im-internet.de/bgb/__551.html' },
    ],
    checked: CHECKED,
  },

  /* ============================ First weeks ============================ */
  {
    slug: 'anmeldung',
    title: 'Register your address (Anmeldung)',
    category: 'First weeks',
    country: 'DE',
    summary:
      'Within two weeks of moving into a flat you must register at the local registration office (Bürgeramt). Almost everything else — tax ID, bank, residence permit — depends on it.',
    sections: [
      {
        heading: 'The rule',
        body: [
          'German federal law (§ 17 Bundesmeldegesetz) says that anyone who moves into a flat must register with the registration office **within two weeks** of moving in.',
          'You register where you actually live. A hotel or a short stay may be handled differently — ask the office. Registration is usually free (Berlin lists no fee), but appointments can be scarce, so book as soon as you know your address.',
        ],
      },
      {
        heading: 'What to bring',
        steps: [
          'Your passport (with visa or residence card).',
          'The **Wohnungsgeberbestätigung** — a confirmation from your landlord that you moved in. A rental contract does not replace it.',
          'The registration form (Anmeldung), filled in — many cities have it online.',
          'For family members: marriage and birth certificates may be needed.',
        ],
        body: [
          'At the end you get a **Meldebescheinigung** (registration certificate). Keep it safe — banks, employers and the foreigners’ authority will ask for it.',
        ],
      },
      {
        heading: 'Religion on the form',
        body: [
          'The registration office records your religious affiliation. If you register as a member of a church that levies church tax, your employer will deduct **church tax (Kirchensteuer)** from your salary. Fill in this field honestly and carefully — see the Payslip guide.',
          NOTE,
        ],
        words: [
          { de: 'die Anmeldung', en: 'registration of address', hi: 'पता पंजीकरण' },
          { de: 'das Bürgeramt', en: 'citizens’ office (registration office)' },
          { de: 'die Wohnungsgeberbestätigung', en: 'landlord’s confirmation of move-in' },
          { de: 'die Meldebescheinigung', en: 'registration certificate' },
          { de: 'der Einzug', en: 'moving in' },
          { de: 'die Religionszugehörigkeit', en: 'religious affiliation', hi: 'धर्म' },
        ],
      },
    ],
    sources: [
      { label: 'Gesetze im Internet — § 17 Bundesmeldegesetz', url: 'https://www.gesetze-im-internet.de/bmg/__17.html' },
      { label: 'Service Berlin — registering a flat (example city)', url: 'https://service.berlin.de/dienstleistung/120686/standort/122274/en/' },
      { label: 'Verwaltungsportal des Bundes — church tax deduction', url: 'https://verwaltung.bund.de/leistungsverzeichnis/DE/leistung/99102036011002/herausgeber/RP-237873234/region/070000000000' },
    ],
    checked: CHECKED,
  },
  {
    slug: 'tax-and-social',
    title: 'Tax ID, social insurance number and tax classes',
    category: 'First weeks',
    country: 'DE',
    summary:
      'Your tax ID (Steuer-ID) arrives by post after you register your address; your employer arranges your social insurance number; your tax class decides how much tax is withheld.',
    sections: [
      {
        heading: 'Steuer-ID: it comes by post',
        body: [
          'After your first Anmeldung, the registration office passes your data to the Federal Central Tax Office (BZSt). The BZSt then sends your **tax identification number** by letter to your registered address. Make sure your name is on your letterbox.',
          'Give the number to your employer. If it has not arrived **within three months** of your first registration, you can send your details to the BZSt and ask for it.',
        ],
      },
      {
        heading: 'Social insurance number',
        body: [
          'Your pension insurance number (Versicherungsnummer) is your social insurance number. The document is now called **Versicherungsnummernachweis** (it used to be the Sozialversicherungsausweis). Your new employer usually arranges it; if not, you can request it free of charge from the Deutsche Rentenversicherung or your health insurer.',
          'Check that your name and date of birth are correct when it arrives.',
        ],
      },
      {
        heading: 'Tax classes (Steuerklassen) in one minute',
        steps: [
          'Class I — single.',
          'Class II — single parent living alone with a child.',
          'Class III / V — married couples where one earns much more (III for the higher earner, V for the other).',
          'Class IV / IV — married couples with similar incomes (the default after marriage).',
          'Class VI — your second and any further job.',
        ],
        body: [
          'The class only changes how much tax is withheld each month; the final tax is settled with the tax return. If your spouse moves later, your class may change — ask your tax office.',
          NOTE,
        ],
        words: [
          { de: 'die Steuer-ID / Steueridentifikationsnummer', en: 'tax ID number', hi: 'कर पहचान संख्या' },
          { de: 'das Finanzamt', en: 'tax office' },
          { de: 'die Steuerklasse', en: 'tax class' },
          { de: 'die Versicherungsnummer', en: 'social insurance number' },
          { de: 'die Steuererklärung', en: 'tax return' },
        ],
      },
    ],
    sources: [
      { label: 'Service Berlin — tax ID assignment', url: 'https://service.berlin.de/dienstleistung/329123/' },
      { label: 'Deutsche Rentenversicherung — Versicherungsnummernachweis', url: 'https://www.deutsche-rentenversicherung.de/DRV/DE/Ueber-uns-und-Presse/Presse/Meldungen/2025/250709-versicherungsnummernachweis.html' },
      { label: 'Finanzamt NRW — tax classes', url: 'https://www.finanzamt.nrw.de/en/node/292' },
    ],
    checked: CHECKED,
  },
  {
    slug: 'health-insurance',
    title: 'Health insurance in Germany',
    category: 'First weeks',
    country: 'DE',
    summary:
      'Health insurance is compulsory. Most employees are in the public (statutory) system and choose their own insurer; private insurance is only an option above an income threshold.',
    sections: [
      {
        heading: 'Public or private?',
        body: [
          'Everyone living in Germany must have health insurance. There are two systems: **statutory (gesetzliche Krankenversicherung, GKV)** and **private (PKV)**.',
          'Employees earning below a yearly income limit (Jahresarbeitsentgeltgrenze, set each year) are compulsorily insured in the statutory system. You choose which statutory insurer (Krankenkasse) to join. Contributions depend on your income and are deducted from your salary; your employer pays part of them.',
          'Above that limit you may choose private insurance. Premiums then depend on age and health rather than income, and Make it in Germany warns that switching back to the statutory system is generally difficult.',
        ],
      },
      {
        heading: 'Family members',
        body: [
          'In the statutory system, a spouse and children who live in Germany and have little or no income can usually be insured **free of charge** through family insurance. Private insurance does not do this — each person pays.',
        ],
      },
      {
        heading: 'What to do in your first weeks',
        steps: [
          'Keep your travel insurance until your job and statutory cover start.',
          'Choose a Krankenkasse and apply (online is common). Compare extras, not just the price.',
          'Tell your employer which insurer you chose — they register you.',
          'You receive an electronic health card (Gesundheitskarte) by post. Take it to every doctor’s visit.',
        ],
        body: [NOTE],
        words: [
          { de: 'die Krankenkasse', en: 'statutory health insurer', hi: 'स्वास्थ्य बीमा कंपनी' },
          { de: 'die Krankenversicherung', en: 'health insurance' },
          { de: 'die Gesundheitskarte', en: 'health insurance card' },
          { de: 'die Familienversicherung', en: 'free family cover' },
          { de: 'der Hausarzt / die Hausärztin', en: 'family doctor (GP)' },
        ],
      },
    ],
    sources: [
      { label: 'Make it in Germany — health insurance', url: 'https://www.make-it-in-germany.com/en/arriving-living/getting-started/health-insurance' },
      { label: 'Federal Ministry of Health — people insured in statutory health insurance', url: 'https://www.bundesgesundheitsministerium.de/gesetzlich-versicherte' },
      { label: 'Make it in Germany — work, salary and social security', url: 'https://www.make-it-in-germany.com/en/working-in-germany/job-search-application/work-salary-social-security' },
    ],
    checked: CHECKED,
  },
  {
    slug: 'bank-account',
    title: 'Opening a bank account and understanding Schufa',
    category: 'First weeks',
    country: 'both',
    summary:
      'You need a local account (with an IBAN) for salary, rent and contracts. Germany gives everyone legally resident a right to a basic account, and your Schufa record follows you from day one.',
    sections: [
      {
        heading: 'Why you need a local account',
        body: [
          'Salary, rent, phone contracts and insurance are paid by bank transfer or direct debit (Lastschrift) from a local account with an **IBAN**. Cash is still common in shops, but almost nothing official runs on cash.',
          'Branch banks, savings banks and online-only banks all offer current accounts (Girokonto). Compare monthly fees, card fees and whether the app and support work in English. Online banks often verify you by video call and may ask for your registration certificate.',
        ],
      },
      {
        heading: 'Your right to a basic account (Germany)',
        body: [
          'German law gives consumers a right to a **Basiskonto** — a basic current account with transfers, direct debits and a card, regardless of credit history. A bank may refuse only in a few legally defined cases. If you are refused, the financial supervisor BaFin can review it for free.',
          'Basic accounts can be expensive — compare before you choose.',
        ],
      },
      {
        heading: 'Schufa: your credit record',
        body: [
          'Schufa is a German credit bureau. Banks, landlords and phone companies check its score. New arrivals often have no record at first, which can make the first flat or phone contract harder.',
          'You can get a **free data copy** of what Schufa stores about you (“Datenkopie nach Art. 15 DS-GVO”). Paid “Bonitäts” reports are offered too — check what you are ordering. Pay bills on time and avoid opening many credit lines early on.',
        ],
      },
      {
        heading: 'Switzerland',
        body: [
          'In Switzerland you also need a local account for salary and rent; ask your employer which documents banks want (usually passport and permit). Prices are in Swiss francs (CHF), and many fees differ from Germany — compare carefully.',
          NOTE,
        ],
        words: [
          { de: 'das Girokonto', en: 'current account', hi: 'बचत/चालू खाता' },
          { de: 'die Überweisung', en: 'bank transfer' },
          { de: 'die Lastschrift', en: 'direct debit' },
          { de: 'das Basiskonto', en: 'basic account' },
          { de: 'die Bonität', en: 'creditworthiness' },
        ],
      },
    ],
    sources: [
      { label: 'Verbraucherzentrale — the right to a basic account for newcomers', url: 'https://www.verbraucherzentrale.de/wissen/geld-versicherungen/sparen-und-anlegen/das-recht-auf-ein-basiskonto-fuer-neu-in-deutschland-angekommene-12224' },
      { label: 'Verbraucherzentrale — requesting your Schufa information', url: 'https://www.verbraucherzentrale.de/wissen/digitale-welt/datenschutz/schufa-auskunft-so-verlangen-sie-auskunft-bei-schufa-co-12756' },
    ],
    checked: CHECKED,
  },
  {
    slug: 'renting',
    title: 'Renting a flat without getting scammed',
    category: 'First weeks',
    country: 'DE',
    summary:
      'Kaltmiete, Warmmiete and Nebenkosten explained, the legal limit on deposits, what landlords ask for, and the scams that target newcomers.',
    sections: [
      {
        heading: 'Read the rent correctly',
        body: [
          '**Kaltmiete** is the basic rent. **Nebenkosten** are the running costs (water, heating, building cleaning, rubbish). **Warmmiete** is basic rent plus these costs — that is closer to what you pay each month. Electricity and internet are often separate.',
          'Many flats are rented unfurnished, sometimes even without a kitchen. Ask before you view.',
        ],
      },
      {
        heading: 'The deposit (Kaution): know the limit',
        body: [
          'Under § 551 BGB, the deposit may be **at most three times the monthly rent without the running costs** (three months’ Kaltmiete). If it is paid in cash, you may pay it in **three equal monthly instalments**, the first at the start of the tenancy.',
          'Pay the deposit only according to a signed rental contract — never before you have seen the flat.',
        ],
      },
      {
        heading: 'What landlords usually ask for',
        steps: [
          'Copy of passport and visa/residence permit (black out what they do not need).',
          'Proof of income — work contract and/or recent payslips.',
          'Schufa information or another credit check.',
          'Sometimes a landlord’s reference (Mietschuldenfreiheitsbescheinigung).',
        ],
        body: [
          'Read the rental contract (Mietvertrag) before you sign: notice period, what is included, rules on subletting and renovations. When you move in, write a handover report (Übergabeprotokoll) with photos.',
        ],
      },
      {
        heading: 'Scam warning signs',
        steps: [
          'The rent is suspiciously low for the area.',
          'You are asked to pay before the viewing — for a key, a viewing or a “reservation”.',
          'The “owner” is abroad and offers to send the key by post.',
          'Time pressure: “many people want it, pay today”.',
          'Photos that do not match the address, or an IBAN from an unexpected country.',
        ],
        body: [
          'Never send money for a flat you have not seen, and never send your ID to an unknown advertiser. Open housing portals directly, not through links in messages.',
          NOTE,
        ],
        words: [
          { de: 'die Miete', en: 'rent', hi: 'किराया' },
          { de: 'die Kaltmiete', en: 'basic rent (without running costs)' },
          { de: 'die Warmmiete', en: 'rent including running costs' },
          { de: 'die Nebenkosten', en: 'running costs, utilities' },
          { de: 'die Kaution', en: 'deposit', hi: 'जमानत राशि' },
          { de: 'der Mietvertrag', en: 'rental contract', hi: 'किराया अनुबंध' },
          { de: 'die Besichtigung', en: 'viewing' },
        ],
      },
    ],
    sources: [
      { label: 'Gesetze im Internet — § 551 BGB (rental deposit)', url: 'https://www.gesetze-im-internet.de/bgb/__551.html' },
      { label: 'Verbraucherzentrale — how to spot fake flat ads', url: 'https://www.verbraucherzentrale.de/wissen/vertraege-reklamation/abzocke/fakewohnungen-im-internet-so-erkennen-sie-gefaelschte-immobilienanzeigen-27576' },
      { label: 'Verbraucherzentrale — Schufa information', url: 'https://www.verbraucherzentrale.de/wissen/digitale-welt/datenschutz/schufa-auskunft-so-verlangen-sie-auskunft-bei-schufa-co-12756' },
    ],
    checked: CHECKED,
  },
  {
    slug: 'transport',
    title: 'Getting around: Deutschlandticket, trains and local transport',
    category: 'First weeks',
    country: 'DE',
    summary:
      'One monthly ticket covers buses, trams, U-Bahn, S-Bahn and regional trains across Germany. Long-distance trains need a separate ticket.',
    sections: [
      {
        heading: 'The Deutschlandticket',
        body: [
          'The Deutschlandticket is a monthly subscription valid on **local and regional public transport across Germany** — buses, trams, U-Bahn, S-Bahn and regional trains. It is **not** valid on long-distance trains (IC, EC, ICE), on FlixTrain/FlixBus, or in first class.',
          'Price: the federal government’s page (checked 25 Dec 2026) says it costs **€63 a month**, rising to **€66.80 from 1 January 2027**. It can be cancelled monthly.',
          'Many employers offer it as a “Jobticket” at a discount — ask HR in your first week.',
        ],
      },
      {
        heading: 'Long-distance trains',
        body: [
          'For ICE and IC trains you buy a separate ticket. Booking early on Deutsche Bahn’s official site or app is usually cheaper than buying on the day, and cheaper fares are often tied to one specific train.',
          'Trains can be late. Check the app for delays and platform changes before you leave, and keep your ticket — you may be able to claim compensation for long delays.',
        ],
      },
      {
        heading: 'Local tips',
        steps: [
          'Without a valid ticket you pay a fine — validate paper tickets where required.',
          'Download your city’s public transport app for routes and live times.',
          'Bicycles are popular and often the fastest way in cities.',
        ],
        body: [NOTE],
        words: [
          { de: 'die Fahrkarte / das Ticket', en: 'ticket', hi: 'टिकट' },
          { de: 'der Fahrplan', en: 'timetable' },
          { de: 'das Gleis', en: 'platform (track)' },
          { de: 'die Verspätung', en: 'delay', hi: 'देरी' },
          { de: 'umsteigen', en: 'to change trains' },
        ],
      },
    ],
    sources: [{ label: 'Federal Government — questions and answers on the Deutschlandticket', url: 'https://www.bundesregierung.de/breg-de/aktuell/deutschlandticket-2134074' }],
    checked: CHECKED,
  },
  {
    slug: 'everyday-admin',
    title: 'Everyday rules: broadcasting fee, bins, Sundays and bottle deposits',
    category: 'First weeks',
    country: 'DE',
    summary:
      'The small rules of German daily life that surprise newcomers — and how to stay on good terms with your neighbours.',
    sections: [
      {
        heading: 'Rundfunkbeitrag (broadcasting fee)',
        body: [
          'Every flat in Germany pays one broadcasting fee, whether or not you own a TV or radio — “one flat, one fee”. The official site states **€18.36 per month per flat** (checked 25 Dec 2026). Flatmates share one registration; you decide who registers.',
          'Register yourself on rundfunkbeitrag.de when you move in. If you do not, you will get a letter later and have to pay the missed months.',
        ],
      },
      {
        heading: 'Rubbish separation (Mülltrennung)',
        body: [
          'Germans separate waste: paper, packaging (often a yellow bin or bag), organic waste, glass by colour, and general waste. The exact colours and rules depend on your city — your landlord or the city website has a guide.',
          'Wrong sorting can lead to complaints from neighbours or the building management.',
        ],
      },
      {
        heading: 'Quiet times and Sundays',
        body: [
          'Sunday is a rest day: most shops are closed, and loud work (drilling, mowing) is frowned upon or not allowed. Plan your grocery shopping for Saturday.',
          'Many buildings have house rules (Hausordnung) with quiet hours, often at night and at midday. Read yours.',
        ],
      },
      {
        heading: 'Pfand (deposit on bottles and cans)',
        body: [
          'Many bottles and cans carry a deposit (Pfand) that you pay at the till. Return them to the machines in supermarkets and you get a voucher. Look for the deposit logo on the label.',
          NOTE,
        ],
        words: [
          { de: 'der Rundfunkbeitrag', en: 'broadcasting fee' },
          { de: 'der Müll', en: 'rubbish, waste', hi: 'कचरा' },
          { de: 'die Mülltrennung', en: 'waste separation' },
          { de: 'das Pfand', en: 'deposit (on bottles)' },
          { de: 'die Hausordnung', en: 'house rules' },
          { de: 'die Ruhezeit', en: 'quiet hours' },
        ],
      },
    ],
    sources: [
      { label: 'Rundfunkbeitrag — official site', url: 'https://www.rundfunkbeitrag.de/' },
      { label: 'Verbraucherzentrale — do I have to pay the broadcasting fee?', url: 'https://www.verbraucherzentrale.de/infothek/muss-ich-den-rundfunkbeitrag-bezahlen' },
    ],
    checked: CHECKED,
  },
  {
    slug: 'emergency',
    title: 'Emergency numbers and help',
    category: 'First weeks',
    country: 'both',
    summary:
      'Save these numbers today: emergency, police, out-of-hours doctor, and your Indian embassy or consulate.',
    sections: [
      {
        heading: 'Germany',
        steps: [
          '**112** — fire brigade, ambulance and emergency doctor (life-threatening emergencies). Free, 24/7.',
          '**110** — police. Free.',
          '**116 117** — out-of-hours doctor service (ärztlicher Bereitschaftsdienst) when your practice is closed and it cannot wait. Free.',
          '**116 123** — Telefonseelsorge, crisis support by phone, 24/7.',
        ],
        body: [
          'If you are unsure whether it is an emergency, call 116 117 — they forward real emergencies to 112.',
        ],
      },
      {
        heading: 'Switzerland',
        steps: [
          '**112** — European emergency number (reaches the police).',
          '**117** — police.',
          '**118** — fire service.',
          '**144** — ambulance.',
          '**145** — poison control.',
        ],
        body: [],
      },
      {
        heading: 'Your Indian embassy and consulates',
        body: [
          'In Germany: the Embassy of India in Berlin and the Consulates General in Frankfurt, Hamburg and Munich. Use only the official sites (indianembassyberlin.gov.in and the consulates linked there) for passport services and emergency consular help.',
          'In Switzerland and Liechtenstein: the Embassy of India in Bern (indembassybern.gov.in).',
          'Both embassies publish warnings about frauds and fake overseas job offers. Use only their official websites and contact details.',
          NOTE,
        ],
        words: [
          { de: 'der Notruf', en: 'emergency call', hi: 'आपातकालीन कॉल' },
          { de: 'Hilfe!', en: 'Help!', hi: 'मदद!' },
          { de: 'der Krankenwagen', en: 'ambulance' },
          { de: 'die Polizei', en: 'police', hi: 'पुलिस' },
          { de: 'die Feuerwehr', en: 'fire brigade' },
          { de: 'Ich brauche einen Arzt.', en: 'I need a doctor.' },
        ],
      },
    ],
    sources: [
      { label: 'gesund.bund.de — emergency numbers', url: 'https://gesund.bund.de/notfallnummern' },
      { label: 'Berlin Police — emergency number 110', url: 'https://www.berlin.de/polizei/service/so-erreichen-sie-uns/notruf/' },
      { label: 'ch.ch — emergencies and danger', url: 'https://www.ch.ch/en/safety-and-justice/emergencies-and-danger' },
      { label: 'Embassy of India, Berlin', url: 'https://indianembassyberlin.gov.in/' },
      { label: 'Embassy of India, Bern', url: 'https://www.indembassybern.gov.in/news' },
    ],
    checked: CHECKED,
  },

  /* ============================ Work life ============================ */
  {
    slug: 'work-culture',
    title: 'German work culture: what nobody tells you',
    category: 'Work life',
    country: 'DE',
    summary:
      'Punctuality, Sie and du, direct feedback, Feierabend and the works council — how a German workplace usually ticks, and how it differs from many Indian offices.',
    sections: [
      {
        heading: 'Time and planning',
        body: [
          'Being on time is a sign of respect. Arrive a few minutes early for meetings and interviews; if you will be late, message before the start, not after.',
          'Meetings usually have an agenda and end on time. Decisions are often prepared in writing. Plans are made weeks ahead — including holidays.',
        ],
      },
      {
        heading: 'Sie or du?',
        body: [
          'Start with **Sie** and the surname (Frau Becker, Herr Wagner) unless someone offers du. Many tech companies and start-ups use du from day one; traditional companies, public offices and hospitals often stay with Sie.',
          'If a senior colleague offers du, accept it. Do not switch to du on your own with customers or authorities.',
        ],
      },
      {
        heading: 'Direct feedback is not rudeness',
        body: [
          'Germans often say clearly what is wrong (“Das funktioniert so nicht.”) without much softening. It is about the work, not about you. You can answer just as calmly and factually.',
          'Saying “no” or “I don’t know yet” is accepted and better than promising something you cannot deliver. Hierarchies exist, but people expect you to raise problems early.',
        ],
      },
      {
        heading: 'Feierabend and the works council',
        body: [
          '**Feierabend** — the end of the working day — is respected. Working time is limited by law (see Your work contract), and colleagues rarely answer messages late in the evening or on holiday.',
          'Many companies have a **Betriebsrat** (works council) elected by employees. It has a say in things like working hours and is a good place to ask when something feels unfair.',
          NOTE,
        ],
        words: [
          { de: 'pünktlich', en: 'on time', hi: 'समय पर' },
          { de: 'der Feierabend', en: 'end of the working day' },
          { de: 'die Besprechung', en: 'meeting' },
          { de: 'der/die Vorgesetzte', en: 'manager, boss' },
          { de: 'der Betriebsrat', en: 'works council' },
          { de: 'Wollen wir uns duzen?', en: 'Shall we use “du”?' },
        ],
      },
    ],
    sources: [
      { label: 'Make it in Germany — work, salary and social security', url: 'https://www.make-it-in-germany.com/en/working-in-germany/job-search-application/work-salary-social-security' },
    ],
    checked: CHECKED,
  },
  {
    slug: 'work-contract',
    title: 'Your work contract: probation, notice, leave and sick days',
    category: 'Work life',
    country: 'DE',
    summary:
      'The legal minimums behind a German work contract: probation period, notice periods, minimum holidays, working-time limits and what to do when you are sick. Not legal advice.',
    sections: [
      {
        heading: 'Probation and notice',
        body: [
          '**Probation (Probezeit):** can be agreed for at most six months. During it, either side may end the contract with **two weeks’ notice** (§ 622 BGB).',
          '**Basic notice period:** after probation, the legal basic notice is **four weeks to the 15th or to the end of a calendar month**. Employers’ notice periods get longer with years of service; your contract or a collective agreement may give longer periods.',
          'A notice (or a termination agreement) is only valid in written form with a handwritten signature (§ 623 BGB); electronic form is excluded, so email or WhatsApp is not enough.',
        ],
      },
      {
        heading: 'Holidays (Urlaub)',
        body: [
          'The Federal Leave Act (§ 3 BUrlG) gives at least **24 working days** a year, counted on a six-day week. On a usual **five-day week** that is **20 days**. Many employers give more than the minimum — check your contract.',
          'Public holidays come on top and differ by federal state.',
        ],
      },
      {
        heading: 'Working hours',
        body: [
          'The Working Hours Act (§ 3 ArbZG) limits working time to **8 hours per working day**; it can be extended to **10 hours** if the average stays at 8 hours over six months or 24 weeks. After work you must get an uninterrupted rest of at least **11 hours** (§ 5 ArbZG).',
        ],
      },
      {
        heading: 'When you are sick (Krankmeldung)',
        steps: [
          'Tell your employer **immediately** on the first day, before your shift starts — by phone or the way your team agreed.',
          'If you are sick for **more than three calendar days**, you need a doctor’s certificate (Arbeitsunfähigkeitsbescheinigung) by the next working day. Your employer may ask for it earlier — even from day one (§ 5 EntgFG).',
          'If you are in the statutory health system, the doctor sends the sick note electronically (eAU) to your insurer and your employer retrieves it. You still have to report that you are sick.',
          'Privately insured people still get paper certificates to pass on.',
        ],
        body: [
          '**This is general information, not legal advice.** For a dispute, talk to your works council, a trade union or a lawyer specialised in employment law.',
          NOTE,
        ],
        words: [
          { de: 'der Arbeitsvertrag', en: 'employment contract', hi: 'रोज़गार अनुबंध' },
          { de: 'die Probezeit', en: 'probation period' },
          { de: 'die Kündigung', en: 'notice of termination' },
          { de: 'die Kündigungsfrist', en: 'notice period' },
          { de: 'der Urlaub', en: 'holiday, leave', hi: 'छुट्टी' },
          { de: 'krank', en: 'sick', hi: 'बीमार' },
          { de: 'die Krankmeldung', en: 'reporting sick' },
          { de: 'die Überstunden', en: 'overtime' },
        ],
      },
    ],
    sources: [
      { label: 'Gesetze im Internet — § 622 BGB (notice periods)', url: 'https://www.gesetze-im-internet.de/bgb/__622.html' },
      { label: 'Gesetze im Internet — § 623 BGB (written form of notice)', url: 'https://www.gesetze-im-internet.de/bgb/__623.html' },
      { label: 'Gesetze im Internet — § 3 BUrlG (minimum leave)', url: 'https://www.gesetze-im-internet.de/burlg/__3.html' },
      { label: 'Gesetze im Internet — § 3 ArbZG (working time)', url: 'https://www.gesetze-im-internet.de/arbzg/__3.html' },
      { label: 'Gesetze im Internet — § 5 ArbZG (rest period)', url: 'https://www.gesetze-im-internet.de/arbzg/__5.html' },
      { label: 'Gesetze im Internet — § 5 EntgFG (sick notes)', url: 'https://www.gesetze-im-internet.de/entgfg/__5.html' },
      { label: 'gesund.bund.de — the electronic sick note (eAU)', url: 'https://gesund.bund.de/die-elektronische-arbeitsunfaehigkeitsbescheinigung-eau' },
    ],
    checked: CHECKED,
  },
  {
    slug: 'payslip',
    title: 'Reading your payslip: Brutto, Netto and deductions',
    category: 'Work life',
    country: 'DE',
    summary:
      'Why your net pay is much lower than the gross in your contract: income tax, solidarity surcharge, church tax and social contributions explained line by line.',
    sections: [
      {
        heading: 'Brutto and Netto',
        body: [
          'Your contract states the **gross** salary (Brutto). What reaches your account is the **net** salary (Netto), after tax and social contributions are deducted by your employer each month. Always compare job offers on gross, but plan your budget on net.',
          'Your payslip (Gehaltsabrechnung) lists each deduction. Check your tax class, tax ID and health insurer on it after the first month.',
        ],
      },
      {
        heading: 'Taxes on the payslip',
        steps: [
          '**Lohnsteuer** — income tax withheld monthly, depending on your tax class.',
          '**Solidaritätszuschlag (Soli)** — since 2021 it no longer applies to about 90% of wage and income tax payers; higher earners still pay it, fully or partly.',
          '**Kirchensteuer** — church tax, only if you are registered as a member of a religious community that levies it. Your employer learns this from the tax authorities, based on what the registration office recorded.',
        ],
        body: [],
      },
      {
        heading: 'Social contributions',
        body: [
          'Employees are generally covered by health insurance, long-term care insurance, pension insurance, unemployment insurance and accident insurance. A percentage of your gross pay goes to these, and your employer also pays part of the contributions.',
          'These contributions give you real benefits: doctor visits, sick pay, pension rights and unemployment benefit. Ask your HR team or tax office if a line looks wrong — mistakes in the first month are common and fixable.',
          NOTE,
        ],
        words: [
          { de: 'das Bruttogehalt', en: 'gross salary', hi: 'सकल वेतन' },
          { de: 'das Nettogehalt', en: 'net salary', hi: 'शुद्ध वेतन' },
          { de: 'die Gehaltsabrechnung', en: 'payslip' },
          { de: 'die Lohnsteuer', en: 'income tax on wages' },
          { de: 'die Kirchensteuer', en: 'church tax' },
          { de: 'die Rentenversicherung', en: 'pension insurance' },
          { de: 'die Arbeitslosenversicherung', en: 'unemployment insurance' },
          { de: 'die Pflegeversicherung', en: 'long-term care insurance' },
        ],
      },
    ],
    sources: [
      { label: 'Make it in Germany — work, salary and social security', url: 'https://www.make-it-in-germany.com/en/working-in-germany/job-search-application/work-salary-social-security' },
      { label: 'Federal Ministry of Finance — main tax changes 2021 (solidarity surcharge)', url: 'https://www.bundesfinanzministerium.de/Monatsberichte/2021/01/Inhalte/Kapitel-3-Analysen/3-1-wichtigste-steueraenderungen-2021.html' },
      { label: 'Verwaltungsportal des Bundes — church tax deduction', url: 'https://verwaltung.bund.de/leistungsverzeichnis/DE/leistung/99102036011002/herausgeber/RP-237873234/region/070000000000' },
      { label: 'Finanzamt NRW — tax classes', url: 'https://www.finanzamt.nrw.de/en/node/292' },
    ],
    checked: CHECKED,
  },

  /* ============================ Switzerland ============================ */
  {
    slug: 'ch-permits',
    title: 'Swiss work permits for Indian citizens',
    category: 'Switzerland',
    country: 'CH',
    summary:
      'Switzerland admits only qualified non-EU workers, within yearly quotas, and the employer applies for the permit. Here is how L, B and C permits fit together.',
    sections: [
      {
        heading: 'Who can get in',
        body: [
          'Switzerland admits non-EU/EFTA nationals mainly as **managers, specialists and other qualified workers** — usually with a university degree and several years of experience. Language skills, age and adaptability are also considered.',
          'Employers must show they could not find a suitable person in Switzerland or the EU/EFTA (they register vacancies with the regional employment centres and advertise them). Salary and conditions must match what is usual for the place and the sector.',
          'The Federal Council sets **yearly quotas** for these permits, so timing and the employer’s case matter.',
        ],
      },
      {
        heading: 'The employer applies',
        body: [
          'It is your future employer who applies to the cantonal authorities for your permit. The contract usually says it only applies if the permit is granted. You may also need an entry visa, depending on your nationality.',
          'After arrival you must register with your commune **within 14 days**, and you cannot start work before that.',
        ],
      },
      {
        heading: 'L, B, C — the permit letters',
        steps: [
          '**L** — short-term residence permit, for limited stays.',
          '**B** — residence permit for longer stays; renew it no earlier than three months and no later than two weeks before it expires.',
          '**C** — settlement permit, for people who have lived in Switzerland for a long time.',
          '**G** — cross-border commuter permit.',
        ],
        body: [
          'Conditions and durations depend on your situation and canton — ask the cantonal migration office. Without a C permit, your employer usually deducts tax at source from your salary.',
          NOTE,
        ],
        words: [
          { de: 'die Arbeitsbewilligung', en: 'work permit (Swiss term)' },
          { de: 'die Aufenthaltsbewilligung', en: 'residence permit (Swiss term)' },
          { de: 'das Migrationsamt', en: 'cantonal migration office' },
          { de: 'die Quellensteuer', en: 'tax deducted at source' },
        ],
      },
    ],
    sources: [
      { label: 'SEM — basis for admission to the Swiss employment market', url: 'https://www.sem.admin.ch/en/basis-for-admission-to-the-swiss-employment-market' },
      { label: 'ch.ch — working in Switzerland as a foreign national', url: 'https://www.ch.ch/en/foreign-nationals-in-switzerland/working-in-switzerland/' },
      { label: 'ch.ch — Swiss residence permits: application and renewal', url: 'https://www.ch.ch/en/documents-and-register-extracts/permits-for-living-in-switzerland/' },
    ],
    checked: CHECKED,
  },
  {
    slug: 'ch-living',
    title: 'Living in Switzerland: registration, health insurance, cantons',
    category: 'Switzerland',
    country: 'CH',
    summary:
      'Register with your commune within 14 days, take out basic health insurance within three months, and get used to cantons, francs and four national languages.',
    sections: [
      {
        heading: 'Register with your commune',
        body: [
          'After moving, you register with your new commune of residence (Gemeinde, often at the Einwohnerkontrolle or Einwohneramt) — ch.ch says generally **within 14 days**. As a foreign worker you cannot start work before you have registered.',
          'Bring your passport, your permit papers or approval, your rental contract and proof of health insurance. Ask your commune for its exact list.',
        ],
      },
      {
        heading: 'Basic health insurance is mandatory',
        body: [
          'Everyone who lives in Switzerland must have **basic health insurance** (under the KVG) with a Swiss insurer. You have **three months** after moving to Switzerland to take it out, and you are covered during that period.',
          'You choose any insurer that operates in your region, and insurers must accept everyone for basic insurance. Unlike Germany, your employer does not normally pay it — you pay the premium yourself. Supplementary insurance is optional, and insurers can refuse it.',
        ],
      },
      {
        heading: 'Cantons, francs and languages',
        body: [
          'Switzerland is organised in cantons, and many rules (taxes, schools, permits) differ between them. The currency is the **Swiss franc (CHF)**.',
          'There are four national languages: German, French, Italian and Romansh. Zurich, Basel and Bern are German-speaking; Geneva and Lausanne are French-speaking; Ticino is Italian-speaking. Check which language your city uses before you move.',
          NOTE,
        ],
        words: [
          { de: 'die Gemeinde', en: 'commune, municipality' },
          { de: 'die Einwohnerkontrolle', en: 'residents’ registration office' },
          { de: 'die Grundversicherung', en: 'basic health insurance' },
          { de: 'die Krankenkasse', en: 'health insurer' },
          { de: 'der Kanton', en: 'canton' },
        ],
      },
    ],
    sources: [
      { label: 'ch.ch — notification of departure and registration', url: 'https://www.ch.ch/en/housing/moving/notification-of-departure-and-registration/' },
      { label: 'ch.ch — health insurance: taking out, changing, cancelling', url: 'https://www.ch.ch/en/insurance/health-insurance/health-insurance-taking-out--changing--cancelling/' },
      { label: 'ch.ch — working in Switzerland as a foreign national', url: 'https://www.ch.ch/en/foreign-nationals-in-switzerland/working-in-switzerland/' },
      { label: 'FDFA (About Switzerland) — languages and dialects', url: 'https://www.dfae.admin.ch/aboutswitzerland/en/home/gesellschaft/sprachen/sprachen-und-dialekte.html' },
    ],
    checked: CHECKED,
  },
  {
    slug: 'ch-language',
    title: 'Swiss German survival kit',
    category: 'Switzerland',
    country: 'CH',
    summary:
      'People in German-speaking Switzerland speak Swiss German dialects every day, but write in Standard German. Learn Hochdeutsch — and these words you will hear on day one.',
    sections: [
      {
        heading: 'Dialect for talking, Standard German for writing',
        body: [
          'Swiss German (Schweizerdeutsch) is a family of Alemannic dialects and the everyday spoken language of German-speaking Switzerland, for people of every background. It sounds quite different from what you learn in a German course.',
          'But **Standard German (Hochdeutsch)** is used for almost all formal writing — emails, contracts, letters from the authorities — and it is taught in school. Most Swiss switch to Standard German when they notice you do not understand dialect. So keep learning Standard German with Kommpass; it is what you need at work.',
        ],
      },
      {
        heading: 'Words you will hear on day one',
        body: [
          'Listen for these. You do not need to speak dialect, but recognising them helps a lot — and a friendly “Grüezi” goes a long way.',
        ],
        words: [
          { de: 'Grüezi', en: 'Hello (formal)', note: 'Swiss German; Standard: Guten Tag' },
          { de: 'Hoi / Sali', en: 'Hi (informal)', note: 'Swiss German; Standard: Hallo' },
          { de: 'Merci vielmal', en: 'Thank you very much', note: 'Swiss German; Standard: Vielen Dank' },
          { de: 'Uf Widerluege', en: 'Goodbye', note: 'Swiss German; Standard: Auf Wiedersehen' },
          { de: 'Exgüsi', en: 'Excuse me / sorry', note: 'Swiss German; Standard: Entschuldigung' },
          { de: 's Velo', en: 'the bicycle', note: 'Swiss; Standard: das Fahrrad' },
          { de: 's Billett', en: 'the ticket', note: 'Swiss; Standard: die Fahrkarte' },
          { de: 's Natel', en: 'the mobile phone', note: 'older Swiss word; Standard: das Handy' },
          { de: 's Znüni', en: 'mid-morning snack (around 9)', note: 'Swiss German' },
          { de: 'en Guete', en: 'enjoy your meal', note: 'Swiss German; Standard: Guten Appetit' },
        ],
      },
      {
        heading: 'Tips',
        steps: [
          'If you are lost, simply ask: “Können Sie bitte Hochdeutsch sprechen?” (Could you please speak Standard German?)',
          'Swiss Standard German uses “ss” instead of “ß” (Strasse, not Straße).',
          'Greet shop staff and neighbours; in small places people greet strangers on the street too.',
        ],
        body: [NOTE],
      },
    ],
    sources: [{ label: 'FDFA (About Switzerland) — languages and dialects', url: 'https://www.dfae.admin.ch/aboutswitzerland/en/home/gesellschaft/sprachen/sprachen-und-dialekte.html' }],
    checked: CHECKED,
  },
]

export const checklist: ChecklistItem[] = [
  /* -------- Before you fly -------- */
  { id: 'pick-route', phase: 'Before you fly', title: 'Choose your visa route', detail: 'Skilled worker visa, EU Blue Card or Opportunity Card — pick the one that fits your degree and job offer.', guide: 'work-visa-routes', country: 'DE' },
  { id: 'check-anabin', phase: 'Before you fly', title: 'Check your degree on anabin', detail: 'Your university should be H+ and your degree listed. If not, apply for a ZAB Statement of Comparability early.', guide: 'recognition', country: 'DE' },
  { id: 'start-anerkennung', phase: 'Before you fly', title: 'Start recognition if your job is regulated', detail: 'Nurses, doctors and some other professions need formal recognition before they can work.', guide: 'recognition', country: 'DE' },
  { id: 'language-cert', phase: 'Before you fly', title: 'Get the German certificate you need', detail: 'Book an approved exam (Goethe, telc, ÖSD …) at the level your visa or profession asks for.', guide: 'german-requirements', country: 'DE' },
  { id: 'aps', phase: 'Before you fly', title: 'APS certificate (students only)', detail: 'Studying first? Apply through the official APS India site well before your visa appointment.', guide: 'aps-india', country: 'DE' },
  { id: 'sperrkonto', phase: 'Before you fly', title: 'Blocked account, if your visa needs one', detail: 'Take the current amount from the official page, not from an agent.', guide: 'blocked-account', country: 'DE' },
  { id: 'job-portals', phase: 'Before you fly', title: 'Search jobs on official portals', detail: 'Make it in Germany, the Federal Employment Agency job search, EURES and company career pages.', guide: 'job-search', country: 'both' },
  { id: 'never-pay', phase: 'Before you fly', title: 'Never pay for a “job offer”', detail: 'No advance payments to agents, no originals handed over, no “guaranteed visa”.', guide: 'job-search', country: 'both' },
  { id: 'ch-employer-permit', phase: 'Before you fly', title: 'Let your Swiss employer apply for your permit', detail: 'In Switzerland the employer applies to the canton. You never pay a private person for a permit.', guide: 'ch-permits', country: 'CH' },
  { id: 'documents', phase: 'Before you fly', title: 'Prepare your document folder', detail: 'Passport, contract, degrees, birth/marriage certificates, photos — originals in hand luggage, scans in the cloud.', guide: 'before-you-fly', country: 'both' },
  { id: 'travel-insurance', phase: 'Before you fly', title: 'Buy travel health insurance for the gap', detail: 'Cover from arrival until your job and local insurance start.', guide: 'before-you-fly', country: 'both' },
  { id: 'money-plan', phase: 'Before you fly', title: 'Plan money for the first month', detail: 'Temporary stay, deposit, transport and food until your first salary arrives.', guide: 'before-you-fly', country: 'both' },

  /* -------- Week 1 -------- */
  { id: 'landlord-confirmation', phase: 'Week 1', title: 'Get the Wohnungsgeberbestätigung', detail: 'Ask your landlord for the move-in confirmation — you need it to register.', guide: 'anmeldung', country: 'DE' },
  { id: 'anmeldung', phase: 'Week 1', title: 'Register your address (Anmeldung)', detail: 'Within two weeks of moving in, at the Bürgeramt. Book the appointment now.', guide: 'anmeldung', country: 'DE' },
  { id: 'ch-register', phase: 'Week 1', title: 'Register with your Swiss commune', detail: 'Generally within 14 days of arrival — and before you start work.', guide: 'ch-living', country: 'CH' },
  { id: 'save-numbers', phase: 'Week 1', title: 'Save emergency numbers', detail: '112, 110 and 116 117 in Germany; 112, 117, 118, 144 in Switzerland.', guide: 'emergency', country: 'both' },
  { id: 'embassy-contacts', phase: 'Week 1', title: 'Save your Indian embassy’s official site', detail: 'Berlin (and the consulates in Frankfurt, Hamburg, Munich) or Bern.', guide: 'emergency', country: 'both' },
  { id: 'transport-ticket', phase: 'Week 1', title: 'Get a Deutschlandticket or Jobticket', detail: 'Ask HR whether your employer offers a discounted Jobticket.', guide: 'transport', country: 'DE' },
  { id: 'bank', phase: 'Week 1', title: 'Open a bank account', detail: 'You need an IBAN for salary and rent. In Germany you have a right to a basic account.', guide: 'bank-account', country: 'both' },

  /* -------- Month 1 -------- */
  { id: 'health-insurance', phase: 'Month 1', title: 'Choose your health insurer', detail: 'Pick a Krankenkasse and tell your employer so they can register you.', guide: 'health-insurance', country: 'DE' },
  { id: 'ch-health', phase: 'Month 1', title: 'Take out Swiss basic health insurance', detail: 'Mandatory, within three months of moving. You pay the premium yourself.', guide: 'ch-living', country: 'CH' },
  { id: 'residence-permit', phase: 'Month 1', title: 'Book your residence permit appointment', detail: 'Contact the Ausländerbehörde early — before your entry visa runs out.', guide: 'work-visa-routes', country: 'DE' },
  { id: 'steuer-id', phase: 'Month 1', title: 'Watch the post for your Steuer-ID', detail: 'It arrives by letter after your Anmeldung. Give it to your employer.', guide: 'tax-and-social', country: 'DE' },
  { id: 'sv-number', phase: 'Month 1', title: 'Check your social insurance number', detail: 'Your employer usually arranges the Versicherungsnummernachweis. Check the details on it.', guide: 'tax-and-social', country: 'DE' },
  { id: 'rundfunk', phase: 'Month 1', title: 'Register for the broadcasting fee', detail: 'One fee per flat, even without a TV. One flatmate registers on rundfunkbeitrag.de.', guide: 'everyday-admin', country: 'DE' },
  { id: 'bins', phase: 'Month 1', title: 'Learn your building’s bin system', detail: 'Paper, packaging, organic, glass, general — and read the house rules.', guide: 'everyday-admin', country: 'DE' },
  { id: 'contract-basics', phase: 'Month 1', title: 'Know your contract basics', detail: 'Probation, notice period, leave days and how to report sick.', guide: 'work-contract', country: 'DE' },
  { id: 'payslip', phase: 'Month 1', title: 'Check your first payslip', detail: 'Tax class, church tax, health insurer — fix mistakes early with HR.', guide: 'payslip', country: 'DE' },

  /* -------- Month 2–3 -------- */
  { id: 'schufa', phase: 'Month 2–3', title: 'Request your free Schufa data copy', detail: 'See what is stored about you before applying for a long-term flat.', guide: 'bank-account', country: 'DE' },
  { id: 'long-term-flat', phase: 'Month 2–3', title: 'Find a long-term flat — safely', detail: 'No money before viewing; deposit at most three months’ basic rent.', guide: 'renting', country: 'DE' },
  { id: 'steuer-id-missing', phase: 'Month 2–3', title: 'No Steuer-ID after 3 months? Ask the BZSt', detail: 'You can send your details to the Federal Central Tax Office to get it.', guide: 'tax-and-social', country: 'DE' },
  { id: 'keep-learning', phase: 'Month 2–3', title: 'Keep your German going', detail: 'Aim for the next level — it helps at work, with neighbours and for permanent residence.', guide: 'german-requirements', country: 'both' },
  { id: 'work-culture', phase: 'Month 2–3', title: 'Ask for feedback before probation ends', detail: 'A short check-in with your manager shows initiative and avoids surprises.', guide: 'work-culture', country: 'DE' },
  { id: 'swiss-german', phase: 'Month 2–3', title: 'Learn to recognise Swiss German', detail: 'Grüezi, Merci vielmal, Exgüsi — understand the dialect, write in Standard German.', guide: 'ch-language', country: 'CH' },
]
