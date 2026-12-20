# Kkutu Word Helper

Chrome extension (MV3). Reads the required chain letter from the Kkutu game screen (`.jjo-display`) and lists usable words.

## Install
1. Open `chrome://extensions`, enable Developer mode.
2. Load unpacked -> select this folder.
3. Open https://kkutu.io/ and join a game.

## Layout
The main view is compact: the required letter, mission/shield/lock chips, a sort box and the word list. Everything else (mode, length, ends-with, rules, Pick letter, word lists) is behind the single gear button. Notices and errors appear as a short message under the header.

## Features
- Auto-detects the current letter (`.jjo-display` or kkutu.kr `div.mx-auto`); manual letter box overrides it.
- If the detected letter is wrong: click **Pick**, then click the required letter on the game screen. The selector is saved in localStorage.
- Wrong word typed: if the letter spot shows anything other than `X` / `X (Y)` / one English letter (e.g. your mistyped word), the helper keeps the current list until the real letter returns.
- Initial-sound rule (두음법칙): 리->이, 라->나, 녀->여 etc.
- Sort (default: longest): 긴 순, 짧은 순, 방어단어 적은 순 (fewest follow-up words), 가나다순.
- Filters: min length, "ends with".
- Used words are read from the game's word history (items like `#2 태안-반도`, every non-letter mark such as `-` and `^` removed) and hidden automatically. When the history empties (new round) they are shown again. Used words are accumulated over the round, so they stay hidden even if the visible history window slides.
- Locked letters (round badges with a lock icon, e.g. 구 듈 득) are read from the page. Words containing any of them are hidden, and killer-word detection ignores follow-up words that contain them. Shown as `Locked letters:` in the panel.
- **Missions (추가 점수):** bonus missions shown in the game (e.g. `ㄷ 쓰기 +3`, `5글자 이상 낱말 +3`, `쌍자음 쓰기 +2`) are read from the page. Words that satisfy them get a blue `+N` badge (sum of bonuses) and are listed first (the "Mission words first" checkbox is in the main view, on by default; the chosen sort applies inside each bonus level). Supported: `X 쓰기` (jamo, syllable, English letter, 쌍자음), `N글자 이상/이하/낱말` `같은 글자가 연속된 낱말` (a letter repeated back to back, e.g. 설설) and `같은 글자로 끝내기` (word ends with the letter it starts with, or with the required letter). Other mission texts are shown as `(unsupported)` and ignored. Every mission counts, whatever its opacity. Jamo are matched as written (initial/vowel/final), compound vowels/finals are not split.
- **~하다 words** are hidden by default because the game rejects most of them (also excluded from killer-word detection). Untick "Hide ~하다 words" to show them.
- Click a word: copy + fill the game input. Right-click: mark as used.

## Modes
- **English 끝말잇기:** when the required letter is an English letter (e.g. `s`), words come from the built-in common English list (`words-en.txt`, 58k words: ENABLE spelling dictionary words that are also frequent in English subtitle data). Settings > Word lists > "English: add rare words (large)" also loads the old 370k list (`words-en-full.txt`, from dwyl/english-words).
- **단어 대결 (Korean/English topic battle):** the game gives a topic, not a letter. The helper reads the room's topic/pack name and lists words from your imported lists whose name equals that topic (e.g. file `이온.txt`, `body.txt`). Mode select: Auto (topic when no letter is found and a topic is shown), Chain, Topic. Once a topic is seen it stays sticky: the shown word changing at the letter spot (or other text) does not drop the topic; it is cleared only after the history stays empty with a letter-like spot for 3 ticks. Mode: Topic ignores the on-screen letter entirely. The topic may be shown in parentheses at the letter spot, e.g. `(자연)`; it is read as topic `자연`. A list matches when the names are equal ignoring spaces/parentheses, or the list name equals the text inside the room pack's parentheses (`산(화학)` ~ list `화학`). The built-in dictionaries have no topics, so topic lists must be imported by you.

## Killer words and shield
- A killer word (한방 단어) is one that no other word can follow. These rows get a red `KILL` badge.
- When a shield icon (`svg.lucide-diamond-minus`) is on the page, killer words are hidden ("Shield ON"). Untick "Hide killer words when shield" to keep them. "Force shield" turns the behavior on by hand.

## Built-in topic lists (단어 대결)
`topics.json` holds ~44 hand-made topic lists (about 4,000 Korean and 1,300 English words). It covers all 18 base topics of the game (일반, 역사, 인명, 종교, 식물, 의학, 화학, 동물, 법률, 지명, 경제, 예체, 물리, 공학, 자연, 군사, 수학, 인문) plus 곤충, 조류, 어류, 꽃, 나무, 과일, 채소, 음식, 인체, 질병, 원소 이름, 이온, 천문, 컴퓨터, 직업, 스포츠, 악기, 색깔, 나라, 교통, 옷, 가구, 학교, 날씨, 감정, 광물.
- When the room topic (e.g. `(자연)`, a room pack name) matches a list's name or alias, its words are shown in topic mode. Settings > Word lists > "Built-in topic lists" turns this on/off and shows which lists are in use.
- "Topic words" (Search settings): Auto follows the language of the words already played, or force Korean/English/Both.
- The lists are small and not the game's own data. Use the red x to ban rejected words and "Add a word" for missing ones. Not included: 속담 (full sentences) and 한국 대중음악.
- Edit/extend: change `tools/topics_a.py` ... `topics_d.py` (name -> aliases, Korean words, English words) and run `python3 tools/build_topics.py`.

## Word lists (per site)
Click **Word lists** in the panel. Settings are stored per site (kkutu.io and kkutu.kr are separate).
- **Base dictionary** checkbox: turn the built-in 363k-word list on/off.
- **Import .txt**: add your own list (one word per line), e.g. kkutu.kr special 낱말집 words. Each list can be toggled or deleted.
- **Auto** (default on): the panel reads the room's 낱말집 names (e.g. 속담, 이온) from the page. Imported lists named exactly like a room pack (file `속담.txt` -> list `속담`) are used only while that pack is active; other lists are ignored until you turn Auto off.
- **Fixing dictionary differences:** the base list is a general dictionary, not the game's.
  - Game rejected a word: click the red x on that row -> banned for good (per site). Click "Banned words" in Word lists to clear.
  - Game accepts a word that is missing: type it in "add a word the game accepts" -> saved in "My words" (always active).
  - Use the "max" length box to hide very long entries the game rarely accepts.
- Tip: untick Base dictionary to see only the words from your lists.

## Files
- `manifest.json` - extension config, target sites.
- `content.js` - screen reading, word index, panel (Shadow DOM, CSS embedded).
- `topics.json` - built-in topic lists (generated by `tools/build_topics.py`).
- `words-en.txt` - 58k common English words (a-z, 2+ letters).
- `words-en-full.txt` - 370k English words incl. rare ones (optional).
- `words.txt` - 363k Korean words (2+ syllables, Hangul only) from acidsound/korean_wordlist.

## Notes
- Word list is a general dictionary, not Kkutu's own DB; some words may be rejected in game.
- If the site changes its DOM, edit `readChar()` in `content.js`.

## Tampermonkey
Alternative to the extension: install `kkutu-helper.user.js`
(open its Raw view on GitHub, Tampermonkey shows an install page).
On first run it downloads `words.txt` from this repo and caches it with `GM_setValue`.

## Troubleshooting
- The panel header shows the version (e.g. `v1.7.2`). If it is older, update the script/extension.
- The line under the header shows errors; "Indexed words" shows how many words loaded. 0 or "list not loaded" means the word list download failed.
- Tampermonkey: if a bad list was cached, it is re-downloaded automatically. To force it, reinstall the script or clear its storage.

## Auto-typer (local mock game only)
For testing the helper's ranking and duplicate filtering without a live server. It is NOT part of the extension or userscript and refuses to run unless the page sets `window.__KH_MOCK`.
1. In the repo folder run `python3 -m http.server 8765`.
2. Open `http://localhost:8765/tools/mock-game.html` in Chrome with the extension loaded, or use the page as-is (it loads `content.js` itself).
3. Tick "Auto-type" (bottom-left) and set CPM (keystrokes per minute). It types the helper's top-ranked word (missions first, used words excluded, current sort) and presses Enter each turn; a scripted opponent replies.
Files: `tools/mock-game.html`, `tools/autotype.js`.
