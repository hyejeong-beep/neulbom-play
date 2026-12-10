# 🎨 늘봄 놀이판

돌봄교실 창의놀이 모음 웹앱 · 늘봄 스마트 배움터

- 설치 없이 브라우저에서 바로 열려요 (TV·전자칠판·PC).
- 서버가 없는 정적 사이트예요. 학생 정보는 어디에도 저장·전송되지 않아요.
- 화면 설정값(마지막으로 쓴 주제 등)만 이 브라우저에 기억돼요.

## 지금 있는 활동
| 활동 | 파일 | 설명 |
|---|---|---|
| 🔎 단어찾기 활동지 | `js/activities/word-search.js` | 주제·단어 → A4 활동지 + 정답지 인쇄, 숨은 문장 |

## 앞으로 추가할 활동
한글 익히기 · 숨은그림찾기 · 수수께끼 · 스도쿠 · 독후 활동 (홈에 '준비 중'으로 표시)

## 폴더 구조
```
index.html                    첫 화면 (스크립트 연결)
css/style.css                 디자인 + 인쇄 설정
js/app.js                     앱 뼈대: 활동 등록, 홈 카드, 화면 전환
js/data/word-bank.js          단어찾기 주제 단어장
js/activities/word-search.js  단어찾기 활동
```

## 새 활동 추가하는 법
1. `js/activities/` 에 새 파일(예: `riddle.js`)을 만들고 아래처럼 등록합니다.
   ```js
   NeulbomPlay.register({
     id: 'riddle',              // 주소: #/riddle
     title: '수수께끼',
     emoji: '❓',
     category: '생각·추리',
     description: 'TV에 띄워 함께 맞히는 수수께끼',
     render(app, helpers) {     // app = 화면을 그릴 영역
       app.innerHTML = '<h1>수수께끼</h1>';
     }
   });
   ```
2. `index.html` 의 활동 목록에 `<script src="js/activities/riddle.js"></script>` 한 줄을 추가합니다.
3. `js/app.js` 의 `PLANNED` 목록에서 같은 id 항목을 지웁니다.

> Claude에게 요청할 때: "README.md의 '새 활동 추가하는 법' 규칙대로 ○○ 활동을 만들어 줘"라고 하면 구조가 흐트러지지 않아요.

## 단어장 주제 추가
`js/data/word-bank.js` 에 `'주제': ['단어1', '단어2', ...],` 한 줄을 추가하세요.

## 배포
GitHub 저장소에 파일을 올리면 Vercel이 자동으로 다시 배포합니다 (설정: Framework Preset = Other, 빌드 명령 없음).
