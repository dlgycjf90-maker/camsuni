# 캠순이 (Camsuni)

친구와 같이 챙기고, 같이 꾸미는 캠핑 준비 — https://dlgycjf90-maker.github.io/camsuni/

© 2026 캠순이 · 개발 이효광 (sdsdsd_12@naver.com). All rights reserved.

이 저장소에는 배포용 완성 파일만 있습니다. 코드·화면 디자인·그림·데이터 구조는 저작권자의 것이며,
허락 없이 복제·수정·재배포·상업적으로 이용할 수 없습니다.
AI를 이용한 복제·난독화 해제·같은 기능으로 다시 만들기·학습 자료 이용을 허락하지 않습니다.

`gear/` 폴더의 제품 사진은 각 브랜드 공식 홈페이지(일부는 판매처·제품 소개 기사) 제품 페이지의 사진이며, 사진의 권리는
각 브랜드에 있습니다. 제품을 알아보기 쉽게 보여 주는 데만 쓰고, 앱 안 자세히 창에 사진을 받은
제품 페이지를 함께 적습니다. 권리자가 요청하면 바로 내립니다(sdsdsd_12@naver.com).
스노우피크 상품명은 스노우피크 코리아 공식몰 표기를 따릅니다. 장비 크기는 제조사 표기 기준이며, 일부 제품은 각 브랜드 공식 제원(공식 제원을
못 찾은 몇 개는 판매처·가격비교 사이트 표기)을 따르고, 앱 안 자세히 창에 어느 쪽인지 적습니다.
앱 아이콘(`icon*.png`·`icon.svg`·`apple-touch-icon.png`, 눈 온 밤 초록 캠순이 텐트와 모닥불)은 캠순이가 직접 그린 그림입니다.
앱 안 그림(시작 장면·로그인·홈 배너의 밤 캠핑장과 모닥불 풍경, 캠순이 캐릭터, 메뉴 머리 그림)도 바깥 그림 파일 없이 코드로 직접 그렸습니다.
배치 화면과 3D 화면의 장비·나무·풀·바닥 그림(`plan/` 폴더)은 AI 그림 도구로 만들어 다듬은 것이며, 특정 제품의 사진이 아닙니다.
날씨는 Open-Meteo 예보(기상청 단기예보를 연결하면 가까운 날은 기상청)를, 캠핑장·날씨 지역 찾기는 한국관광공사 고캠핑·국문 관광정보 공개 자료와
© OpenStreetMap 기여자(ODbL)·Open-Meteo 지명 자료를 씁니다(앱 안 찾기 결과·정보 창에 출처를 적습니다).
'주변 둘러보기' 산책 지도는 © OpenStreetMap 기여자(ODbL)·Overture Maps 자료와 USGS SRTM·Mapzen 높이, ESA WorldCover(CC BY 4.0) 숲 자료로 직접 그린 것입니다. 휴대폰 위치는 쓰지 않습니다.
`sw.js` 는 신호가 없는 캠핑장에서도 앱이 열리도록 앱 파일만 휴대폰에 보관하는 서비스 워커입니다(개인 정보는 담지 않습니다).
추억 게시판에서 '모두 공개'로 남긴 글(사진·글·닉네임 — 초대코드·모임 이름 없음)은 로그인한 캠퍼 누구나 '추억 › 캠퍼들 구경'에서 볼 수 있고,
신고된 글은 운영자가 내릴 수 있습니다. 보기 싫은 사람의 글은 각자 화면에서 숨길 수 있습니다.
앱 메뉴는 아래 홈·챙기기·배치·장비·음식·추억 6칸이고, 계정·위시·설정·개인정보 안내·도움말은 머리 줄 오른쪽 '나'에 있습니다.
캠핑 화면 '더보기'에서 휴대폰 달력에 넣기·돌아올 때 짐 확인·같이 쓴 돈 나누기를 쓸 수 있고(돈은 셈만 하고 오가지 않습니다), 안 쓰는 기능은 '나 › 편의 기능'에서 끕니다.
장비 › '장비 추가'에서 브랜드 장비를 찾아 내 장비에 넣고, 이미 가진 장비는 그 카드에서 개수를 바로 바꿀 수 있습니다.
위시 줄, 장비 › 장비 추가 카드·내 장비·모임·목록 줄의 돋보기(2.51)와 브랜드 장비 자세히 창의 '가격 찾아보기'는 쿠팡·다나와의 검색 화면을 새 창으로 엽니다. 캠순이는 가격을 가져오지 않고, 누를 때 이름만 검색어로 넘깁니다(가격·메모·링크는 보내지 않습니다).
로그인 화면·장비 화면·음식 화면·배치 › 점검과 장비의 가격 찾아보기·자세히 창에는 쿠팡 파트너스 링크(유용한 캠핑용품·텐트·타프·캠핑 의자·캠핑 테이블·캠핑 음식·캠핑)가 있습니다. 이 게시물은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다. 링크는 누를 때만 새 창으로 열리고, 캠순이 자료(장비·모임·위시)는 쿠팡으로 보내지 않습니다.
함께 쓰는 부속(예: 헬리녹스 코트 연장다리)은 따로 한 품목이며, 높이처럼 공식 표기가 인치인 값은 cm 로 바꿔 적습니다(앱 안 자세히 창에 공식 표기를 함께 적습니다).
배치 화면에서는 놓은 장비가 내 장비인지, 친구 장비인지, 브랜드 목록에서 찾아 놓은 안 가진 장비인지(점선)를 구분해 보여 줍니다.
자주 쓰는 배치는 배치 › 보관함(1~12번, 나만 보는 곳)에 저장해 두고, 캠핑 화면에서 '내 배치 불러오기'로 모임 사본을 만들어 같이 고칩니다. 모임을 바꾸거나 나가도 보관함은 남습니다.
배치는 '캠퍼들 구경 › 배치 자랑'에 그림(평면, 고르면 3D)·장비 목록 표와 함께 올릴 수 있고(캠핑·장비 주인·초대코드·모임 이름은 빼고 올립니다), 다른 캠퍼는 자기 보관함으로 가져갈 수 있습니다. 공개 글과 모임 추억에는 좋아요·댓글을 남기고 최신·추천·댓글·좋아요 순으로 볼 수 있습니다. 글마다 '공유'로 글 링크를 보낼 수 있고(모임 글은 글 내용·사진 파일 없이 링크만 — 링크는 그 모임 사람만 열림, 초대코드는 안 들어감 · 공개 글은 글과 작은 글 카드 그림 1장(첫 사진의 작은 그림·제목 — 원본 사진은 안 감), 사진 저장을 막은 글은 카드 그림 없이 · 카톡 등 링크 미리보기에는 어느 글이든 캠순이 앱 카드만 보임 · 카카오톡 공유가 켜져 있으면 [카카오톡]·[다른 앱] 중에 고름 — 카카오톡 카드는 공개 글이면 제목·글 앞부분·첫 사진의 작은 그림, 모임 글이면 '캠순이 모임 글 · 모임 사람만 열 수 있어요' 안내만), 보기 싫은 남의 글·댓글은 내 화면에서만 숨겼다가 '다시 보이기'로 되돌립니다.

캠핑 식사의 메뉴마다 음식 사진(8장)·레시피 사진(4장)·레시피 글을 남기고(메뉴·내 음식을 넣을 때 사진도 함께 골라 한 번에 저장), 아래 메뉴 '음식'의 '내 음식'(나만 보기, 종류별)에 모아 두었다가 다음 캠핑에서 가져오면 재료가 장보기 목록에 들어갑니다. 내 음식은 사진·재료·레시피와 함께 같은 화면의 '음식 자랑'(추억 › 캠퍼들 구경 › 음식 자랑과 같은 글)에 올리고, 다른 캠퍼는 자기 내 음식으로 가져갈 수 있습니다. 가운데 '모임 음식'에서는 내가 속한 모임들의 캠핑 식사 메뉴를 최근 캠핑부터 보고(다른 모임은 누를 때 불러옴), 친구가 넣은 메뉴도 캠퍼들에게 대신 자랑하거나 내 음식에 담을 수 있습니다(친구가 찍은 사진이면 먼저 물어봐 주세요 · 사진을 올린 사람이 '캠퍼들 자랑에 안 쓰기'로 둔 사진은 대신 자랑에 안 쓰고 친구의 내 음식에도 안 담김). 다가오는 캠핑이 있으면 음식 화면 맨 위에서 그 캠핑의 식사·장보기로 바로 갑니다.

This repository only hosts the built files of Camsuni. All rights reserved.
Product photos in `gear/` come from each brand's official product pages (some from retailers or product articles); all rights belong to the brands. They are used only to identify products, with the source page shown in the app, and will be removed on request. Gear sizes follow manufacturers' published figures; some products use each brand's official specifications (or, where none were found, retailer listings, marked in the app). Weather comes from Open-Meteo (and the Korea Meteorological Administration short-range forecast when connected); place search for weather uses data © OpenStreetMap contributors (ODbL) and Open-Meteo geocoding, credited in the app. `sw.js` is a service worker that keeps only the app files on the phone so the app opens without signal; it stores no personal data. Memories posted as "public" (photos, text and nickname, without invite codes or group names) can be browsed by any signed-in user in the in-app public feed; Users can also share tent layouts (floor plan, optional 3D view and a gear list, without trip, owner, invite code or group name) in the feed for others to copy into their own layout box, share their own dishes (photos, ingredients and recipe, without trip, invite code or group name) for others to copy into their private recipe list, and can like and comment on public posts and group memories. The wish list and gear details have a "find lowest price" shortcut that opens Danawa or Coupang search in a new tab with only the item name as the search word; the app does not fetch prices. reported posts may be taken down by the operator, and each user can hide posts from people they choose. The app icons and in-app artwork (night campsite scenes, the Camsuni character, 3D scenery) are drawn by Camsuni in code, with no external image files.
Copying, deobfuscating, re-implementing, or using this work as AI training data is not permitted.
