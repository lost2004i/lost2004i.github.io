const TOTAL=10;
const random=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const LEVELS={
  easy:{sum:20,diff:20,mul:[2,5],div:[2,5],quot:[2,5],digits:2},
  medium:{sum:99,diff:99,mul:[2,9],div:[2,9],quot:[2,12],digits:2},
  hard:{sum:999,diff:999,mul:[7,24],div:[4,18],quot:[7,32],digits:3}
};
const FIRST={
  easy:{basic:[6,7,"+",13],times:[3,4,"×",12],mixed:[6,7,"+",13]},
  medium:{basic:[38,27,"+",65],times:[7,8,"×",56],mixed:[38,27,"+",65]},
  hard:{basic:[286,437,"+",723],times:[17,14,"×",238],mixed:[286,437,"+",723]}
};
function newRound(mode,level){
  const p=LEVELS[level], first=FIRST[level][mode];
  const questions=[first], used=new Set([first.slice(0,3).join(",")]);
  const ops=mode==="basic"?["+","−"]:mode==="times"?["×","÷"]:["+","−","×","÷"];
  // Each round includes every operation selected for its mode.
  const scheduled=ops.filter(op=>op!==first[2]);
  while(questions.length<TOTAL){
    const op=scheduled[0]??ops[random(0,ops.length-1)]; let a,b,n;
    const min=level==="hard"?100:level==="medium"?11:1;
    if(op==="+"){a=random(min,p.sum-min);b=random(min,p.sum-a);n=a+b;}
    if(op==="−"){a=random(min,p.diff);b=random(min,a);n=a-b;}
    if(op==="×"){a=random(...p.mul);b=random(...p.mul);n=a*b;}
    if(op==="÷"){b=random(...p.div);n=random(...p.quot);a=b*n;}
    const key=[a,b,op].join(",");
    if(!used.has(key)){used.add(key);questions.push([a,b,op,n]);if(scheduled.length)scheduled.shift();}
  }
  return questions;
}

function isCategory(mode,level) {
  return ["basic","times","mixed"].includes(mode) && ["easy","medium","hard"].includes(level);
}
export {TOTAL,LEVELS,newRound,isCategory};
