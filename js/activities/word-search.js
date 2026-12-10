/*
 * 활동: 단어찾기 활동지 만들기
 * 주제와 단어를 넣으면 격자에 단어를 숨긴 A4 활동지(+정답지)를 만들어 인쇄합니다.
 */
(function () {
  // 빈칸을 채울 때 쓰는 자주 쓰는 글자들
  const FILLER = ('가나다라마바사아자차카타파하거너더러머버서어저처커터퍼허고노도로모보소오조초코토포호' +
    '구누두루무부수우주추쿠투푸후그느드르므브스으즈츠크트프흐기니디리미비시이지치키티피히' +
    '개내대래매배새애재채해게네데레메베세에제체헤강낭당랑망방상앙장창탕항건넌던런먼번선언전천헌' +
    '곤논돈론몬본손온존촌혼군눈둔문분순운준춘훈길날달말발살알잘감남담람맘밤삼암잠참탐함금음' +
    '명성정영경청형동공종중숭송봉몽옹골놀돌롤몰볼솔올졸촐톨폴홀').split('');

  const DIRS = {
    right: [0, 1], down: [1, 0], diagDown: [1, 1], diagUp: [-1, 1],
    left: [0, -1], up: [-1, 0], diagDownRev: [-1, -1], diagUpRev: [1, -1]
  };

  const LEVELS = {
    easy:   { label: '쉬움 (가로·세로)', dirs: ['right', 'down'] },
    normal: { label: '보통 (+대각선)', dirs: ['right', 'down', 'diagDown', 'diagUp'] },
    hard:   { label: '어려움 (+거꾸로)', dirs: Object.keys(DIRS) }
  };

  const DEFAULTS = {
    title: '단어 찾기 게임',
    topic: '과일',
    words: (window.WORD_BANK && window.WORD_BANK['과일'] || []).slice(0, 12).join(', '),
    cols: 10, rows: 11,
    level: 'easy',
    fill: 'random',          // random | blank
    showHint: true,
    hintTitle: '힌트!',
    sentence: '',
    answerKey: true
  };

  const rand = n => Math.floor(Math.random() * n);
  const shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = rand(i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };

  // 단어 정리: 띄어쓰기 제거, 기호 제거, 중복 제거
  function parseWords(text) {
    const seen = new Set();
    return String(text).split(/[,\n、·/]+/)
      .map(w => w.replace(/\s+/g, '').replace(/[^0-9A-Za-z가-힣]/g, ''))
      .filter(w => w.length >= 1 && !seen.has(w) && seen.add(w));
  }

  function chars(w) { return Array.from(w); }

  // 한 번 배치 시도
  function tryPlace(words, rows, cols, dirKeys) {
    const grid = Array.from({ length: rows }, () => Array(cols).fill(null));
    const placed = [];
    const failed = [];
    const sorted = [...words].sort((a, b) => chars(b).length - chars(a).length);

    for (const word of sorted) {
      const letters = chars(word);
      const candidates = [];
      for (const key of dirKeys) {
        const [dr, dc] = DIRS[key];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const er = r + dr * (letters.length - 1);
            const ec = c + dc * (letters.length - 1);
            if (er < 0 || er >= rows || ec < 0 || ec >= cols) continue;
            let ok = true, overlap = 0;
            for (let i = 0; i < letters.length; i++) {
              const cell = grid[r + dr * i][c + dc * i];
              if (cell !== null && cell !== letters[i]) { ok = false; break; }
              if (cell === letters[i]) overlap++;
            }
            if (ok && overlap < letters.length) candidates.push({ r, c, dr, dc, overlap });
          }
        }
      }
      if (!candidates.length) { failed.push(word); continue; }
      shuffle(candidates);
      // 겹치는 자리를 조금 더 선호 (격자를 더 촘촘하게)
      candidates.sort((a, b) => (b.overlap > 0) - (a.overlap > 0) || 0);
      const pick = Math.random() < 0.35 ? candidates[0] : candidates[rand(candidates.length)];
      const cells = [];
      for (let i = 0; i < letters.length; i++) {
        const rr = pick.r + pick.dr * i, cc = pick.c + pick.dc * i;
        grid[rr][cc] = letters[i];
        cells.push([rr, cc]);
      }
      placed.push({ word, cells });
    }
    return { grid, placed, failed };
  }

  function generate(opts) {
    const words = parseWords(opts.words);
    const maxLen = Math.max(opts.rows, opts.cols);
    const tooLong = words.filter(w => chars(w).length > maxLen);
    const usable = words.filter(w => chars(w).length <= maxLen);
    const dirKeys = LEVELS[opts.level].dirs;

    let best = null;
    for (let t = 0; t < 40; t++) {
      const res = tryPlace(usable, opts.rows, opts.cols, dirKeys);
      if (!best || res.failed.length < best.failed.length) best = res;
      if (!res.failed.length) break;
    }
    const grid = best.grid;

    // 숨은 문장: 빈칸 중 몇 칸을 골라 위→아래, 왼→오 순서로 글자를 넣고 굵은 테두리 표시
    const sentenceChars = chars(String(opts.sentence || '').replace(/[^0-9A-Za-z가-힣]/g, ''));
    const sentenceCells = new Set();
    let sentenceWarning = '';
    if (sentenceChars.length) {
      const empties = [];
      grid.forEach((row, r) => row.forEach((v, c) => { if (v === null) empties.push([r, c]); }));
      if (empties.length < sentenceChars.length) {
        sentenceWarning = `숨은 문장을 넣을 빈칸이 부족해요 (필요 ${sentenceChars.length}칸, 남은 칸 ${empties.length}칸). 단어 수를 줄이거나 격자를 키워 주세요.`;
      } else {
        const chosen = shuffle(empties).slice(0, sentenceChars.length)
          .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        chosen.forEach(([r, c], i) => { grid[r][c] = sentenceChars[i]; sentenceCells.add(r + ',' + c); });
      }
    }

    const answerCells = new Set();
    best.placed.forEach(p => p.cells.forEach(([r, c]) => answerCells.add(r + ',' + c)));

    const fillerGrid = grid.map(row => row.map(v => v === null ? (opts.fill === 'random' ? FILLER[rand(FILLER.length)] : '') : v));

    return {
      grid: fillerGrid, answerCells, sentenceCells,
      placedWords: best.placed.map(p => p.word),
      hintWords: shuffle(best.placed.map(p => p.word)),
      failed: best.failed, tooLong, sentenceWarning,
      sentenceText: String(opts.sentence || '').trim()
    };
  }

  // A4(가로 190mm × 세로 277mm 안쪽)에 맞게 칸 크기 계산
  function cellSizeMm(opts) {
    const headerMm = 32, hintMm = opts.showHint ? 34 : 6, sentenceMm = opts.sentence ? 18 : 0;
    const availH = 277 - headerMm - hintMm - sentenceMm - 8;
    return Math.min(19, 186 / opts.cols, availH / opts.rows);
  }

  function sheetHtml(opts, data, esc, isAnswer) {
    const size = cellSizeMm(opts);
    const rowsHtml = data.grid.map((row, r) => '<tr>' + row.map((ch, c) => {
      const key = r + ',' + c;
      const isWord = data.answerCells.has(key);
      const isSentence = data.sentenceCells.has(key);
      const show = isAnswer ? (isWord || isSentence ? ch : '') : ch;
      const cls = [isSentence ? 'ws-bold' : '', isAnswer && isWord ? 'ws-hit' : ''].join(' ').trim();
      return `<td class="${cls}">${esc(show)}</td>`;
    }).join('') + '</tr>').join('');

    const hintWords = data.hintWords;
    return `
      <div class="sheet" style="--cell:${size.toFixed(2)}mm">
        <div class="sheet__head">
          <div class="sheet__titlebox">${esc(opts.title || '단어 찾기 게임')}${isAnswer ? ' <span class="sheet__answer">정답</span>' : ''}</div>
          <div class="sheet__meta">
            <div>주제 : ${esc(opts.topic || '')}</div>
            <div class="sheet__name">이름 : <span></span></div>
          </div>
        </div>
        <table class="ws-grid"><tbody>${rowsHtml}</tbody></table>
        ${opts.sentence ? `
          <div class="sheet__sentence">
            <div class="sheet__sentence-q">굵은 테두리의 글자를 차례대로 읽어 문장을 완성하세요!</div>
            <div>문장 : <span class="line">${isAnswer ? esc(data.sentenceText) : ''}</span></div>
          </div>` : ''}
        ${opts.showHint ? `
          <div class="sheet__hint">
            <div class="sheet__hint-tag">${esc(opts.hintTitle || '힌트!')}</div>
            <div class="sheet__hint-words">${hintWords.map(w => `<span>${esc(w)}</span>`).join(', ')}</div>
          </div>` : ''}
      </div>`;
  }

  function aiPrompt(opts) {
    return `초등학교 1~5학년이 함께 있는 돌봄교실에서 '단어찾기' 활동지를 만들려고 해.\n` +
      `주제 '${opts.topic || '(주제)'}'와 관련된 단어 15개를 추천해 줘.\n` +
      `조건:\n- 아이들이 알 만한 쉬운 우리말 단어\n- 2~6글자, 띄어쓰기 없이\n- 다른 설명 없이 쉼표(,)로만 구분해서 한 줄로 답해 줘.`;
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (_) {}
      ta.remove(); return ok;
    }
  }

  function render(app, { storage, escapeHtml: esc }) {
    const opts = Object.assign({}, DEFAULTS, storage.get('word-search', {}));
    const topics = Object.keys(window.WORD_BANK || {});

    app.innerHTML = `
      <div class="ws-layout">
        <aside class="panel no-print">
          <a href="#/" class="back">← 놀이 목록</a>
          <h1 class="panel__title">🔎 단어찾기 활동지</h1>

          <label class="field">
            <span>① 주제</span>
            <input id="ws-topic" type="text" placeholder="예: 과일, 라면 이름, 우리 반 친구 이름">
          </label>

          <div class="field">
            <span>② 단어 <small>(쉼표나 줄바꿈으로 구분)</small></span>
            <div class="row">
              <select id="ws-bank"><option value="">📚 단어장에서 불러오기</option>${topics.map(t => `<option>${esc(t)}</option>`).join('')}</select>
              <button id="ws-ai" class="btn btn--ghost" type="button" title="AI에게 붙여넣을 질문을 복사합니다">🤖 AI 질문 복사</button>
            </div>
            <textarea id="ws-words" rows="5"></textarea>
            <small id="ws-count" class="muted"></small>
            <small id="ws-ai-msg" class="ok"></small>
          </div>

          <div class="field">
            <span>③ 난이도</span>
            <div class="seg" id="ws-level">
              ${Object.entries(LEVELS).map(([k, v]) => `<label><input type="radio" name="level" value="${k}"><span>${v.label}</span></label>`).join('')}
            </div>
          </div>

          <div class="field row">
            <label>가로 칸 <input id="ws-cols" type="number" min="6" max="15"></label>
            <label>세로 칸 <input id="ws-rows" type="number" min="6" max="15"></label>
          </div>

          <details class="more">
            <summary>④ 더 꾸미기</summary>
            <label class="field"><span>활동지 제목</span><input id="ws-title" type="text"></label>
            <label class="field"><span>빈칸 채우기</span>
              <select id="ws-fill"><option value="random">아무 글자로 채우기</option><option value="blank">비워 두기 (저학년용)</option></select>
            </label>
            <label class="check"><input id="ws-hint" type="checkbox"> 힌트(단어 목록) 보여주기</label>
            <label class="field"><span>힌트 상자 이름</span><input id="ws-hint-title" type="text"></label>
            <label class="field"><span>숨은 문장 <small>(선택 · 굵은 테두리로 숨겨요)</small></span>
              <input id="ws-sentence" type="text" placeholder="예: 겨울방학 즐겁게 보내요">
            </label>
            <label class="check"><input id="ws-answer" type="checkbox"> 정답지도 함께 인쇄</label>
          </details>

          <div class="actions">
            <button id="ws-make" class="btn" type="button">🔀 새로 만들기</button>
            <button id="ws-print" class="btn btn--primary" type="button">🖨️ 인쇄하기</button>
          </div>
          <div id="ws-warn" class="warn"></div>
          <p class="muted tip">💡 학생 실명은 화면 안에서만 쓰이고 어디에도 저장·전송되지 않아요.</p>
        </aside>

        <section class="preview" id="ws-preview"></section>
      </div>`;

    const $ = id => app.querySelector('#' + id);
    const f = {
      topic: $('ws-topic'), words: $('ws-words'), cols: $('ws-cols'), rows: $('ws-rows'),
      title: $('ws-title'), fill: $('ws-fill'), hint: $('ws-hint'), hintTitle: $('ws-hint-title'),
      sentence: $('ws-sentence'), answer: $('ws-answer')
    };
    f.topic.value = opts.topic; f.words.value = opts.words; f.cols.value = opts.cols; f.rows.value = opts.rows;
    f.title.value = opts.title; f.fill.value = opts.fill; f.hint.checked = opts.showHint;
    f.hintTitle.value = opts.hintTitle; f.sentence.value = opts.sentence; f.answer.checked = opts.answerKey;
    app.querySelector(`input[name="level"][value="${opts.level}"]`).checked = true;

    function read() {
      const clamp = (v, d) => Math.max(6, Math.min(15, parseInt(v, 10) || d));
      return {
        topic: f.topic.value.trim(), words: f.words.value,
        cols: clamp(f.cols.value, 10), rows: clamp(f.rows.value, 11),
        level: (app.querySelector('input[name="level"]:checked') || {}).value || 'easy',
        title: f.title.value.trim() || '단어 찾기 게임', fill: f.fill.value,
        showHint: f.hint.checked, hintTitle: f.hintTitle.value.trim() || '힌트!',
        sentence: f.sentence.value.trim(), answerKey: f.answer.checked
      };
    }

    function updateCount() {
      const n = parseWords(f.words.value).length;
      $('ws-count').textContent = `단어 ${n}개 · 10×11 격자 기준 10~17개가 알맞아요`;
    }

    function make() {
      const o = read();
      storage.set('word-search', o);
      updateCount();
      const data = generate(o);
      const warn = [];
      if (!parseWords(o.words).length) warn.push('단어를 한 개 이상 넣어 주세요.');
      if (data.tooLong.length) warn.push(`칸보다 긴 단어는 뺐어요: ${data.tooLong.join(', ')}`);
      if (data.failed.length) warn.push(`자리가 없어 못 넣은 단어: ${data.failed.join(', ')} → 격자를 키우거나 '새로 만들기'를 눌러 보세요.`);
      if (data.sentenceWarning) warn.push(data.sentenceWarning);
      $('ws-warn').innerHTML = warn.map(w => `<div>⚠️ ${esc(w)}</div>`).join('');
      $('ws-preview').innerHTML = sheetHtml(o, data, esc, false) + (o.answerKey ? sheetHtml(o, data, esc, true) : '');
    }

    $('ws-bank').addEventListener('change', e => {
      const t = e.target.value; if (!t) return;
      f.topic.value = t; f.words.value = window.WORD_BANK[t].join(', ');
      e.target.value = ''; make();
    });
    $('ws-ai').addEventListener('click', async () => {
      const ok = await copyText(aiPrompt(read()));
      $('ws-ai-msg').textContent = ok
        ? '✅ 질문을 복사했어요. Claude나 Gemini 채팅창에 붙여넣고, 받은 단어를 위 칸에 붙여넣으세요.'
        : '복사에 실패했어요. 다시 눌러 주세요.';
    });
    $('ws-make').addEventListener('click', make);
    $('ws-print').addEventListener('click', () => window.print());
    let timer;
    app.querySelectorAll('.panel input, .panel textarea, .panel select:not(#ws-bank)').forEach(el => {
      el.addEventListener(el.type === 'text' || el.tagName === 'TEXTAREA' ? 'input' : 'change', () => {
        clearTimeout(timer); timer = setTimeout(make, 500);
      });
    });

    make();
  }

  NeulbomPlay.register({
    id: 'word-search',
    title: '단어찾기 활동지',
    emoji: '🔎',
    category: '한글·언어',
    description: '주제 단어를 넣으면 단어찾기 활동지와 정답지를 만들어 인쇄해요.',
    render
  });

  // 테스트용으로 바깥에서 쓸 수 있게 공개
  window.WordSearch = { generate, parseWords };
})();
