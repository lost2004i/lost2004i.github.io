// Use enclosed areas to distinguish 2 from 8 and 3 from 6 or 9. Use the higher-resolution ink mask: the tiny
// bitmap sent to the neural model can lose a loop only a few pixels wide.
export function refineLoopDigit(ink,size,best,scores){
  if(best!==2&&best!==3&&!(best===6&&scores[6]-scores[3]<=3))return best;
  const seen=new Uint8Array(ink.length);
  const queue=new Int32Array(ink.length);
  let minX=size,minY=size,maxX=-1,maxY=-1;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    if(ink[y*size+x]<.48)continue;
    minX=Math.min(minX,x);maxX=Math.max(maxX,x);
    minY=Math.min(minY,y);maxY=Math.max(maxY,y);
  }
  const height=maxY-minY+1,width=maxX-minX+1;
  if(height<10||width<5||width/height>1.15)return best;
  const holes=[];
  for(let start=0;start<ink.length;start++){
    if(seen[start]||ink[start]>=.48)continue;
    let read=0,end=0,edge=false,left=size,right=-1,top=size,bottom=-1,sumX=0,sumY=0;
    seen[start]=1;queue[end++]=start;
    while(read<end){
      const p=queue[read++],y=Math.floor(p/size),x=p-y*size;
      sumX+=x;sumY+=y;
      left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
      const add=q=>{if(!seen[q]&&ink[q]<.48){seen[q]=1;queue[end++]=q;}};
      if(x>0)add(p-1);else edge=true;
      if(x<size-1)add(p+1);else edge=true;
      if(y>0)add(p-size);else edge=true;
      if(y<size-1)add(p+size);else edge=true;
    }
    if(!edge&&end>=Math.max(3,.009*width*height)&&right>left&&bottom>top){
      holes.push({x:sumX/end,y:sumY/end,top,bottom,area:end});
      if(holes.length>(best===2?2:1))return best;
    }
  }
  if(best===2){
    if(holes.length!==2)return best;
    const [upper,lower]=holes.sort((a,b)=>a.y-b.y);
    // A handwritten 2 has an open curve and foot, not two stacked
    // enclosed areas. Ignore tiny loops and nearly side-by-side holes.
    const minArea=Math.max(4,.019*width*height);
    return upper.area>=minArea&&lower.area>=minArea&&Math.min(upper.area,lower.area)>=.30*Math.max(upper.area,lower.area)&&upper.bottom<lower.top&&
      (upper.y-minY)/height<.48&&(lower.y-minY)/height>.52&&
      lower.y-upper.y>=.26*height&&Math.abs(upper.x-lower.x)<=.44*width?8:best;
  }
  if(best===6){
    if(holes.length)return best;
    // A clear open 3 has two left-facing bays separated by a middle tip.
    const leftEdge=[];
    for(let y=minY;y<=maxY;y++){
      let x=minX;
      while(x<=maxX&&ink[y*size+x]<.48)x++;
      leftEdge.push(x);
    }
    const band=(a,b)=>leftEdge.slice(Math.floor(a*height),Math.ceil(b*height));
    const top=Math.min(...band(.03,.24)),middle=Math.min(...band(.39,.61)),bottom=Math.min(...band(.76,.97));
    const bay=(a,b,lip)=>band(a,b).filter(x=>x>=lip+.27*width&&x<=maxX).length>=Math.max(2,Math.ceil(height*.08));
    return bay(.18,.40,Math.max(top,middle))&&bay(.60,.82,Math.max(middle,bottom))?3:best;
  }
  if(holes.length!==1)return best;
  const hole=holes[0], row=(hole.y-minY)/height;
  const digit=row<=.37&&maxY-hole.bottom>=.44*height?9:
    row>=.61&&hole.top-minY>=.38*height?6:best;
  if(digit===best)return best;

  // A 9 runs down the right of its loop; a 6 rises on the left.
  let stem=0,matching=0;
  for(let y=minY;y<=maxY;y++){
    const position=(y-minY)/height;
    if(digit===9?(position<.46||position>.8):(position<.23||position>.46))continue;
    for(let x=minX;x<=maxX;x++)if(ink[y*size+x]>=.48){
      stem++;
      if(digit===9?x>=hole.x:x<=hole.x)matching++;
    }
  }
  const agreement=stem?matching/stem:0;
  // A clearly closed upper loop with a right-side stem is stronger
  // evidence than a confident 3 from the downsampled neural input.
  const strongNine=digit===9&&hole.area>=.025*width*height&&agreement>=.86;
  return agreement>=.78&&(scores[best]-scores[digit]<=9||strongNine)?digit:best;
}
