# STORIK 홈페이지 리디자인

빌드 과정이 없는 정적 사이트입니다. 폴더 그대로 올리면 됩니다.

- `index.html`, `about.html`, `brand.html`, `contact.html`, `privacy.html`, `thanks.html`
- `css/site.css` 공통, `css/sub.css` 하위 페이지
- `js/common.js` 메뉴, `js/site.js` 메인, `js/sub.js` 하위 페이지
- `images/cut/` 배경을 지운 제품 사진

`vercel.json`은 비교용 Vercel 미리보기 설정입니다(`/about` 같은 주소 지원, 검색 노출 차단).
문의 양식은 Netlify Forms를 쓰므로 Vercel에서는 전송되지 않습니다.
