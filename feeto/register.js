// Regional directory only. The public register does not certify brand membership.
// https://sssc.or.kr/bbs/board.php?bo_table=company (pages 1–3)
export const manufacturers = '대경섬유, 경진섬유, 용건양말, 신화섬유, 세정섬유, 미광양말, 동해섬유, 대한섬유, 상덕섬유, 비제이섬유, 세현섬유, 우신2013, 유진섬유, K-섬유, 한양실업, 원섬유, 다수양말, 대안섬유, 유나섬유, 태우산업, 에이스섬유, 명신논슬립, 성진섬유, 도봉실업'.split(', ')
export const techniques=manufacturers.map((_,i)=>i<20?'편직':['논슬립 · 완성','논슬립','논슬립 · 완성','자수'][i-20])
