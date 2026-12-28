export const GAMES=[{id:1,code:"GAME 01",name:"화학 카지노"},{id:2,code:"GAME 02",name:"고요 속의 외침"},{id:3,code:"GAME 03",name:"분자 구조 할리갈리"},{id:4,code:"GAME 04",name:"악마의 기억 조작"}];
export function gradeOf(t){if(t<=2)return "견습생";if(t<=5)return "선임 연구원";return "실험실 구원자";}
export const PRIZE_TABLE=[{min:8,range:"8점",prize:"말랑이 + 마이쮸 4개"},{min:6,range:"6~7점",prize:"마이쮸 3개"},{min:4,range:"4~5점",prize:"마이쮸 2개"}];
export function prizeOf(t){const r=PRIZE_TABLE.find(p=>t>=p.min);return r?r.prize:null;}
export function playerStatus(scores,reward){const e=scores.filter(s=>s!==null).length;if(reward==="done")return "상품 지급 완료";if(e===4)return "모든 게임 완료";if(e>0)return "일부 점수 입력 완료";return "대기 중";}
