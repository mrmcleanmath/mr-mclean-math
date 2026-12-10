window.tenFormatText=value=>String(value).replace(/\b\d+(?:\.\d+)?\b/g,n=>{const [i,d]=n.split('.');return i.replace(/\B(?=(\d{3})+(?!\d))/g,' ')+(d===undefined?'':'.'+d)});
window.tenFormatHTML=html=>html.split(/(<[^>]*>)/g).map((part,i)=>i%2?part:window.tenFormatText(part)).join('');
// Shared, exact question construction for this batch only.
window.tenAppModel=(id,title,placeGenerator)=>{
 const ri=(a,b)=>Math.floor(Math.random()*(b-a+1))+a,pick=a=>a[ri(0,a.length-1)],coin=()=>Math.random()<.5;
 const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),tier=l=>({foundation:0,core:1,challenge:2}[l]);
 const fmt=n=>String(n).replace(/-/g,'−'),dec=(n,d)=>{let s=String(n).padStart(d+1,'0');return d?(s.slice(0,-d)+'.'+s.slice(-d)).replace(/0+$/,'').replace(/\.$/,''):s};
 const frac=(n,d)=>'<span class="ten-frac"><span>'+n+'</span><span>'+d+'</span></span>';
 const mixed=(n,d)=>n<d?frac(n,d):n%d?Math.floor(n/d)+' '+frac(n%d,d):String(n/d);
 const rationalText=(n,d)=>{const g=gcd(n,d);return d/g===1?String(n/g):(n/g)+'/'+(d/g)};
 const numQ=(raw,prompt,answer,steps,hint)=>({kind:'number',raw,prompt,answers:[String(answer)],labels:['Answer'],steps,hint,key:JSON.stringify(raw),inputValues:[String(answer)]});
 const fractionQ=(raw,prompt,n,d,steps)=>({kind:'fractionline',raw:{...raw,n,d},prompt,answers:[rationalText(n,d)],labels:['Whole number','Numerator','Denominator'],inputValues:['',String(n),String(d)],steps:steps+'<br>Answer: '+mixed(n,d)+' = '+frac(n/gcd(n,d),d/gcd(n,d)),hint:'Count equal parts. Keep the denominator; add or subtract the numerators.',key:JSON.stringify(raw),match:v=>{const [w,a,b]=v.map(x=>x.trim());if(!/^\d{0,7}$/.test(w)||!/^\d{0,7}$/.test(a)||!/^\d{0,7}$/.test(b)||(!w&&!a)||(a==='')!==(b==='')||(b!==''&&+b===0))return false;return (BigInt(w||0)*BigInt(b||1)+BigInt(a||0))*BigInt(d)===BigInt(n)*BigInt(b||1)}});
 const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
 const selection=(raw,prompt,options,correct,steps,hint)=>({...numQ(raw,prompt,correct.join(', '),steps,hint),kind:'selection',selectOptions:options.map(String),correctSelections:correct.map(String),match:v=>{let a;try{a=JSON.parse(v[0])}catch{return false}return Array.isArray(a)&&a.length===correct.length&&new Set(a).size===a.length&&a.every(x=>correct.map(String).includes(x))}});
 function lineSVG(positions,showMoves=true){
  const min=Math.min(0,...positions)-2,max=Math.max(0,...positions)+2,range=max-min;
  const W=520,x=n=>30+(n-min)/(max-min)*(W-60),Y=125;
  let s='<svg class="ten-line" viewBox="0 0 '+W+' 180" role="img" aria-label="Number line'+(showMoves?' showing directed jumps':'')+'"><path d="M30 '+Y+'H'+(W-30)+'" stroke="#344e65" stroke-width="2"/>';
  const labels=[...new Set(showMoves?positions:[0])];for(let n=min;n<=max;n++)if(labels.every(v=>Math.abs(x(n)-x(v))>=44))labels.push(n);
  for(let n=min;n<=max;n++){s+='<path d="M'+x(n)+' 119v12" stroke="#344e65"/>';if(labels.includes(n))s+='<text x="'+x(n)+'" y="158" text-anchor="middle" font-size="23" fill="#344e65">'+fmt(n)+'</text>';}
  if(showMoves)for(let i=1;i<positions.length;i++){let a=x(positions[i-1]),b=x(positions[i]),h=30+(i-1)*35,c=['#2461aa','#a03537'][i-1];s+='<path d="M'+a+' 115 Q'+((a+b)/2)+' '+(-h)+' '+b+' 112" fill="none" stroke="'+c+'" stroke-width="3"/><path d="M'+(b-5)+' 103L'+b+' 115L'+(b+5)+' 103" fill="none" stroke="'+c+'" stroke-width="3"/>';}
  return '<div class="ten-line-scroll">'+s+'</svg></div>';
 }
 function bars(n,d){let out='<div class="ten-bars" role="img" aria-label="'+Math.floor(n/d)+' wholes and '+n%d+' of '+d+' equal parts">';for(let w=0;w<Math.ceil(n/d);w++){out+='<svg viewBox="0 0 124 86" width="124" height="86" aria-hidden="true">';for(let i=0;i<d;i++)out+='<rect x="'+(2+i*120/d)+'" y="3" width="'+120/d+'" height="78" fill="'+(w*d+i<n?'#77bc9c':'white')+'" stroke="#324d60"/>';out+='</svg>'}return out+'</div>'}
 let skill='mixed';
 function make(level,channel,chosen){const t=tier(level),mode=chosen||skill;
  if(id==='place'){
   const p=placeGenerator(level),a=p.a,b=p.b;
   const q=numQ(p,p.text,p.answer,'Multiply the whole-number digits: '+a.digits+' × '+b.digits+' = '+p.productDigits+'.<br>There are '+p.totalDp+' decimal places altogether.<br>Answer: '+p.answer+'.','Use the whole-number multiplication, then account for the decimal places in both factors.');q.key=p.text;return q;
  }
  if(id==='single'){
   const dp=t===0?1:t===1?pick([1,2]):pick([2,3]);
   let a=t===0?ri(12,99):t===1?ri(101,999):ri(101,2999);if(a%10===0)a++;
   const b=ri(2,9),answer=dec(a*b,dp),A=dec(a,dp);
   return numQ({a,b,dp},A+' × '+b+' = ?',answer,a+' × '+b+' = '+a*b+'.<br>Divide by '+10**dp+' to restore '+dp+' decimal place'+(dp===1?'':'s')+': '+answer+'.','Multiply by the single digit, then restore the decimal place value.');
  }
  if(id==='decimals'){
   const dp=t+1,unit=10**dp,sub=mode==='subtraction'||mode==='mixed'&&coin();
   let a,b;do{a=ri(unit,40*unit-1);b=ri(1,t===0?9*unit:20*unit);if(t>0&&coin())b=Math.floor(b/10)*10;if(a%unit===0)a++;if(sub&&b>a)[a,b]=[b,a];}while(t===0&&(sub?a%10<b%10:a%10+b%10>=10)||t===2&&!(sub?a%unit<b%unit:a%unit+b%unit>=unit));
   const op=sub?'−':'+',ans=sub?a-b:a+b;
   return numQ({a,b,dp,sub},dec(a,dp)+' '+op+' '+dec(b,dp)+' = ?',dec(ans,dp),'Align the decimal points; write '+(a/unit).toFixed(dp)+' '+op+' '+(b/unit).toFixed(dp)+'.<br>In units of 1/'+unit+': '+a+' '+op+' '+b+' = '+ans+'.<br>Answer: '+dec(ans,dp)+'.','Line up the decimal points. Add zeros to make the same number of decimal places.');
  }
  if(id==='negative'){
   let start,steps,positions;do{start=ri(t===0?-9:-15,t===0?8:15);steps=[];positions=[start];for(let i=0;i<(t===2?2:1);i++){const op=coin()?'+':'−';let amount=ri(2,t===0?9:12);if(t>0&&coin())amount=-amount;steps.push({op,amount});positions.push(positions.at(-1)+(op==='+'?amount:-amount));}}while(!positions.some(n=>n<0)||positions.some(n=>Math.abs(n)>25));
   const expr=fmt(start)+steps.map(s=>' '+s.op+' '+(s.amount<0?'('+fmt(s.amount)+')':s.amount)).join('');
   const q=numQ({start,steps,positions},expr+' = ?',positions.at(-1),steps.map((s,i)=>'Start at '+fmt(positions[i])+'. '+(positions[i+1]>positions[i]?'Move right':'Move left')+' '+Math.abs(s.amount)+' to '+fmt(positions[i+1])+'.').join('<br>'),'Adding a positive moves right; subtracting a positive moves left. Subtracting a negative moves right.');
   q.support=lineSVG(positions,false);q.supportDefault=t===0;q.steps+=lineSVG(positions);return q;
  }
  if(id==='illustrations'||id==='common'){
   const d=pick(t===0?[3,4,5,6,8]:[3,4,5,6,7,8,9,10]),sub=coin();let a,b,c=0;
   if(t===0){a=ri(2,d-1);b=ri(1,sub?a-1:d-a);}
   else if(t===1){a=ri(1,3)*d+ri(1,d-1);b=ri(1,d-1);}
   else{const an=ri(1,d-2),bn=ri(an+1,d-1);a=ri(3,id==='illustrations'?4:6)*d+an;b=ri(1,2)*d+bn;if(!sub){a=ri(1,2)*d+bn;b=ri(1,2)*d+(d-bn+ri(0,bn-1));}if(id==='common')c=ri(1,d-1);}
   const n=(sub?a-b:a+b)+c,raw={a,b,c,d,sub};
   const prompt=id==='illustrations'?'<div class="ten-fraction-operation">'+bars(a,d)+'<div class="ten-operation">'+(sub?'−':'+')+'</div>'+bars(b,d)+'</div>':mixed(a,d)+' '+(sub?'−':'+')+' '+mixed(b,d)+(c?' + '+frac(c,d):'')+' = ?';
   return fractionQ(raw,prompt,n,d,'Each whole contains '+d+' equal parts.<br>'+mixed(a,d)+' '+(sub?'−':'+')+' '+mixed(b,d)+(c?' + '+frac(c,d):'')+'<br>'+frac(a,d)+' '+(sub?'−':'+')+' '+frac(b,d)+(c?' + '+frac(c,d):'')+' = '+frac(n,d)+'.');
  }
  if(id==='zeros'){
   const division=mode==='division'||mode==='mixed'&&coin(),b=ri(2,9),a=t===0?ri(2,9):ri(12,t===1?49:99),za=ri(1,t+1),zb=ri(1,t+1);
   const A=division?a*b*10**(za+zb):a*10**za,B=b*10**zb,ans=division?a*10**za:A*B;
   const missing=t===2&&coin();let prompt,answer=ans;
   if(missing){prompt=division?'□ ÷ '+B+' = '+ans:'□ × '+B+' = '+ans;answer=A;}else prompt=A+' '+(division?'÷':'×')+' '+B+' = ?';
   return numQ({a,b,za,zb,A,B,division,missing},prompt,answer,(division?'Cancel '+zb+' trailing zero'+(zb===1?'':'s')+' from both numbers: '+A/10**zb+' ÷ '+b+' = '+ans+'.':'Use '+a+' × '+b+' = '+a*b+', then multiply by '+10**(za+zb)+': '+ans+'.')+(missing?'<br>Work backwards and check: '+A+' '+(division?'÷':'×')+' '+B+' = '+ans+'.':'')+'<br>Answer: '+answer+'.','Cancel common trailing zeros for division. For multiplication, use the base fact and restore the place value.');
  }
  if(id==='line'){
   let s,c,e;do{s=ri(t===0?-6:-15,t===0?6:15);c=ri(2,t===0?6:t===1?10:14)*(coin()?1:-1);e=s+c;}while(Math.abs(e)>20||(t===2&&s*e>=0));
   const equation=(a,b,z)=>fmt(a)+' '+(b>=0?'+':'−')+' '+Math.abs(b)+' = '+fmt(z),correct=equation(s,c,e);
   const opts=shuffle([correct,equation(e,-c,s),equation(s,-c,e),equation(s,c,e+(c>0?-1:1))]);
   const q=numQ({s,c,e},lineSVG([s,e])+'<p class="ten-small">Which calculation matches the arrow?</p>',correct,'Start at '+fmt(s)+'. Move '+Math.abs(c)+' steps '+(c>0?'right (+)':'left (−)')+'. End at '+fmt(e)+'.<br>'+correct,'Read the starting point first, then the arrow’s direction and distance.');q.kind='choice';q.options=opts;q.match=v=>v[0]===correct;return q;
  }
  if(id==='expanded'){
   const decimal=mode==='decimal',dp=decimal?t+1:0;let digits=String(ri(1,9));const len=t===0?3:t===1?4:6;
   for(let i=1;i<len;i++)digits+=ri(0,9);if(t>0)digits=digits.slice(0,1)+'0'+digits.slice(2);
   if(decimal){digits=digits.slice(0,t===0?1:t===1?2:3)+Array.from({length:dp},()=>ri(0,9)).join('');if(+digits.slice(-dp)===0)digits=digits.slice(0,-1)+'5';}
   const n=dec(+digits,dp),terms=[];
   for(let i=0;i<digits.length;i++)if(+digits[i])terms.push(dec(+digits[i]*10**(digits.length-i-1),dp));
   const options=new Set(terms);for(let i=0;options.size<Math.max(8,terms.length+4)&&i<100;i++){const p=ri(0,digits.length-1);options.add(dec(ri(1,9)*10**p,dp));}
   return selection({digits,dp},'Build '+n+' in expanded form.',shuffle([...options]),terms,n+' = '+terms.join(' + ')+'.<br>Each selected term is the value of one non-zero digit.','Find the value of each non-zero digit. Zero digits need no term.');
  }
  if(id==='divisibility'){
   const divisors=[2,3,4,5,6,9,10],rules={2:'The last digit is even.',3:'The digit sum is divisible by 3.',4:'The last two digits form a multiple of 4.',5:'The last digit is 0 or 5.',6:'The number is divisible by both 2 and 3.',9:'The digit sum is divisible by 9.',10:'The last digit is 0.'};
   if(t<2&&Math.random()<.25){const d=pick(t===0?[2,5,10]:[3,4,6,9]),q=numQ({rule:d},'Which is the divisibility rule for '+d+'?',rules[d],'Rule for '+d+': '+rules[d],'Think about the final digit, the last two digits, or the digit sum.');q.kind='choice';q.options=shuffle([rules[d],...shuffle(divisors.filter(x=>x!==d)).slice(0,3).map(x=>rules[x])]);q.match=v=>v[0]===rules[d];return q;}
   if(t<2){const d=pick(t===0?[2,5,10]:[3,4,6,9]),nums=new Set();while(nums.size<6)nums.add(ri(2,t===0?99:999));let arr=[...nums];if(!arr.some(n=>n%d===0))arr[0]=d*ri(2,9);arr=[...new Set(arr)];while(arr.length<6){const n=ri(10,999);if(!arr.includes(n))arr.push(n)}const correct=arr.filter(n=>n%d===0);
    return selection({d,nums:arr},'Select every number divisible by '+d+'.',arr,correct,'Rule: '+rules[d]+'<br>Correct selections: '+correct.join(', ')+'.','Rule for '+d+': '+rules[d]);
   }
   let n;do{n=ri(100,9999)}while(!divisors.some(d=>n%d===0));const correct=divisors.filter(d=>n%d===0);
   return selection({n},'Which of these numbers divide '+n+' exactly?',divisors,correct,'Digit sum: '+String(n).split('').reduce((s,c)=>s+ +c,0)+'. Last two digits: '+n%100+'.<br>'+divisors.map(d=>d+': '+rules[d]+' '+(n%d===0?'Yes.':'No.')).join('<br>')+'<br>Correct selections: '+correct.join(', ')+'.','Apply each rule separately. A number divisible by 6 must pass both the 2 and 3 tests.');
  }
  throw Error('Unknown concept '+id);
 }
 return {id,title,make:(...args)=>{const q=make(...args);q.prompt=window.tenFormatHTML(q.prompt);q.steps=window.tenFormatHTML(q.steps);q.hint=window.tenFormatText(q.hint);if(id==='zeros'&&q.raw.missing){q.prompt=q.prompt.replace('□','<span class="ten-unknown">?</span>')+'<p class="ten-small">Find the missing number.</p>';q.labels=['Missing number'];}return q;},setSkill:v=>skill=v};
};
