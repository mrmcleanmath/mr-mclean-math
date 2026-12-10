(()=>{
  'use strict';

  // Mr. McLean Math embedded phone answer pads.
  // Each practice app declares only the keys its answers need.
  const page=(document.documentElement.dataset.mmmPadPage||location.pathname.split('/').pop()||'').toLowerCase();
  const touchSize=()=>Math.min(window.screen?.width||window.innerWidth,window.screen?.height||window.innerHeight);
  const coarse=()=>{try{return !!window.matchMedia&&window.matchMedia('(pointer:coarse)').matches}catch(e){return false}};
  const anyCoarse=()=>{try{return !!window.matchMedia&&window.matchMedia('(any-pointer:coarse)').matches}catch(e){return false}};
  const isPhoneTarget=()=>{
    const ua=navigator.userAgent||'';
    const platform=(navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||'';
    const touch=(navigator.maxTouchPoints||0)>0;
    if(!touch)return false;
    // Never convert Windows/ChromeOS/Linux desktop-class devices just because they have touch.
    const desktopComputer=/CrOS|Windows NT|Windows|X11/i.test(ua+' '+platform)&&!/Android/i.test(ua);
    if(desktopComputer)return false;
    const mobileUa=/Android|iPhone|iPod|Mobile/i.test(ua);
    return touchSize()<=700&&(mobileUa||coarse()||anyCoarse());
  };

  // Compact layouts: digit-only pads fit in three rows on a phone.
  const integer=['1','2','3','4','5','6','7','8','9','0','⌫','Enter'];
  const signedInteger=['1','2','3','4','5','6','7','8','9','0','−','⌫','Enter'];
  const nthRuleKeys=['1','2','3','4','5','6','7','8','9','0','n','+','−','.','(',')','⌫','Enter'];
  const positiveDecimal=['1','2','3','4','5','6','7','8','9','0','.','⌫','Enter'];
  const signedDecimal=['1','2','3','4','5','6','7','8','9','0','−','.','⌫','Enter'];
  const probability=['1','2','3','4','5','6','7','8','9','0','/','%','.','⌫','Enter'];
  const algebra=['1','2','3','4','5','6','7','8','9','0','x','y','a','c','+','−','.','⌫','Enter'];
  const editOnly=['⌫','Enter'];

  const configs={
"multiplying-decimals-by-single-digit-whole-numbers.html":{selector:'input.weekly-input:not([type=hidden])',activateOnClick:true,keys:positiveDecimal,cols:5,enterSpan:2,caption:"Multiplying Decimals by Single-Digit Whole Numbers answer buttons"},
"writing-numbers-in-expanded-form.html":{selector:'input.weekly-input:not([type=hidden])',activateOnClick:true,keys:positiveDecimal,cols:5,enterSpan:2,caption:"Writing Numbers in Expanded Form answer buttons"},
"writing-calculations-from-number-lines.html":{selector:'input.weekly-input:not([type=hidden])',activateOnClick:true,keys:positiveDecimal,cols:5,enterSpan:2,caption:"Writing Calculations from Number Lines answer buttons"},
"multiplying-dividing-numbers-ending-in-zeros.html":{selector:'input.weekly-input:not([type=hidden])',activateOnClick:true,keys:positiveDecimal,cols:5,enterSpan:2,caption:"Multiplying and Dividing Numbers Ending in Zeros answer buttons"},
"adding-subtracting-decimals.html":{selector:'input.weekly-input:not([type=hidden])',activateOnClick:true,keys:positiveDecimal,cols:5,enterSpan:2,caption:"Adding and Subtracting Decimals answer buttons"},
"adding-subtracting-fractions-common-denominators.html":{selector:'input.weekly-input:not([type=hidden])',activateOnClick:true,keys:integer,cols:5,enterSpan:2,caption:"Adding and Subtracting Fractions with Common Denominators answer buttons"},
"adding-subtracting-fractions-from-illustrations.html":{selector:'input.weekly-input:not([type=hidden])',activateOnClick:true,keys:integer,cols:5,enterSpan:2,caption:"Adding and Subtracting Fractions from Illustrations answer buttons"},
"calculating-with-negative-numbers.html":{selector:'input.weekly-input:not([type=hidden])',activateOnClick:true,keys:signedInteger,cols:5,enterSpan:2,caption:"Calculating with Negative Numbers answer buttons"},
"divisibility-rules.html":{selector:'input.weekly-input:not([type=hidden])',activateOnClick:true,keys:positiveDecimal,cols:5,enterSpan:2,caption:"Divisibility Rules answer buttons"},
"multiplying-decimals-using-place-value.html":{selector:'input.weekly-input:not([type=hidden])',activateOnClick:true,keys:positiveDecimal,cols:5,enterSpan:2,caption:"Multiplying Decimals Using Place Value answer buttons"},
"converting-scientific-notation-to-ordinary-numbers.html":{selector:'input.weekly-input',activateOnClick:true,keys:positiveDecimal,cols:5,enterSpan:2,caption:"Scientific Notation to Ordinary Numbers answer buttons"},
"expressions-with-exponents.html":{selector:'input.weekly-input',activateOnClick:true,keys:[...signedInteger,'^','a','b','c','x','y','z'],cols:5,enterSpan:2,caption:"Multiplying Algebraic Expressions — Same Variable answer buttons"},
"fraction-number-line-challenge.html":{selector:'input.weekly-input',activateOnClick:true,keys:integer,cols:5,enterSpan:2,caption:"Fraction Number Line Challenge answer buttons"},
"multiplying-algebraic-expressions.html":{selector:'input.weekly-input',activateOnClick:true,keys:[...signedDecimal,'a','b','c','x','y','z'],cols:5,enterSpan:2,caption:"Multiplying Algebraic Expressions — Different Variables answer buttons"},
"expanding-single-brackets.html":{selector:'input.weekly-input',activateOnClick:true,keys:[...signedDecimal,'+','a','b','c','x','y','z'],cols:5,enterSpan:2,caption:"Expanding Single Brackets answer buttons"},
"converting-numbers-to-scientific-notation.html":{selector:'input.weekly-input',activateOnClick:true,keys:signedDecimal,cols:5,enterSpan:2,caption:"Converting Numbers to Scientific Notation answer buttons"},
"comparing-fractions.html":{selector:'input.weekly-input',activateOnClick:true,keys:['<','=','>','⌫','Enter'],cols:5,enterSpan:2,caption:"Comparing Fractions answer buttons"},
"calculations-with-powers.html":{selector:'input.weekly-input',activateOnClick:true,keys:signedDecimal,cols:5,enterSpan:2,caption:"Calculations with Powers answer buttons"},
"time-and-distance-journey-graphs.html":{selector:'input.weekly-input',activateOnClick:true,keys:integer,cols:5,enterSpan:2,caption:"Time and Distance: Journey Graphs answer buttons"},
"is-it-proportional.html":{selector:'input.weekly-input',activateOnClick:true,keys:[...positiveDecimal,'Yes','No'],cols:5,enterSpan:2,caption:"Proportionality: Is It Proportional? answer buttons"},
    "time-difference-practice.html":{selector:'input.batch-input',activateOnClick:true,keys:integer,cols:5,enterSpan:2,caption:"Time Difference Practice answer buttons"},
    "finding-equivalent-fractions.html":{selector:'input.batch-input',activateOnClick:true,keys:integer,cols:5,enterSpan:2,caption:"Finding Equivalent Fractions answer buttons"},
    "unitary-method-proportions.html":{selector:'input.batch-input',activateOnClick:true,keys:positiveDecimal,cols:5,enterSpan:2,caption:"Unitary Method Proportions answer buttons"},
    "plot-coordinates.html":{selector:'input.batch-input',activateOnClick:true,keys:signedInteger,cols:5,enterSpan:2,caption:"Plot Coordinates answer buttons"},
    "expressions-with-brackets.html":{selector:'input.batch-input',activateOnClick:true,keys:[...integer.slice(0,10),'a','b','n','x','y','z','+','−','⌫','Enter'],cols:5,enterSpan:2,caption:"Expressions With Brackets answer buttons"},
    'volume-cubes-cuboids.html':{selector:'input.cuboid-volume-answer',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Volume answer buttons'},
    'volume-triangular-prisms-pyramids.html':{selector:'input.prism-pyramid-answer',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Prism and pyramid volume answer buttons'},
    'metric-unit-conversions.html':{selector:'input.metric-answer',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Metric conversion answer buttons'},
    'square-cubic-unit-conversions.html':{selector:'input.metric-answer',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Square and cubic conversion answer buttons'},
    'adding-subtracting-algebraic-expressions.html':{selector:'input[id$="Answer"]',keys:algebra,cols:5,backspaceSpan:3,enterSpan:5,caption:'Algebra answer buttons'},
    'adding-subtracting-fractions.html':{selector:'input.answer-field',keys:integer,cols:5,enterSpan:3,caption:'Fraction answer buttons'},
    'area-triangles-quadrilaterals.html':{selector:'input.surface-answer',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Number answer buttons'},
    'basic-probability.html':{selector:'input[id$="Answer"]',keys:probability,cols:6,enterSpan:3,caption:'Probability answer buttons'},
    'converting-cubic-units-liters.html':{selector:'input[id$="Answer"]',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Number answer buttons'},
    'division-with-decimals.html':{selector:'input[id$="Answer"]',keys:integer,cols:5,enterSpan:3,caption:'Number answer buttons'},
    'convert-a-fraction.html':{selector:'input[id$="Answer"]',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Conversion answer buttons'},
    'convert-a-decimal.html':{selector:'input.answer-field,input[id$="Answer"]',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Conversion answer buttons'},
    'convert-a-percent.html':{selector:'input.answer-field,input[id$="Answer"]',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Conversion answer buttons'},
    'multiplying-fractions.html':{selector:'input.answer-field',keys:integer,cols:5,enterSpan:3,caption:'Fraction answer buttons'},
    'dividing-fractions.html':{selector:'input.answer-field',keys:integer,cols:5,enterSpan:3,caption:'Fraction answer buttons'},
    'expected-frequency.html':{selector:'input[id$="Answer"]',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Number answer buttons'},
    'order-of-operations.html':{selector:'input[id$="Input"]',keys:signedDecimal,cols:5,enterSpan:1,caption:'Number answer buttons'},
    'prime-factorization.html':{selector:'input[id$="Input"]',keys:editOnly,cols:3,enterSpan:1,caption:'Edit answer • use the prime buttons above'},
    'simplifying-fractions.html':{selector:'input.answer-field',keys:integer,cols:5,enterSpan:3,caption:'Fraction answer buttons'},
    'solving-equations-with-brackets.html':{selector:'input[id$="Input"]',keys:signedDecimal,cols:5,enterSpan:1,caption:'Equation answer buttons'},
    'surface-area-cuboids.html':{selector:'input.dimension-answer,input.surface-answer',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Number answer buttons'},
    'angles-straight-line.html':{selector:'input[id$="Answer"]',keys:integer,cols:5,enterSpan:3,caption:'Angle answer buttons'},
    'compound-probability.html':{selector:'input[id*="Branch"],input[id$="Whole"],input[id$="Num"],input[id$="Den"],input[id$="Decimal"],input[id$="Percent"]',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Probability answer buttons'},
    'converting-units-of-time.html':{selector:'input[id$="Answer"]',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Time answer buttons'},
    'finding-whole-from-percent-and-part.html':{selector:'input[id$="Answer"]',keys:integer,cols:5,enterSpan:3,caption:'Whole amount answer buttons'},
    // Weekly FAST FIVE production apps: always register every new app here.
    'finding-whole-from-fraction-and-part.html':{selector:'input[id$="Answer"]',keys:integer,cols:5,enterSpan:3,caption:'Whole amount answer buttons'},
    'calculating-a-fraction-of-an-amount.html':{selector:'input[id$="Answer"]',keys:integer,cols:5,enterSpan:3,caption:'Fraction of an amount answer buttons'},
    'calculating-a-percent-of-an-amount.html':{selector:'input[id$="Answer"]',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Percent of an amount answer buttons'},
    'converting-fractions-to-decimals-and-percents-with-calculator.html':{selector:'input[id$="Answer"]',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Decimal and percent answer buttons'},
    'finding-the-nth-term-rule.html':{selector:'input.nth-answer-input',keys:nthRuleKeys,cols:5,backspaceSpan:2,enterSpan:2,caption:'nth-term rule answer buttons'},
    'calculating-terms-using-nth-term-rule.html':{selector:'input.seq-answer-input',keys:signedInteger,cols:5,enterSpan:2,caption:'Sequence term answer buttons'},
    'perimeter-of-circle-portions.html':{selector:'input.perimeter-portion-answer',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Perimeter answer buttons'},
    'area-of-circle-portions.html':{selector:'input.portion-answer',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Shaded area answer buttons'},
    'circumference-of-circles.html':{selector:'input.circumference-answer',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Circumference answer buttons'},
    'area-of-circles.html':{selector:'input.area-circle-answer',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Circle area answer buttons'},
    'rounding.html':{selector:'input[id$="Answer"]',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Rounding answer buttons'},
    'percent-increase-and-decrease.html':{selector:'input[id$="Answer"]',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Percent increase and decrease answer buttons'},

    'missing-interior-angles.html':{selector:'input[id$="Answer"]',keys:integer,cols:5,enterSpan:3,caption:'Angle answer buttons'},
    'calculating-interest.html':{selector:'input[id$="Answer"]',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Interest answer buttons'},
    'calculating-percent-change.html':{selector:'input[id$="Answer"]',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Percent answer buttons'},
    'equations-with-variables-on-both-sides.html':{selector:'input[id$="Answer"]',keys:signedDecimal,cols:5,enterSpan:1,caption:'Equation answer buttons'},
    'common-ratio-in-patterns.html':{selector:'input[id$="Answer"]',keys:signedDecimal,cols:5,enterSpan:1,caption:'Pattern answer buttons'},
    'common-difference-in-patterns.html':{selector:'input[id$="Answer"]',keys:signedDecimal,cols:5,enterSpan:1,caption:'Pattern answer buttons'},
    'evaluating-algebraic-expressions.html':{selector:'input[id$="Answer"]',keys:signedDecimal,cols:5,enterSpan:1,caption:'Number answer buttons'},
    'real-diagram-distances-scale.html':{selector:'input[id$="Answer"]',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Scale answer buttons'},
    'speed-distance-time.html':{selector:'input[id$="Answer"]',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Number answer buttons'},
    'surface-area-cylinders.html':{selector:'input[id$="Answer"]',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Number answer buttons'},
    'two-step-equations.html':{selector:'input[id$="Answer"]',keys:signedDecimal,cols:5,enterSpan:1,caption:'Equation answer buttons'},
    'vertically-opposite-angles.html':{selector:'input[data-answer-index]',keys:integer,cols:5,enterSpan:3,caption:'Angle answer buttons'},
    'scale-conversion.html':{selector:'input.scale-conversion-answer',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Scale conversion answer buttons'},
    'volume-spheres.html':{selector:'input.sphere-volume-answer',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Sphere volume answer buttons'},
    'volume-cylinders.html':{selector:'input.cylinder-cone-answer',keys:positiveDecimal,cols:5,enterSpan:2,caption:'Cylinder and cone volume answer buttons'}
  };

  const cfg=configs[page];
  if(!cfg)return;

  let activeInput=null;
  let pad=null;
  let grid=null;
  let caption=null;
  const original=new WeakMap();

  function eligible(node){return !!node&&node.matches?.(cfg.selector)}
  function visible(node){return !!node&&(node.offsetParent!==null||node.getClientRects?.().length)}

  function saveOriginal(input){
    if(original.has(input))return;
    original.set(input,{readOnly:input.readOnly,inputmode:input.getAttribute('inputmode')});
  }
  function prepareInput(input){
    if(!eligible(input)||!isPhoneTarget())return;
    saveOriginal(input);
    input.readOnly=true;
    input.setAttribute('inputmode','none');
    input.dataset.mmmPhonePad='1';
  }
  function restoreInput(input){
    const o=original.get(input);if(!o)return;
    input.readOnly=!!o.readOnly;
    if(o.inputmode==null)input.removeAttribute('inputmode');else input.setAttribute('inputmode',o.inputmode);
    delete input.dataset.mmmPhonePad;
  }
  function restoreAll(){document.querySelectorAll(cfg.selector).forEach(restoreInput)}

  function inputLabel(input){
    const label=(input?.getAttribute('aria-label')||input?.placeholder||'').trim();
    if(!label)return cfg.caption||'Answer buttons';
    // Multi-box fraction/dimension apps benefit from showing which box receives the digits.
    const multi=document.querySelectorAll(cfg.selector).length>1;
    return multi?`${cfg.caption||'Answer buttons'} · ${label}`:(cfg.caption||'Answer buttons');
  }

  function ensurePad(){
    if(pad)return pad;
    pad=document.createElement('div');
    pad.id='mmmMobileKeypad';
    pad.className='mmm-embedded-answer-pad';
    pad.setAttribute('role','group');
    pad.setAttribute('aria-label','On-screen answer buttons');
    pad.style.setProperty('--mmm-keypad-cols',String(cfg.cols||5));
    caption=document.createElement('div');
    caption.className='mmm-keypad-caption';
    caption.textContent=cfg.caption||'Answer buttons';
    grid=document.createElement('div');
    grid.className='mmm-keypad-grid';

    cfg.keys.forEach(label=>{
      const b=document.createElement('button');
      b.type='button';
      b.className='mmm-key';
      b.dataset.key=label;
      b.textContent=label==='⌫'?'←':label;
      if(label==='⌫'){
        b.classList.add('mmm-key-action','mmm-key-backspace');
        b.style.gridColumn='span '+Math.max(1,Number(cfg.backspaceSpan)||2);
      }
      if(label==='Enter'){
        b.classList.add('mmm-key-enter');
        b.setAttribute('aria-label','Check or next');
        const span=Math.max(1,Number(cfg.enterSpan)||1);
        if(span>1)b.style.gridColumn='span '+span;
      }
      if(label==='⌫')b.setAttribute('aria-label','Backspace');
      grid.appendChild(b);
    });
    pad.append(caption,grid);

    const press=e=>{
      const btn=e.target.closest('.mmm-key');
      if(!btn||!activeInput)return;
      e.preventDefault();
      e.stopPropagation();
      btn.classList.add('is-pressed');
      setTimeout(()=>btn.classList.remove('is-pressed'),80);
      const key=btn.dataset.key||'';
      hapticKey(key);
      handleKey(key);
    };
    // Touch browsers often dispatch pointerdown AND a click with detail=0.
    // Do not process that click twice. Preserve detail=0 keyboard activation.
    if(cfg.activateOnClick){
      // Assess the answer after a touch is released, before feedback changes the layout.
      grid.addEventListener('click',press);
      return pad;
    }
    let lastPointerButton=null, lastPointerTime=0;
    grid.addEventListener('pointerdown',e=>{
      lastPointerButton=e.target.closest('.mmm-key');
      lastPointerTime=Date.now();
      press(e);
    },{passive:false});
    grid.addEventListener('click',e=>{
      if(e.detail!==0)return;
      const button=e.target.closest('.mmm-key');
      if(button&&button===lastPointerButton&&Date.now()-lastPointerTime<500)return;
      press(e);
    });
    return pad;
  }

  function mountAnchor(input){
    // Keep the phone pad below the complete answer area, not inside a single input box.
    // The first group covers newer/multi-field apps; the second preserves the established apps.
    const grouped=input.closest('.nth-answer-row,.seq-answer-row,.angle-multi-answer,.probability-answer-stage,.compound-tree-wrap,.eval-answer-row,.scale-answer-row,.cyl-answer-row,.eq-answer-row,.sdt-answer-row,.angle-answer-row,.pct-answer-row,.seq-answer-row,.whole-answer-row');
    if(grouped)return grouped;
    return input.closest('.fraction-answer-entry,.numeric-answer-entry,.reverse-answer-entry,.prime-answer-wrap,.row')||input;
  }
  function mountPad(input){
    ensurePad();
    const anchor=mountAnchor(input);
    if(!anchor||!anchor.parentNode)return;
    if(anchor.nextElementSibling!==pad)anchor.insertAdjacentElement('afterend',pad);
    const nextCaption=inputLabel(input);
    if(caption.textContent!==nextCaption)caption.textContent=nextCaption;
    pad.classList.add('mmm-keypad-visible');
    document.documentElement.classList.add('mmm-phone-answer-pad');
    updateResolvedState();
  }
  function hidePad(){
    if(pad)pad.classList.remove('mmm-keypad-visible');
    document.documentElement.classList.remove('mmm-phone-answer-pad');
  }

  function activate(input,{focus=false}={}){
    if(!isPhoneTarget()||!eligible(input))return;
    prepareInput(input);
    activeInput=input;
    mountPad(input);
    if(focus){
      try{input.focus({preventScroll:true})}catch(_){input.focus()}
      const end=input.value.length;
      try{input.setSelectionRange(end,end)}catch(_){ }
    }
  }

  function selection(input){
    const len=input.value.length;
    let s=typeof input.selectionStart==='number'?input.selectionStart:len;
    let e=typeof input.selectionEnd==='number'?input.selectionEnd:s;
    return [s,e];
  }
  function setValue(input,value,cursor){
    input.value=value;
    try{input.setSelectionRange(cursor,cursor)}catch(e){}
    input.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function insert(text){
    const input=activeInput;if(!input||input.disabled)return;
    const [s,e]=selection(input),v=input.value;
    setValue(input,v.slice(0,s)+text+v.slice(e),s+text.length);
  }
  function backspace(){
    const input=activeInput;if(!input||input.disabled)return;
    const [s,e]=selection(input),v=input.value;
    if(s!==e){setValue(input,v.slice(0,s)+v.slice(e),s);return}
    if(s>0)setValue(input,v.slice(0,s-1)+v.slice(e),s-1);
  }
  function relatedNext(input){
    if(!input)return null;
    const id=input.id||'';
    const prefix=id.replace(/(?:Answer|Input|Whole|Numerator|Denominator|Length|Width|Height)$/,'');
    const byId=prefix?document.getElementById(prefix+'Next'):null;
    if(byId&&!byId.classList.contains('hidden')&&!byId.disabled)return byId;
    const scope=input.closest('[id$="Body"],.level-body,.level-card,.card')||document;
    return Array.from(scope.querySelectorAll('button[id$="Next"]')).find(b=>!b.classList.contains('hidden')&&!b.disabled)||null;
  }
  function sendEnter(){
    const input=activeInput;if(!input)return;
    const next=relatedNext(input);
    if(input.disabled&&next){next.click();return}
    // Existing app key handlers preserve each app's normal Enter behavior.
    const ev=new KeyboardEvent('keydown',{key:'Enter',code:'Enter',bubbles:true,cancelable:true});
    input.dispatchEvent(ev);
    setTimeout(updateResolvedState,0);
  }
  function hapticKey(key){
    try{
      if(typeof navigator.vibrate==='function')navigator.vibrate(key==='Enter'?12:7);
    }catch(_){ }
  }
  function handleKey(key){
    if(!activeInput)return;
    if(key==='Enter'){sendEnter();return}
    if(activeInput.disabled)return;
    if(key==='⌫'){backspace();return}
    if(key==='−'){insert('-');return}
    insert(key);
  }

  function updateResolvedState(){
    if(!pad)return;
    const resolved=!!activeInput?.disabled;
    pad.classList.toggle('mmm-pad-resolved',resolved);
    grid?.querySelectorAll('.mmm-key').forEach(btn=>{
      const blocked=resolved&&btn.dataset.key!=='Enter';
      btn.disabled=blocked;
      btn.setAttribute('aria-disabled',String(blocked));
    });
  }

  function sync(){
    if(!isPhoneTarget()){
      restoreAll();activeInput=null;hidePad();return;
    }
    document.documentElement.classList.add('mmm-phone-answer-pad');
    const inputs=Array.from(document.querySelectorAll(cfg.selector)).filter(visible);
    inputs.forEach(prepareInput);
    if(!inputs.length){activeInput=null;hidePad();return}

    // Keep the current target through answer resolution so the embedded Enter
    // button can still advance to the next problem.
    if(!activeInput||!document.contains(activeInput)||!inputs.includes(activeInput)){
      const focused=document.activeElement;
      activeInput=eligible(focused)&&inputs.includes(focused)?focused:(inputs.find(i=>!i.disabled)||inputs[0]);
    }
    if(activeInput)mountPad(activeInput);
  }

  // Tapping an answer box chooses the target but never opens the phone keyboard.
  document.addEventListener('pointerdown',e=>{
    const input=e.target.closest?.(cfg.selector);
    if(!input||!isPhoneTarget())return;
    prepareInput(input);
    e.preventDefault();
    activate(input,{focus:true});
  },true);
  document.addEventListener('focus',e=>{
    if(eligible(e.target)&&isPhoneTarget())prepareInput(e.target);
  },true);
  document.addEventListener('focusin',e=>{
    if(eligible(e.target)&&isPhoneTarget())activate(e.target);
  });

  // If a real hardware keyboard is connected to the phone, allow normal typing.
  document.addEventListener('keydown',e=>{
    if(!e.isTrusted)return;
    const input=e.target;
    if(!eligible(input)||input.dataset.mmmPhonePad!=='1')return;
    const key=e.key||'';
    const hardwareInputKey=key.length===1||['Backspace','Delete','Enter','ArrowLeft','ArrowRight','Home','End'].includes(key);
    if(!hardwareInputKey)return;
    restoreInput(input);
  },true);

  document.addEventListener('click',e=>{
    if(e.target.closest?.('button[id$=\"Check\"]'))setTimeout(updateResolvedState,0);
  },true);

  const mo=new MutationObserver(sync);
  mo.observe(document.body,{childList:true,subtree:true});
  window.addEventListener('resize',sync,{passive:true});
  window.addEventListener('orientationchange',sync,{passive:true});
  sync();
})();
