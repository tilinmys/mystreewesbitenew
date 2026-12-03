/**
 * Content for ServiceConcerns (3 Dec 2026): on each service page, the
 * conditions that page treats, grouped into the three things women search
 * for most. Every condition from the previous ServiceConditions list is kept
 * (as a group's items), so no search term was dropped from any page.
 *
 * Rules: plain words people actually search; no outcome or superlative
 * claims (NMC notice, 06.10.2026); no em dashes. `headline` is a two-part
 * serif line whose second part sets in italic.
 *
 * PCOS naming: "also called PCOD" is common usage in India. The proposed
 * new name "polyendocrine metabolic ovarian syndrome (PMOS)" must be
 * confirmed against the current international guideline before launch.
 */

export type ConcernGroup = {
  id: string;
  /** Card title. */
  title: string;
  /** One line under the card title. */
  summary: string;
  /** Panel headline: [regular, italic]. */
  headline: readonly [string, string];
  /** One or two plain sentences. */
  body: string;
  /** The conditions in this group, as people search them. */
  items: readonly string[];
  /**
   * The clinician who sees these concerns, chosen from the page's own
   * "Book with" list. `bookingId` is their id in the booking system
   * (my-stree.com); name and role are the fallback when it is unreachable.
   */
  doctor: ConcernDoctor;
};

export type ConcernDoctor = {
  bookingId: number;
  name: string;
  role: string;
};

export type ServiceConcerns = {
  /** Section heading: [regular, italic]. */
  heading: readonly [string, string];
  question: string;
  groups: readonly [ConcernGroup, ConcernGroup, ConcernGroup];
};

export const SERVICE_CONCERNS = {
  obgyn: {
    heading: ["Gynaecology care for every", "stage"],
    question: "What matters most to you right now?",
    groups: [
      {
        id: "periods",
        doctor: { bookingId: 14, name: "Dr. Isha Shetty", role: "Gynaecologist" },
        title: "Period problems and PCOS",
        summary: "Irregular, heavy or painful periods, PCOS and PCOD, fibroids",
        headline: ["Periods that feel wrong deserve", "real answers."],
        body: "Your gynaecologist looks for the cause, with a scan in the clinic when it helps, and explains what it means for you and your plans.",
        items: [
          "Irregular periods",
          "Heavy or painful periods",
          "Polycystic ovary syndrome (PCOS, also called PCOD)",
          "Endometriosis",
          "Adenomyosis",
          "Uterine fibroids",
        ],
      },
      {
        id: "pregnancy",
        doctor: { bookingId: 2, name: "Dr. Smitha A.P", role: "High-risk obstetrician" },
        title: "Pregnancy and planning",
        summary: "Planning a pregnancy, high-risk pregnancy, pregnancy loss",
        headline: ["Plan, carry and recover with", "one team beside you."],
        body: "From a pre-conception check to a pregnancy that needs closer care, the same obstetricians follow you through.",
        items: ["Pre-conception planning", "High-risk pregnancy", "Recurrent pregnancy loss"],
      },
      {
        id: "intimate",
        doctor: { bookingId: 1, name: "Dr. Surbhi Sinha", role: "Gynaecologist and fertility specialist" },
        title: "Intimate and preventive health",
        summary: "Pain during sex, Pap smears, perimenopause",
        headline: ["The questions women rarely", "ask out loud."],
        body: "A private consultation for the things that are hard to bring up, and the checks that keep you ahead of problems.",
        items: [
          "Pain during intercourse (dyspareunia)",
          "Cervical cancer screening and prevention advice",
          "Perimenopause",
        ],
      },
    ],
  },
  pcos: {
    heading: ["PCOS and PCOD care for every", "stage"],
    question: "What matters most to you right now?",
    groups: [
      {
        id: "periods",
        doctor: { bookingId: 1, name: "Dr. Surbhi Sinha", role: "Gynaecologist and fertility specialist" },
        title: "Periods and fertility",
        summary: "Irregular or missed periods, trying to conceive",
        headline: ["Irregular cycles, explained", "and managed."],
        body: "PCOS is also called PCOD, and experts have proposed a new name, polyendocrine metabolic ovarian syndrome (PMOS). Whatever it is called, your gynaecologist works out what is driving your cycles and plans care around your goals.",
        items: [
          "Irregular or missed periods",
          "Heavy periods after long gaps",
          "Difficulty getting pregnant",
          "Teen PCOS concerns",
        ],
      },
      {
        id: "skin",
        doctor: { bookingId: 8, name: "Dr. Nivetha", role: "Dermatologist" },
        title: "Skin, hair and weight",
        summary: "Acne, extra hair growth, hair thinning, weight changes",
        headline: ["The changes you see in the mirror,", "taken seriously."],
        body: "Acne, hair and weight changes often share one hormonal cause. A gynaecologist, dermatologist and nutritionist look at them together.",
        items: ["Acne along the jaw and chin", "Extra facial or body hair", "Hair thinning", "Weight changes"],
      },
      {
        id: "metabolic",
        doctor: { bookingId: 3, name: "Priyanka Savina", role: "Clinical nutritionist" },
        title: "Blood sugar and wellbeing",
        summary: "Insulin resistance, cholesterol, low mood, tiredness",
        headline: ["Care for the PCOS signs", "that stay hidden."],
        body: "Insulin resistance and cholesterol are checked early, with food plans built around the meals you already cook, and support for mood and sleep.",
        items: [
          "Insulin resistance and blood sugar",
          "Raised cholesterol",
          "Low mood and anxiety",
          "Sleep problems and tiredness",
        ],
      },
    ],
  },
  menopause: {
    heading: ["Menopause care for every", "stage"],
    question: "What matters most to you right now?",
    groups: [
      {
        id: "flushes",
        doctor: { bookingId: 2, name: "Dr. Smitha A.P", role: "High-risk obstetrician" },
        title: "Hot flushes, sleep and mood",
        summary: "Night sweats, poor sleep, brain fog, anxiety",
        headline: ["Help for broken sleep", "and night sweats."],
        body: "Your gynaecologist reviews your symptoms and explains every option, with and without hormones, so you choose what suits you.",
        items: [
          "Hot flushes and night sweats",
          "Sleep problems",
          "Brain fog and poor concentration",
          "Mood changes and anxiety",
        ],
      },
      {
        id: "perimenopause",
        doctor: { bookingId: 1, name: "Dr. Surbhi Sinha", role: "Gynaecologist and fertility specialist" },
        title: "Perimenopause and periods",
        summary: "Heavy or irregular periods, early menopause, weight gain",
        headline: ["When your cycle starts", "to change."],
        body: "Changing periods are checked properly, so normal perimenopause is told apart from something that needs treatment.",
        items: [
          "Heavy or irregular periods in perimenopause",
          "Early and premature menopause",
          "Weight gain and metabolic changes",
        ],
      },
      {
        id: "intimate",
        doctor: { bookingId: 7, name: "Dr. Jasmine Flora", role: "Pelvic floor physiotherapist" },
        title: "Intimate, bladder and bone health",
        summary: "Vaginal dryness, painful sex, bladder leaks, bone health",
        headline: ["Care for the changes", "in the years ahead."],
        body: "Gynaecology, pelvic physiotherapy and nutrition work together on the changes that are rarely talked about.",
        items: [
          "Vaginal dryness",
          "Low libido and painful sex",
          "Bladder leaks and urgency",
          "Osteoporosis and bone health",
          "Joint pain and muscle aches",
        ],
      },
    ],
  },
  nutrition: {
    heading: ["Nutrition care for every", "stage"],
    question: "What matters most to you right now?",
    groups: [
      {
        id: "pcos",
        doctor: { bookingId: 3, name: "Priyanka Savina", role: "Clinical nutritionist" },
        title: "PCOS, thyroid and weight",
        summary: "PCOS and PCOD, thyroid, weight loss or gain",
        headline: ["Food plans built around", "the meals you cook."],
        body: "No crash diets. Your nutritionist works with your gynaecologist on PCOS, thyroid and weight, one realistic change at a time.",
        items: [
          "PCOS and insulin resistance",
          "Thyroid conditions",
          "Weight loss and weight gain",
          "Emotional and stress eating",
        ],
      },
      {
        id: "pregnancy",
        doctor: { bookingId: 3, name: "Priyanka Savina", role: "Clinical nutritionist" },
        title: "Pregnancy and after birth",
        summary: "Pregnancy diet, gestational diabetes, breastfeeding",
        headline: ["Eating well for two, and", "for you after."],
        body: "Guidance through pregnancy, gestational diabetes and breastfeeding, coordinated with your obstetrician.",
        items: [
          "Pregnancy nutrition",
          "Gestational diabetes",
          "Breastfeeding and postpartum recovery",
          "Anaemia and low iron",
        ],
      },
      {
        id: "metabolic",
        doctor: { bookingId: 3, name: "Priyanka Savina", role: "Clinical nutritionist" },
        title: "Blood sugar, gut and heart",
        summary: "Diabetes, cholesterol, bloating, bone health",
        headline: ["Food for blood sugar,", "gut and heart."],
        body: "Plans for blood sugar, cholesterol, digestion and bone health that fit Indian home cooking.",
        items: [
          "Diabetes and prediabetes",
          "High cholesterol",
          "Bloating and acidity",
          "Menopause and bone health",
        ],
      },
    ],
  },
  pelvic: {
    heading: ["Pelvic floor care for every", "stage"],
    question: "What matters most to you right now?",
    groups: [
      {
        id: "bladder",
        doctor: { bookingId: 7, name: "Dr. Jasmine Flora", role: "Pelvic floor physiotherapist" },
        title: "Bladder leaks and prolapse",
        summary: "Leaks when you cough or run, urgency, heaviness",
        headline: ["Support for leaks when", "you laugh or run."],
        body: "A private assessment and an exercise plan for your pelvic floor, taught by a women's health physiotherapist.",
        items: [
          "Bladder leaks when you cough, sneeze or run",
          "Overactive bladder and sudden urgency",
          "Feeling of heaviness or mild prolapse",
        ],
      },
      {
        id: "postnatal",
        doctor: { bookingId: 7, name: "Dr. Jasmine Flora", role: "Pelvic floor physiotherapist" },
        title: "Recovery after birth",
        summary: "Tummy gap, back pain, C-section scar pain",
        headline: ["Rebuild your core,", "at your pace."],
        body: "Guided recovery after a normal delivery or a C-section, for your core, back and scar.",
        items: [
          "Diastasis recti (tummy gap after pregnancy)",
          "Back pain and core weakness after birth",
          "C-section and episiotomy scar pain",
        ],
      },
      {
        id: "pain",
        doctor: { bookingId: 7, name: "Dr. Jasmine Flora", role: "Pelvic floor physiotherapist" },
        title: "Pelvic pain and painful sex",
        summary: "Painful sex, vaginismus, pelvic and pregnancy pain",
        headline: ["Pain is common.", "It is not normal."],
        body: "Gentle, private care for pelvic pain and painful sex, and for joint pain in pregnancy.",
        items: [
          "Painful sex (dyspareunia)",
          "Vaginismus",
          "Pelvic pain and a tight pelvic floor",
          "Tailbone pain (coccydynia)",
          "Pubic bone and pelvic girdle pain in pregnancy",
          "Sciatica and SI joint pain in pregnancy",
        ],
      },
    ],
  },
  prenatal: {
    heading: ["Pregnancy care for every", "stage"],
    question: "What matters most to you right now?",
    groups: [
      {
        id: "planning",
        doctor: { bookingId: 1, name: "Dr. Surbhi Sinha", role: "Gynaecologist and fertility specialist" },
        title: "Planning and early pregnancy",
        summary: "Pre-conception, pregnancy after 35, twins, past loss",
        headline: ["A calm start to", "your pregnancy."],
        body: "A check before you try, and close early care if you are over 35, carrying twins or have had a loss.",
        items: [
          "Pre-conception planning",
          "Pregnancy after 35",
          "Recurrent pregnancy loss",
          "Twin pregnancy",
        ],
      },
      {
        id: "high-risk",
        doctor: { bookingId: 2, name: "Dr. Smitha A.P", role: "High-risk obstetrician" },
        title: "High-risk pregnancy",
        summary: "Gestational diabetes, high blood pressure, thyroid",
        headline: ["Closer care, without", "living in fear."],
        body: "High-risk pregnancy care led by our obstetricians, with clear plans for diabetes, blood pressure and thyroid.",
        items: [
          "Gestational diabetes",
          "High blood pressure and preeclampsia",
          "Thyroid disorders in pregnancy",
          "Fetal growth restriction",
          "Cervical insufficiency",
        ],
      },
      {
        id: "birth",
        doctor: { bookingId: 7, name: "Dr. Jasmine Flora", role: "Pelvic floor physiotherapist" },
        title: "Preparing for birth",
        summary: "VBAC counselling, antenatal classes, pregnancy pain",
        headline: ["Ready for the birth", "you want."],
        body: "Counselling on birth after a caesarean, antenatal and breastfeeding preparation, and help with pelvic pain.",
        items: [
          "Previous caesarean (VBAC counselling)",
          "Antenatal and breastfeeding preparation",
          "Pelvic girdle pain in pregnancy",
        ],
      },
    ],
  },
  psychology: {
    heading: ["Emotional care for every", "stage"],
    question: "What matters most to you right now?",
    groups: [
      {
        id: "anxiety",
        doctor: { bookingId: 16, name: "Dr. Nivedita Sudheer", role: "Psychiatrist" },
        title: "Anxiety, stress and low mood",
        summary: "Anxiety, panic, feeling low, burnout, PMDD",
        headline: ["Room to talk, at", "your own pace."],
        body: "Confidential sessions with our psychologist, in the clinic or by video, and a psychiatrist when medicine may help.",
        items: [
          "Anxiety and panic",
          "Feeling low or depressed",
          "Stress and burnout",
          "Mood changes before periods (PMDD)",
        ],
      },
      {
        id: "pregnancy",
        doctor: { bookingId: 12, name: "Jigyasa Thakur", role: "Consultant psychologist" },
        title: "Pregnancy, loss and fertility",
        summary: "Postpartum depression, miscarriage, fertility stress",
        headline: ["Support through the hardest", "parts of the journey."],
        body: "Care for fear of birth, postpartum depression, pregnancy loss and the strain of fertility treatment.",
        items: [
          "Pregnancy worries and fear of birth",
          "Postpartum depression and anxiety",
          "Miscarriage and pregnancy loss",
          "Stress during infertility and fertility treatment",
        ],
      },
      {
        id: "life",
        doctor: { bookingId: 12, name: "Jigyasa Thakur", role: "Consultant psychologist" },
        title: "Relationships and life changes",
        summary: "Couple difficulties, grief, body image",
        headline: ["For the changes", "life brings."],
        body: "Sessions on your own or as a couple, for grief, relationships, body image and big transitions.",
        items: [
          "Relationship and couple difficulties",
          "Grief and loss",
          "Life changes and transitions",
          "Body image and eating worries",
        ],
      },
    ],
  },
  dermatology: {
    heading: ["Skin and hair care for every", "stage"],
    question: "What matters most to you right now?",
    groups: [
      {
        id: "acne",
        doctor: { bookingId: 8, name: "Dr. Nivetha", role: "Dermatologist" },
        title: "Acne and pigmentation",
        summary: "Hormonal acne, melasma, dark patches, pregnancy skin",
        headline: ["Skin care, with the", "cause in mind."],
        body: "Hormonal acne and pigmentation are treated with your cycle, pregnancy and PCOS in view.",
        items: [
          "Teenage acne",
          "Acne along the jaw and chin",
          "Melasma and dark patches",
          "Skin changes in pregnancy",
        ],
      },
      {
        id: "hair",
        doctor: { bookingId: 8, name: "Dr. Nivetha", role: "Dermatologist" },
        title: "Hair fall and scalp",
        summary: "Hair thinning, hair fall after delivery, dandruff",
        headline: ["Understand why your", "hair is falling."],
        body: "Hair fall after delivery, thinning and unwanted hair are checked for hormonal and nutritional causes.",
        items: [
          "Hair thinning and hair loss",
          "Hair fall after delivery",
          "Excess facial or body hair",
          "Dandruff and scalp conditions",
        ],
      },
      {
        id: "rashes",
        doctor: { bookingId: 8, name: "Dr. Nivetha", role: "Dermatologist" },
        title: "Rashes, itch and infections",
        summary: "Eczema, hives, fungal infections, intimate skin",
        headline: ["Care for skin that", "will not settle."],
        body: "Care for eczema, allergies and fungal infections, including private care for intimate skin.",
        items: [
          "Eczema and dry, itchy skin",
          "Hives and skin allergies",
          "Fungal skin infections",
          "Genital skin conditions",
        ],
      },
    ],
  },
  adolescent: {
    heading: ["Teen health care for every", "stage"],
    question: "What matters most to you right now?",
    groups: [
      {
        id: "periods",
        doctor: { bookingId: 1, name: "Dr. Surbhi Sinha", role: "Gynaecologist and fertility specialist" },
        title: "Periods and puberty",
        summary: "Irregular or painful periods, puberty, PCOS and PCOD",
        headline: ["A first gynaecology visit,", "without the fear."],
        body: "A gentle conversation first. No internal examination is needed for most first visits.",
        items: [
          "Irregular or missed periods",
          "Heavy or painful periods",
          "Early or late puberty",
          "Polycystic ovary syndrome (PCOS, also called PCOD)",
        ],
      },
      {
        id: "body",
        doctor: { bookingId: 8, name: "Dr. Nivetha", role: "Dermatologist" },
        title: "Skin, weight and thyroid",
        summary: "Acne, eating concerns, thyroid, sleep",
        headline: ["Support for a", "changing body."],
        body: "Acne, weight, thyroid and sleep, looked at together by doctors who work with teenagers.",
        items: [
          "Acne and skin changes",
          "Eating concerns and nutrition",
          "Thyroid problems",
          "Sleep problems",
        ],
      },
      {
        id: "private",
        doctor: { bookingId: 12, name: "Jigyasa Thakur", role: "Consultant psychologist" },
        title: "Feelings and private questions",
        summary: "Anxiety, sexual health questions, discharge, HPV",
        headline: ["Questions you can ask", "in confidence."],
        body: "A safe space for mood, sexual health and consent, and advice on cervical cancer prevention.",
        items: [
          "Anxiety, low mood and stress",
          "Sexual health and consent questions",
          "Vaginal discharge and infections",
          "Cervical cancer prevention advice",
        ],
      },
    ],
  },
  healthCheck: {
    heading: ["Preventive care for every", "stage"],
    question: "What matters most to you right now?",
    groups: [
      {
        id: "pap",
        doctor: { bookingId: 1, name: "Dr. Surbhi Sinha", role: "Gynaecologist and fertility specialist" },
        title: "Pap smear and HPV test",
        summary: "Cervical screening, HPV testing, prevention advice",
        headline: ["The five-minute test that", "checks early."],
        body: "A Pap smear and, when your doctor advises it, an HPV test, explained before and after.",
        items: [
          "Pap smear (cervical cytology)",
          "HPV test when advised by your doctor",
          "Cervical cancer screening advice",
        ],
      },
      {
        id: "annual",
        doctor: { bookingId: 2, name: "Dr. Smitha A.P", role: "High-risk obstetrician" },
        title: "Annual gynaecology check-up",
        summary: "Consultation, breast exam, cycle review, scan if needed",
        headline: ["One unhurried visit,", "once a year."],
        body: "A full review of your cycle, breast health and pelvic health, with an examination only when it helps.",
        items: [
          "Annual gynaecology consultation",
          "Breast health awareness and clinical breast exam",
          "Menstrual cycle and discharge review",
          "Pelvic examination only when clinically helpful",
          "Pelvic ultrasound if clinically indicated",
        ],
      },
      {
        id: "tests",
        doctor: { bookingId: 14, name: "Dr. Isha Shetty", role: "Gynaecologist" },
        title: "Blood tests and life stages",
        summary: "Thyroid, iron, vitamin D, pre-pregnancy, perimenopause",
        headline: ["Checks matched to", "your stage of life."],
        body: "Blood tests only where they are indicated, and baseline reviews before pregnancy or as perimenopause begins.",
        items: [
          "Hormone and thyroid checks where indicated",
          "Iron, vitamin D and blood sugar checks where needed",
          "Pre-pregnancy readiness check",
          "Perimenopause baseline review",
        ],
      },
    ],
  },
} as const satisfies Record<string, ServiceConcerns>;
