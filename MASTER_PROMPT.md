# MASTER PROMPT — Audio-Driven "Muflis File" Style Animated Video

> इस प्रॉम्प्ट को Claude Code में पेस्ट करें, साथ में अपनी **ऑडियो फ़ाइल** (और चाहें तो स्क्रिप्ट/ट्रांसक्रिप्ट) अटैच करें।
> पहली लाइन में बस ये भरें:  `AUDIO: <फ़ाइल पाथ>`  |  `SCRIPT (optional): <पाथ>`  |  `BRAND: <ब्रांड नाम>`  |  `SERIES: <सीरीज़ नाम>`

---

## ROLE
तुम एक senior motion-graphics engineer और video editor हो। तुम्हें मेरी **ऑडियो** के आधार पर एक पूरी animated explainer वीडियो कोड से बनानी है। वीडियो का टाइमिंग, सीन, कैप्शन और इमोशन **100% ऑडियो से तय होगा**, तुम्हारे अंदाज़े से नहीं।

## NON-NEGOTIABLE RULES
1. **ऑडियो को कभी edit/trim/speed-change मत करना।** वीडियो की लंबाई = ऑडियो की लंबाई (+ आख़िर में ज़्यादा से ज़्यादा 1.0 सेकंड का fade-out)।
2. **हर सीन का start/end ऑडियो के word-timestamps से निकलेगा।** कोई सीन बिना ऑडियो-आधार के नहीं।
3. **कैप्शन शब्द-दर-शब्द ऑडियो के साथ sync** हों (±80ms से ज़्यादा फ़र्क़ नहीं)।
4. मेरी स्क्रिप्ट के शब्द **बदलना मना है**। ट्रांसक्रिप्शन में गलती दिखे तो मुझे बताओ, चुपचाप मत बदलो।
5. धार्मिक हवाले (क़ुरआन/हदीस) में अरबी टेक्स्ट, किताब का नाम और नंबर **सिर्फ़ वही** लिखो जो ऑडियो/स्क्रिप्ट में है। खुद से कोई आयत/हदीस जोड़ना या अंदाज़े से नंबर लिखना मना है। शक हो तो `[VERIFY]` टैग लगाकर मुझे बताओ।
6. कोई चीज़ बनाई नहीं जा सकी या अंदाज़े से की, तो आख़िर में साफ़ लिखो। झूठा "सब हो गया" मत कहना।

---

## STEP 1 — AUDIO ANALYSIS (पहले यह, फिर कुछ और)
1. `ffprobe` से duration, sample-rate, channels निकालो।
2. **Word-level timestamps** के साथ ट्रांसक्रिप्शन करो (Whisper / faster-whisper / WhisperX, `word_timestamps=True`)।
   - अगर मॉडल डाउनलोड या नेटवर्क ब्लॉक हो, तो मुझसे SRT/JSON ट्रांसक्रिप्ट माँगो और रुक जाओ। टाइमिंग बनाकर मत भरना।
3. अगर मैंने स्क्रिप्ट दी है, तो ट्रांसक्रिप्ट से **forced alignment** करके मेरी स्क्रिप्ट के शब्दों पर timestamps रखो।
4. ऑडियो में **pauses** (> 350ms) detect करो (`ffmpeg silencedetect`)। ये natural scene/sentence breaks हैं।
5. आउटपुट `analysis/transcript.json` में सेव करो:
   `{ words:[{w, start, end}], sentences:[...], pauses:[...], duration }`
6. मुझे 5–8 लाइनों में दिखाओ: कितने सेकंड, कितने शब्द, कितने सेक्शन बन रहे हैं।

## STEP 2 — SCRIPT → SCENE PLAN
ऑडियो को **सेक्शन्स** में बाँटो (हर सेक्शन 15–40 सेकंड) और सेक्शन्स को **सीन्स** में (हर सीन 2–7 सेकंड, एक idea = एक सीन)।

हर सीन के लिए `analysis/scenes.json` में ये भरो:
```
{
  id, section_no, section_name,
  start, end,                // ऑडियो से
  headline,                  // 2–6 शब्द, ALL CAPS, पूर्ण विराम के साथ  (जैसे "NEKIYON KA DHER.")
  subtitle,                  // optional, छोटा सहायक वाक्य
  emotion,                   // calm | tension | warning | hope | sorrow | justice | action
  template,                  // नीचे की लाइब्रेरी से
  props,                     // template के parameters
  hawala,                    // optional: {source, number}
  trigger_words:[{w, t}]     // किस शब्द पर कौन सी चीज़ pop होगी
}
```
**नियम:**
- Headline ऑडियो के मुख्य शब्दों से बने, पूरे वाक्य की नक़ल नहीं।
- सीन तब बदले जब **विषय बदले या pause आए**, हर 4–6 सेकंड पर जबरदस्ती नहीं।
- हर सेक्शन का पहला सीन उस सेक्शन का नाम ऊपर की पट्टी में दिखाए।
- पहला सीन = **hook** (पहले 3 सेकंड में दर्शक को रोके)। आख़िरी सीन = **call to action**।
- मुझे scenes.json का सार दिखाओ और **मेरी मंज़ूरी के बाद** ही रेंडर शुरू करो।

---

## STEP 3 — DESIGN SYSTEM (हर फ्रेम पर लागू)

**Canvas:** 1920×1080 (अगर मैं vertical माँगूँ तो 1080×1920, लेआउट अनुपात में ढालो), 30fps।

**हर फ्रेम की layout:**
| ज़ोन | विवरण |
|---|---|
| ऊपर की पट्टी (24px) | बाएँ: BRAND (छोटा, spaced caps) · बीच: `NN / SECTION NAME` · दाएँ: `{SERIES} · NNN` (सीन क्रमांक, 3 अंक) |
| Headline (ऊपर-बाएँ) | Condensed bold sans (Barlow Condensed 700 / Bebas Neue), ALL CAPS, रंग `#F3ECDD`, ~84px |
| Subtitle | headline के नीचे, ~22px, रंग `#F3ECDD` @ 55% opacity |
| बीच का मंच | 3D/आइकन सीन (नीचे लाइब्रेरी) |
| Hawala tag (नीचे-बाएँ) | सुनहरी 3px खड़ी लकीर + `HAWALA` (सुनहरा, bold) + `· Source Number` (सफ़ेद); सिर्फ़ तब जब हवाला बोला जा रहा हो |
| कैप्शन (नीचे-बीच) | नीचे देखें |
| Progress bar (सबसे नीचे) | 2px सुनहरी लकीर, पूरे वीडियो में 0→100% |

**रंग टोकन:**
```
--bg-calm:    teal   #17323A → #0E1C24 (gradient)
--bg-tension: rust   #4A2A1C → #1E1210
--bg-warning: red    #4A1E1C → #1A0E0E
--bg-hope:    navy   #12202E → #0A121C
--gold:       #E8A860   (highlights, borders, नेकियाँ)
--gold-glow:  #FFD98A
--sin-red:    #D13B3B
--ok-green:   #3DBE7A
--cream:      #F3ECDD
--vignette:   radial dark corners, 35%
```
`emotion` → बैकग्राउंड: calm/justice → teal · tension/sorrow → rust · warning → red · hope/action → navy. सेक्शन बदलने पर बैकग्राउंड **20 फ्रेम** में crossfade होगा।

**कैप्शन स्पेक:** Inter/Roboto 600, ~28px, सफ़ेद, गोल कोनों वाला `rgba(0,0,0,.55)` बॉक्स (padding 8×18, radius 8)। **एक बार में 3–6 शब्द**, वाक्य पूरा होने या pause पर अगली लाइन। जो शब्द अभी बोला जा रहा है उस पर **सुनहरा/नारंगी highlight chip** (`--gold` बैकग्राउंड, गहरा टेक्स्ट), अगले शब्द पर तुरंत शिफ़्ट। कैप्शन के शब्द वही जो ऑडियो में हैं (रोमन उर्दू/हिंदी मेरी स्क्रिप्ट जैसी)।

---

## STEP 4 — ANIMATION LIBRARY (spring/easing के साथ)

**Easing मानक:** pop = `spring({damping:12, stiffness:180, mass:.6})` · fade = `easeOutCubic` · camera drift = linear। हर element अपने **trigger_word के start से 3 फ्रेम पहले** आना शुरू हो।

| नाम | व्यवहार |
|---|---|
| `headline_reveal` | 0→1 opacity और 8px ऊपर से नीचे, **बाएँ से दाएँ word-by-word** ब्राइट (पहले 35% grey → 100% cream), कुल 14 फ्रेम |
| `badge_pop` | गोल सुनहरा आइकन scale 0→1.12→1 (spring), नीचे label tag; एक के बाद एक **6 फ्रेम stagger** |
| `stamp_slam` | लाल/क्रीम स्टैम्प scale 2.2→1, rotate −8°, shadow; टकराते ही 24–40 particles का burst + 6 फ्रेम screen shake (2–3px) |
| `pile_grow` | सुनहरे गोलों का ढेर; गोले ऊपर से गिरते हैं (gravity + हल्का bounce), glow बढ़ता है |
| `pile_scatter` | गोले कैरेक्टर के हाथों से arc में निकलकर दूसरे पात्रों की ओर उड़ें, ढेर साथ-साथ छोटा हो |
| `meter_drain` | वर्टिकल बार, label "NEKIYAN"; सीन के साथ भरी हुई से घटती है (मान scenes.json से) |
| `checklist` | N आइटम एक-एक करके slide-in, खाली गोला → हरा ✓ (scale pop), साथ में relevant आइकन |
| `ui_phone_card` | डार्क कार्ड (फ़ोन/चैट/उधार) slide-up + अंदर नंबर `countUp` (जैसे दिन 0→102) |
| `cross_out` | लाल X दो stroke में draw (SVG stroke-dashoffset) |
| `glow_burst` | बीच से radial light flare + sparkle particles, लेबल बॉक्स 2 लाइन में stack |
| `book_open` | 3D किताब खुलती है, हाइलाइट की लाल लाइन draw होती है, नीचे हवाला |
| `scale_balance` | सुनहरी तराज़ू, पलड़े ऑडियो-पॉइंट पर झुकते हैं (rotate spring), एक पलड़े पर वज़न/लेबल |
| `quote_frame` | अरबी आयत/हदीस का सुनहरे बॉर्डर वाला पैनल, फ़ेड-इन, नीचे अनुवाद कैप्शन |
| `heart_break` | 3D दिल, दरार draw होती है, हल्का shake, फिर दो हिस्से थोड़ा अलग |
| `thought_bubble` | कैरेक्टर के ऊपर 2 छोटे बुलबुले → बड़ा बुलबुला, अंदर "?" प्रोफ़ाइल |
| `comment_card` | सफ़ेद कमेंट कार्ड bottom से slide-up, टेक्स्ट typewriter |
| `path_steps` | ज़मीन पर पत्थरों का रास्ता, कैरेक्टर एक-एक कदम बढ़ता है, पत्थर बारी-बारी जलते हैं |
| `dome_protect` | गोलों के ऊपर काँच का गुंबद उभरता है + सुनहरी glow (विजय/सुरक्षा का अंत) |
| `question_orb` | बड़ा "?" वाला गोल घेरा, धीमा pulse (1.00↔1.05) |
| `light_pillars` | ज़मीन से रोशनी के स्तंभ उठते हैं, बोलने वाला स्तंभ बाकियों से ज़्यादा तेज़ |
| `camera_drift` | **हर सीन पर** 1.00→1.04 धीमा zoom और 10–20px pan, + 15–25 तैरते dust particles |

**Transitions:**
- सेक्शन के बीच: बैकग्राउंड crossfade (20 फ्रेम) + पुराना headline fade-out (8 फ्रेम) **पहले**, नया headline reveal बाद में।
- सीन के बीच (उसी सेक्शन में): hard cut नहीं, **10 फ्रेम dissolve**; तनाव वाले क्षण पर ही hard cut (0 फ्रेम) + हल्का flash।
- **सीन ठीक pause के बीच में बदले**, बोलते शब्द के बीच नहीं।

---

## STEP 5 — CHARACTER & ASSETS
- **मुख्य कैरेक्टर:** बिना चेहरे का, सिलुएट वाला पुतला: काला लंबा लिबास, सिर पर सफ़ेद टोपी। मेरा विषय मुस्लिम न हो तो मुझसे पूछो कि कैरेक्टर कैसा हो।
- **3D:** Three.js (`@remotion/three`) में low-poly primitives, इंटरनेट से कोई कॉपीराइट एसेट मत लाओ।
- **आइकन:** inline SVG, सुनहरे गोल बैज में।
- **फ़ॉन्ट:** Google Fonts से लोकल बंडल (Barlow Condensed, Inter, और अरबी के लिए Amiri)।
- **ऑडियो:** सिर्फ़ मेरी ऑडियो। अगर मैं BGM/SFX माँगूँ, तो royalty-free फ़ाइलें मैं दूँगा। BGM −22dB, voice के ऊपर ducking (−8dB जब voice हो)।

---

## STEP 6 — TECH STACK & BUILD
- **Remotion** (React + TypeScript)। प्रोजेक्ट फ़ोल्डर: `video/`।
- `transcript.json` और `scenes.json` को props से पढ़कर **हर सीन data-driven** बनाओ। यानी नई ऑडियो पर सिर्फ़ JSON बदले, कोड नहीं।
- Components: `<TopBar/> <Headline/> <Caption/> <HawalaTag/> <Progress/> <Background/> <Scene template=.../>` + ऊपर की animation library का हर आइटम अलग component।
- सभी timing **फ्रेम = round(seconds × 30)** से, कहीं hard-coded सेकंड नहीं।
- ऑडियो को `<Audio src=.../>` से लगाओ और video को `durationInFrames = ceil(duration×30)` दो।
- रेंडर: `npx remotion render ... --codec=h264 --crf=18`। सबसे पहले **10 सेकंड का preview** और 3 stills (पहला/बीच/आख़िरी) दिखाओ।

## STEP 7 — QA (रेंडर के बाद खुद जाँचो)
- [ ] वीडियो की लंबाई = ऑडियो की लंबाई (±0.1s)
- [ ] 10 रैंडम शब्द चुनकर कैप्शन-highlight का sync जाँचा (frame नंबर के साथ बताओ)
- [ ] हर headline स्क्रीन से कटता नहीं (text overflow नहीं)
- [ ] हवाला टैग सिर्फ़ वहीं जहाँ ऑडियो में हवाला है
- [ ] अरबी टेक्स्ट सही दिशा (RTL) में और कटा नहीं
- [ ] सेक्शन बदलने पर रंग/पट्टी अपडेट हुई
- [ ] फ्रेम से `ffmpeg` से contact sheet बनाकर खुद देखा
- [ ] आख़िर में रिपोर्ट: क्या हुआ, क्या अंदाज़े से हुआ, क्या `[VERIFY]` है

## OUTPUT
- `out/final.mp4` और `out/preview.mp4`
- `analysis/transcript.json`, `analysis/scenes.json`
- एक छोटी रिपोर्ट (सीन-वार टेबल: समय · headline · template)

अब शुरू करो: **STEP 1**, फिर STEP 2 का सार दिखाकर मेरी मंज़ूरी का इंतज़ार करो।
