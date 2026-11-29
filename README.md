# Urai (உரை) — Speak the visit. We'll write it.

**🔗 Live demo: https://ashmitamanikandan-sys.github.io/Urai/**  
**🎥 Demo video: [YouTube link — to be added]**  
**📑 Pitch deck: [to be added]**

Urai is a voice-first digital notebook for India's ASHA community health workers. Workers speak each home visit naturally in their own language; Urai extracts every clinical detail into a structured card, reads it back aloud, saves on a spoken "yes", flags danger signs, and updates who is due next.

![Urai Home and Visit Card](docs/screenshots/visit-card.png)

<details>
<summary>More screenshots (Home &amp; Monthly Register)</summary>

| Home | Register |
| --- | --- |
| ![Urai Home](docs/screenshots/home.png) | ![Urai Register](docs/screenshots/register.png) |

</details>

## The Problem

India's **10.4 lakh ASHA workers** go door to door caring for pregnant mothers, newborns, and families. Today they write every visit by hand into paper registers during the home visit, and then re-enter the same data later into government portals. Hand-writing slows down care and makes tracking high-risk pregnancies and overdue follow-ups difficult.

## How It Works

1. **Tap the mic** — Tap the large green **Speak your visit** button.
2. **Speak naturally** — Speak the whole visit with natural pauses; continuous capture listens across pauses until 2.5 seconds of silence or **Done**.
3. **Understand** — Urai normalises numbers, translates non-English speech to English when needed, and extracts all fields into the visit card.
4. **Read back** — Urai speaks back the filled record aloud (`"Is this correct?"`).
5. **"Yes" saves** — Say `"yes"` (or `"aamaa"`, `"haan"`, or tap **Yes, save**) to save to **Today's visits**, update the **Patients** timeline and **Register**, and clear the patient from **Due today**.

## Features

- **Multi-field capture from one sentence:** Extracts patient name, visit type, pregnancy month, BP, weight, medicines, vaccines, symptoms, and next visit date in one go.
- **13 Indian languages:** Supports English (India), Tamil, Hindi, Telugu, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, Assamese, and Urdu.
- **Spoken read-back:** Reads the record back in the selected language (with seamless `en-IN` voice fallback if a device voice is unavailable).
- **Smart checks:** Asks only when the name is missing, a numeric reading is out of range (e.g., BP `1300/90`), a new patient is spoken, or multiple patient names fuzzy-match (with on-screen input fallback after two failed voice attempts).
- **Danger-sign alerts:** Flags high BP in pregnancy (`>= 140` systolic or `> 90` diastolic) and danger symptoms (Bleeding, Fits, Swelling, Fever, Severe headache, Blurred vision) with a red banner and spoken warning.
- **Due-today list:** Highlights overdue follow-ups and lets workers start a pre-selected visit in one tap.
- **Patient timeline:** Vertical history of every visit per patient.
- **Register & CSV export:** Monthly register table with one-click download (`urai-register-YYYY-MM.csv`).
- **Works offline for parsing:** Rule-based multi-script parser and number normaliser run locally even without internet.
- **Debug panel (`🔧`):** Built-in footer test panel to inspect raw alternatives, pre-normalised text, translation output, and merged JSON, or run typed test sentences through the full flow.

## Try It in 30 Seconds

1. Open the live link in **Google Chrome**: https://ashmitamanikandan-sys.github.io/Urai/
2. Allow **microphone access** when prompted.
3. Tap the green mic button and say:  
   `"Selvi, eighth month, BP 130 by 90, iron tablets given, next visit Tuesday"`
4. Listen to the read-back and say **"yes"** to save.  
   *(No mic handy? Tap **Try a sample** to run the same end-to-end flow immediately.)*

## Run Locally with Docker Compose

```bash
git clone https://github.com/ashmitamanikandan-sys/Urai.git
cd Urai
docker compose up --build
# open http://localhost:8080 in Google Chrome
```

### Without Docker

Serve the root folder with any static HTTP server (required for Chrome microphone access on `localhost`):

```bash
npx serve .
```

## Languages

| Language | Code | Language | Code |
| --- | --- | --- | --- |
| English (India) | `en-IN` | বাংলা Bengali | `bn-IN` |
| தமிழ் Tamil | `ta-IN` | ગુજરાતી Gujarati | `gu-IN` |
| हिन्दी Hindi | `hi-IN` | ਪੰਜਾਬੀ Punjabi | `pa-IN` |
| తెలుగు Telugu | `te-IN` | ଓଡ଼ିଆ Odia | `or-IN` |
| ಕನ್ನಡ Kannada | `kn-IN` | অসমীয়া Assamese | `as-IN` |
| മലയാളം Malayalam | `ml-IN` | اردو Urdu | `ur-IN` |
| मराठी Marathi | `mr-IN` | | |

> **Tip:** **English (India)** (`en-IN`) works best for mixed Tamil-English speech (e.g., `"Muthulakshmi 5 month TT injection pottachu"`).

## Tech Stack

- **Frontend:** Plain HTML5, CSS3, and vanilla JavaScript (zero build step, zero frameworks)
- **Speech-to-Text:** Browser built-in Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`)
- **Text-to-Speech:** Browser built-in `speechSynthesis` (`SpeechSynthesisUtterance`)
- **Translation:** Chrome on-device `Translator` API with free MyMemory endpoint fallback and offline rule fallback
- **Extraction:** Rule-based multilingual parser & normaliser in `app.js`
- **Storage:** Browser `localStorage` (`urai_data_v1`)
- **Hosting & Packaging:** `nginx:alpine` + Docker Compose (`8080:80`) and GitHub Pages

## Third-Party Dependencies and Risks

| Dependency | Cost &amp; Terms | Known Risks / Limitations |
| --- | --- | --- |
| Web Speech API (`SpeechRecognition`) | Free (browser built-in) | Chrome-only; requires internet connectivity and HTTPS/`localhost` |
| Device Voices (`speechSynthesis`) | Free (OS/browser built-in) | Not every Indian language voice is pre-installed on every phone; Urai falls back to `en-IN` |
| Chrome On-Device `Translator` API | Free (browser built-in) | Available only on newer desktop Chrome versions |
| MyMemory Translation Endpoint | Free, no account required | Public daily rate limit; Urai silently falls back to offline native rules if unavailable |
| Future Paid Speech APIs (optional next step) | Per-minute usage cost | Would require backend proxy if adopted later |

## Privacy

All patient and visit data stays locally in the worker's browser (`localStorage`). There is no backend server, no user accounts, and no credentials stored anywhere in the app.

## Limitations and Next Steps

- **Offline audio queue:** Queue recorded voice clips locally when mobile connectivity drops in remote villages.
- **Government system sync:** Direct sync with state/national health portals (RCH / HMIS) from validated visit records.
- **AI understanding for free-form speech:** Compact multilingual extraction models for conversational sentences in every dialect.
- **Field pilot:** Pilot testing with **50 ASHA workers** to refine local medical phrasing and workflows.

---

**Built by:** Ashmita Manikandan, for **Build for Bharat (Scaler × Wispr Flow)**.
