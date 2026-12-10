/*
 * 늘봄 놀이판 - 앱 뼈대
 * ------------------------------------------------------------
 * 모든 활동은 NeulbomPlay.register({...}) 로 등록합니다.
 * 홈 화면의 카드와 화면 전환(#/활동id)은 자동으로 만들어집니다.
 *
 * 새 활동 추가 방법 (README.md 참고)
 *   1) js/activities/새활동.js 파일을 만들고 register() 호출
 *   2) index.html 에 <script src="js/activities/새활동.js"></script> 한 줄 추가
 *   3) 아래 PLANNED 목록에서 해당 항목 삭제
 */
(function () {
  const activities = [];

  // 앞으로 추가할 활동 (홈 화면에 '준비 중'으로 표시)
  const PLANNED = [
    { id: 'hangul', title: '한글 익히기', emoji: '🔤', category: '한글·언어', description: '자모 카드, 받침 놀이, 낱말 만들기' },
    { id: 'hidden-picture', title: '숨은그림찾기', emoji: '🔍', category: '관찰·집중', description: '그림 속 숨은 물건 찾기' },
    { id: 'riddle', title: '수수께끼', emoji: '❓', category: '생각·추리', description: 'TV에 띄워 함께 맞히는 수수께끼' },
    { id: 'sudoku', title: '스도쿠', emoji: '🔢', category: '수·논리', description: '4×4, 6×6 그림·숫자 스도쿠 활동지' },
    { id: 'reading', title: '독후 활동', emoji: '📚', category: '책·독서', description: '책 읽고 생각 나누기 활동지' }
  ];

  function register(activity) {
    if (!activity || !activity.id || typeof activity.render !== 'function') {
      console.error('활동 등록 오류: id와 render가 필요합니다.', activity);
      return;
    }
    activities.push(activity);
  }

  // 브라우저 저장(설정 기억용) - 실패해도 앱은 계속 동작
  const storage = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem('neulbom-play:' + key);
        return v ? JSON.parse(v) : fallback;
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem('neulbom-play:' + key, JSON.stringify(value)); } catch (e) { /* 무시 */ }
    }
  };

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function renderHome(app) {
    const ready = activities.filter(a => !PLANNED.some(p => p.id === a.id));
    const planned = PLANNED.filter(p => !activities.some(a => a.id === p.id));
    const card = (a, isReady) => `
      <${isReady ? 'a href="#/' + a.id + '"' : 'div'} class="card ${isReady ? '' : 'card--soon'}">
        <div class="card__emoji">${a.emoji || '🎲'}</div>
        <div class="card__cat">${escapeHtml(a.category || '')}</div>
        <div class="card__title">${escapeHtml(a.title)}</div>
        <div class="card__desc">${escapeHtml(a.description || '')}</div>
        ${isReady ? '' : '<div class="card__badge">준비 중</div>'}
      </${isReady ? 'a' : 'div'}>`;
    app.innerHTML = `
      <section class="home">
        <h1 class="home__title">오늘은 어떤 놀이를 할까요?</h1>
        <p class="home__sub">활동을 골라 TV·전자칠판에 띄우거나, 활동지를 인쇄해서 사용하세요.</p>
        <div class="cards">
          ${ready.map(a => card(a, true)).join('')}
          ${planned.map(a => card(a, false)).join('')}
        </div>
      </section>`;
  }

  function route() {
    const app = document.getElementById('app');
    const id = (location.hash || '#/').replace(/^#\/?/, '');
    const activity = activities.find(a => a.id === id);
    window.scrollTo(0, 0);
    if (activity) {
      document.title = activity.title + ' · 늘봄 놀이판';
      app.innerHTML = '';
      activity.render(app, { storage, escapeHtml });
    } else {
      document.title = '늘봄 놀이판 · 돌봄교실 창의놀이';
      renderHome(app);
    }
  }

  function start() {
    window.addEventListener('hashchange', route);
    route();
  }

  window.NeulbomPlay = { register, start, storage, escapeHtml };
})();
