/* =========================================================
   장혜진 프로필 홈페이지 - script.js
   사용한 이벤트 (총 12종류)
   1. click      : 드롭다운 메뉴 열기/닫기, 맨 위로, 사진 확대/이전/다음/닫기
   2. mouseover  : 갤러리 사진에 마우스를 올리면 확대 효과
   3. mouseout   : 마우스가 벗어나면 확대 효과 해제
   4. mouseenter / mouseleave : 메뉴에 마우스를 올리면 드롭다운 열림/닫힘
   5. keydown    : Esc로 메뉴·사진 닫기, ← → 로 사진 넘기기
   6. scroll     : 헤더 아래 선 표시, 300px 이상이면 '맨 위로' 버튼 표시
   7. input      : 비밀번호 강도, 비밀번호 확인, 자기소개 글자 수
   8. change     : 가입 경로 선택, 관심 분야 개수 표시
   9. submit     : 회원가입 입력 확인 및 결과 요약
   10. reset     : 다시 입력 시 안내 문구 초기화
   11. DOMContentLoaded : 시간표에서 오늘 요일 강조
   ========================================================= */

/* ---------- 공통: 드롭다운 메뉴 (click / mouseenter / mouseleave / keydown) ---------- */
const drops = [...document.querySelectorAll('.drop')];
const setOpen = (drop, open) => {
  drop.classList.toggle('open', open);
  drop.querySelector('.drop-btn').setAttribute('aria-expanded', open);
};
const closeAll = (except) => drops.forEach((d) => d !== except && setOpen(d, false));
const canHover = window.matchMedia('(hover: hover)').matches;

drops.forEach((drop) => {
  const btn = drop.querySelector('.drop-btn');
  // click: 메뉴 열고 닫기 (터치 화면 포함)
  btn.addEventListener('click', () => {
    // 마우스 환경에서는 이미 열려 있으므로 클릭해도 닫히지 않게 함
    const open = canHover ? true : !drop.classList.contains('open');
    closeAll(drop);
    setOpen(drop, open);
  });
  // 마우스를 올리면 열리고, 벗어나면 닫힘 (마우스 사용 환경)
  if (canHover) {
    drop.addEventListener('mouseenter', () => { closeAll(drop); setOpen(drop, true); });
    drop.addEventListener('mouseleave', () => setOpen(drop, false));
  }
});
// 메뉴 바깥을 클릭하면 닫기
document.addEventListener('click', (e) => { if (!e.target.closest('.drop')) closeAll(); });
// keydown: Esc로 메뉴 닫기
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const opened = drops.find((d) => d.classList.contains('open'));
    if (opened) { setOpen(opened, false); opened.querySelector('.drop-btn').focus(); }
  }
});

/* ---------- 공통: 스크롤 시 헤더 선 + 맨 위로 버튼 (scroll + click) ---------- */
const header = document.querySelector('header');
const topBtn = document.querySelector('#toTop');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 10);
  topBtn.classList.toggle('show', window.scrollY > 300);
}, { passive: true });
topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ---------- 시간표 (DOMContentLoaded) ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const now = new Date();

  // 시간표: 오늘 요일 강조
  const table = document.querySelector('.schedule');
  if (table) {
    const day = now.getDay(); // 0=일 ~ 6=토
    if (day >= 1 && day <= 5) {
      table.querySelectorAll('thead th')[day].classList.add('today');
    }
  }
});

/* ---------- 사진 갤러리 ---------- */
const viewer = document.querySelector('#viewer');
if (viewer) {
  const photos = [...document.querySelectorAll('.photo')];
  const large = document.querySelector('#largePhoto');
  let current = 0;

  const show = (i) => {
    current = (i + photos.length) % photos.length;
    const img = photos[current].querySelector('img');
    large.src = img.src;
    large.alt = img.alt;
  };

  photos.forEach((button, i) => {
    button.addEventListener('mouseover', () => button.classList.add('hover'));   // mouseover
    button.addEventListener('mouseout', () => button.classList.remove('hover')); // mouseout
    button.addEventListener('click', () => { show(i); viewer.showModal(); });    // click
  });

  document.querySelector('#prevPhoto').addEventListener('click', () => show(current - 1));
  document.querySelector('#nextPhoto').addEventListener('click', () => show(current + 1));
  document.querySelector('#closePhoto').addEventListener('click', () => viewer.close());

  // 어두운 배경을 클릭하면 닫기
  viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });

  // keydown: 방향키로 넘기기, Esc로 닫기
  document.addEventListener('keydown', (e) => {
    if (!viewer.open) return;
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
    if (e.key === 'Escape') viewer.close();
  });
}

/* ---------- 회원가입 폼 ---------- */
const form = document.querySelector('#signup');
if (form) {
  const $ = (s) => document.querySelector(s);
  const password = $('#password');
  const password2 = $('#password2');
  const strength = $('#strength');
  const match = $('#match');
  const result = $('#result');
  const emailDomain = form.elements.emailDomain;
  const customDomain = form.elements.customDomain;

  const setCustomDomain = (enabled) => {
    customDomain.hidden = !enabled;
    customDomain.disabled = !enabled;
    customDomain.required = enabled;
  };

  emailDomain.addEventListener('change', () => {
    const isCustom = emailDomain.value === 'custom';
    setCustomDomain(isCustom);
    if (isCustom) customDomain.focus();
  });
  setCustomDomain(emailDomain.value === 'custom');


  // input: 휴대폰 번호에 하이픈 자동 삽입
  const phone = form.elements.phone;
  phone.addEventListener('input', (event) => {
    const digitCount = phone.value.slice(0, phone.selectionStart).replace(/\D/g, '').length;
    const digits = phone.value.replace(/\D/g, '').slice(0, 11);
    const deleting = event.inputType?.startsWith('delete');
    const groups = [digits.slice(0, 3), digits.slice(3, 7), digits.slice(7)];
    let formatted = groups.filter(Boolean).join('-');
    if (!deleting && (digits.length === 3 || digits.length === 7)) {
      formatted += '-';
    }
    if (phone.value === formatted) return;

    phone.value = formatted;
    let caret = 0;
    let seen = 0;
    while (caret < formatted.length && seen < digitCount) {
      if (formatted[caret] !== '-') seen++;
      caret++;
    }
    if (!deleting && formatted[caret] === '-') caret++;
    phone.setSelectionRange(caret, caret);
  });

  // input: 비밀번호 강도
  password.addEventListener('input', () => {
    const v = password.value;
    let score = 0;
    if (v.length >= 8) score++;
    if (/[A-Za-z]/.test(v) && /[0-9]/.test(v)) score++;
    if (/[^A-Za-z0-9]/.test(v)) score++;
    const labels = ['8자 이상 입력해 주세요.', '보통: 영문과 숫자를 섞어 주세요.', '좋음: 특수문자를 넣으면 더 안전해요.', '안전한 비밀번호입니다!'];
    strength.textContent = v ? labels[score] : '비밀번호를 입력해 주세요.';
    checkMatch();
  });

  // input: 비밀번호 확인
  const checkMatch = () => {
    if (!password2.value) { match.textContent = ''; return; }
    const ok = password.value === password2.value;
    match.textContent = ok ? '비밀번호가 일치합니다 ✓' : '비밀번호가 일치하지 않습니다.';
    match.className = ok ? 'ok' : 'error';
  };
  password2.addEventListener('input', checkMatch);

  // change: 가입 경로
  $('#source').addEventListener('change', (e) => {
    $('#selection').textContent = e.target.value ? '선택한 가입 경로: ' + e.target.value : '';
  });

  // change: 관심 분야 개수
  const interests = form.querySelectorAll('input[name="interest"]');
  interests.forEach((box) => box.addEventListener('change', () => {
    const n = form.querySelectorAll('input[name="interest"]:checked').length;
    $('#interestCount').textContent = `선택한 관심 분야: ${n}개`;
  }));

  // input: 자기소개 글자 수
  const intro = $('#intro');
  intro.addEventListener('input', () => {
    $('#introCount').textContent = `${intro.value.length} / 200자`;
  });

  // submit: 입력 확인 후 결과 요약 (전송하지 않음)
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    result.className = '';
    if (!form.checkValidity()) {
      result.textContent = '필수 항목(*)을 확인해 주세요.';
      result.className = 'error';
      form.querySelector(':invalid').focus();
      return;
    }
    if (password.value !== password2.value) {
      result.textContent = '비밀번호 확인이 일치하지 않습니다.';
      result.className = 'error';
      password2.focus();
      return;
    }
    const data = new FormData(form);
    const picked = data.getAll('interest');
    const name = data.get('name');
    const domain = data.get('customDomain') || data.get('emailDomain');
    const summary = [
      ['이름', name],
      ['이메일', data.get('emailId') + '@' + domain],
      ['성별', data.get('gender') || '선택 안 함'],
      ['회원 유형', data.get('role')],
      ['관심 분야', picked.length ? picked.join(', ') : '선택 안 함'],
      ['가입 경로', data.get('source') || '선택 안 함'],
    ];
    form.reset(); // reset 이벤트가 함께 실행되어 안내 문구가 초기화됨

    const title = document.createElement('strong');
    title.textContent = `${name}님, 입력 확인 완료! 실습용이라 실제 가입·전송은 이루어지지 않습니다.`;
    const list = document.createElement('dl');
    summary.forEach(([k, v]) => {
      const dt = document.createElement('dt'); dt.textContent = k;
      const dd = document.createElement('dd'); dd.textContent = v;
      list.append(dt, dd);
    });
    result.append(title, list);
    result.className = 'done';
  });

  // reset: 안내 문구 초기화
  form.addEventListener('reset', () => {
    setCustomDomain(false);
    strength.textContent = '비밀번호를 입력해 주세요.';
    match.textContent = '';
    $('#selection').textContent = '';
    $('#interestCount').textContent = '선택한 관심 분야: 0개';
    $('#introCount').textContent = '0 / 200자';
    result.textContent = '';
    result.className = '';
  });
}
