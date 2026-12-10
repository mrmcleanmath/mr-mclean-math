const originalPlace=(()=>{function randInt(a,b){ return Math.floor(Math.random()*(b-a+1))+a; }
    function pick(arr){ return arr[randInt(0, arr.length-1)]; }

    const MODE_HINTS = {
      foundation: 'Simple decimal multiplication. The multiplication part stays very straightforward.',
      core: 'More variety with tenths and hundredths, but the multiplication still stays manageable.',
      challenge: 'More careful decimal placement, often with leading zeros or numbers ending in zeros.'
    };

    const MODE_DISPLAY = {
      foundation: 'Foundation',
      core: 'Core',
      challenge: 'Challenge'
    };

    const MULTI_DIGIT_POOL = [
      12,14,15,16,18,21,24,25,27,32,35,36,42,45,48,54,63,72,75,84
    ];

    const FOUNDATION_FRIENDLY_WHOLE_POOL = [
      10,12,14,15,16,18,20,24,25,30,40,50
    ];

    const ZERO_ENDING_POOL = [10,20,30,40,50,60,70,80,90,100,200,300,400,500,600,700,800,900];

    const state = {
      mode: 'foundation',
      current: null,
      answered: 0,
      correct: 0,
      incorrect: 0,
      awaitingNext: false,
      wrongLog: []
    };

    function digitsToDecimalString(n, dp){
      let s = String(n);
      if (dp === 0) return addThousands(s);
      if (s.length <= dp){
        s = '0'.repeat(dp - s.length + 1) + s;
      }
      const split = s.length - dp;
      const intPart = s.slice(0, split);
      const decPart = s.slice(split).replace(/0+$/, '');
      return decPart ? addThousands(intPart) + '.' + decPart : addThousands(intPart);
    }

    function addThousands(intStr){
      return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    }

    function makeFactor(rawDigits, dp){
      return {
        digits: rawDigits,
        dp,
        display: digitsToDecimalString(rawDigits, dp)
      };
    }

    function canUseDp(rawDigits, dp){
      if (dp === 0) return true;
      return rawDigits % 10 !== 0;
    }

    function normalizeAnswer(raw){
      raw = (raw || '').trim();
      if (!raw) return {ok:false, reason:'Enter an answer.'};
      raw = raw.replace(/,/g, '.').replace(/\s+/g, '');
      if (!/^\d*\.?\d+$/.test(raw) && !/^\d+\.?\d*$/.test(raw)){
        return {ok:false, reason:'Use a number only.'};
      }
      if ((raw.match(/\./g) || []).length > 1){
        return {ok:false, reason:'Too many decimal points.'};
      }
      if (raw.startsWith('.')) raw = '0' + raw;
      let [intPart, decPart=''] = raw.split('.');
      intPart = intPart.replace(/^0+(?=\d)/, '');
      decPart = decPart.replace(/0+$/, '');
      if (intPart === '') intPart = '0';
      const canonical = decPart ? intPart + '.' + decPart : intPart;
      return {ok:true, canonical};
    }

    function exactAnswerFromProblem(problem){
      const product = problem.a.digits * problem.b.digits;
      const totalDp = problem.a.dp + problem.b.dp;
      return digitsToDecimalString(product, totalDp).replace(/ /g, '');
    }

    function createProblemFromInts(aDigits, aDp, bDigits, bDp, family){
      const a = makeFactor(aDigits, aDp);
      const b = makeFactor(bDigits, bDp);
      const answer = exactAnswerFromProblem({a,b});
      const productDigits = aDigits * bDigits;
      const totalDp = aDp + bDp;
      return {
        a, b, answer, family, totalDp, productDigits,
        text: `${a.display} × ${b.display} = ?`,
        strippedA: String(aDigits),
        strippedB: String(bDigits),
        integerProduct: String(productDigits)
      };
    }

    function genFoundation(){
      const t = pick(['single-single-one-dec','friendly-multi-single-one-dec','single-single-two-dec']);
      if (t === 'single-single-one-dec'){
        const a = randInt(2,9), b = randInt(2,9);
        const flip = Math.random() < 0.5;
        return createProblemFromInts(a, flip ? 1 : 0, b, flip ? 0 : 1, t);
      }
      if (t === 'friendly-multi-single-one-dec'){
        const a = pick(FOUNDATION_FRIENDLY_WHOLE_POOL);
        const friendlySingleDigits = [2,3,4,5,6,7,8,9].filter(b => (a * b) % 10 === 0);
        const b = pick(friendlySingleDigits);
        return createProblemFromInts(a, 0, b, 1, t);
      }
      const a = randInt(2,9), b = randInt(2,9);
      return createProblemFromInts(a, 1, b, 1, t);
    }

    function genCore(){
      const t = pick(['multi-single-one-dec','multi-single-mixed','single-single-hundredths','decimal-decimal-mixed']);
      if (t === 'multi-single-one-dec'){
        const a = pick(MULTI_DIGIT_POOL), b = randInt(2,9);
        const options = [{aDp:0,bDp:1}];
        if (canUseDp(a,1)) options.push({aDp:1,bDp:0});
        const choice = pick(options);
        return createProblemFromInts(a, choice.aDp, b, choice.bDp, t);
      }
      if (t === 'multi-single-mixed'){
        const a = pick(MULTI_DIGIT_POOL), b = randInt(2,9);
        const options = [{aDp:0,bDp:1},{aDp:0,bDp:2}];
        if (canUseDp(a,1)) options.push({aDp:1,bDp:0},{aDp:1,bDp:1});
        if (canUseDp(a,2)) options.push({aDp:2,bDp:0});
        const choice = pick(options);
        return createProblemFromInts(a, choice.aDp, b, choice.bDp, t);
      }
      if (t === 'single-single-hundredths'){
        const a = randInt(2,9), b = randInt(2,9);
        const choice = pick([{aDp:2,bDp:0},{aDp:2,bDp:1},{aDp:1,bDp:1}]);
        return createProblemFromInts(a, choice.aDp, b, choice.bDp, t);
      }
      const a = pick(MULTI_DIGIT_POOL), b = randInt(2,9);
      const options = [];
      if (canUseDp(a,1)) options.push({aDp:1,bDp:1},{aDp:1,bDp:2});
      if (canUseDp(a,2)) options.push({aDp:2,bDp:1});
      if (!options.length) options.push({aDp:0,bDp:2});
      const choice = pick(options);
      return createProblemFromInts(a, choice.aDp, b, choice.bDp, t);
    }

    function genChallenge(){
      const t = pick(['zero-ending-factor','leading-zero-decimal','challenge-mixed']);
      if (t === 'zero-ending-factor'){
        const a = pick([2,3,4,5,6,7,8,9,12,15,18,24,25,75]);
        const b = pick(ZERO_ENDING_POOL);
        const options = [{aDp:1,bDp:0},{aDp:2,bDp:0}];
        if (canUseDp(a,3)) options.push({aDp:3,bDp:0});
        const choice = pick(options.filter(o => canUseDp(a, o.aDp)));
        return createProblemFromInts(a, choice.aDp, b, choice.bDp, t);
      }
      if (t === 'leading-zero-decimal'){
        const a = randInt(2,9);
        const b = pick([100,200,300,400,500,600,700,800,900]);
        const aDp = pick([2,3]);
        return createProblemFromInts(a, aDp, b, 0, t);
      }
      const a = pick([12,15,18,24,25,32,35,42,45,48,54,75]);
      const b = pick([4,5,6,7,8,9,40,50,60,70,80,90,400,500,600,700,800,900]);
      let options = [];
      if (String(b).endsWith('0')){
        options = [{aDp:1,bDp:0},{aDp:2,bDp:0}];
        if (canUseDp(a,3)) options.push({aDp:3,bDp:0});
        options = options.filter(o => canUseDp(a, o.aDp));
      } else {
        options = [{aDp:1,bDp:1},{aDp:2,bDp:1},{aDp:2,bDp:0}].filter(o => canUseDp(a,o.aDp));
      }
      if (!options.length) options = [{aDp:0,bDp:1}];
      const choice = pick(options);
      return createProblemFromInts(a, choice.aDp, b, choice.bDp, t);
    }

    function generateProblem(mode){
      if (mode === 'foundation') return genFoundation();
      if (mode === 'core') return genCore();
      return genChallenge();
    }

    function isAllowedUnderlying(problem){
      const a = problem.a.digits;
      const b = problem.b.digits;
      const digitsA = String(a).length;
      const digitsB = String(b).length;
      const bothSingle = digitsA === 1 && digitsB === 1;
      const multiSingle = (digitsA >= 2 && digitsB === 1) || (digitsB >= 2 && digitsA === 1);
      const zeroEndingAllowed = ((digitsA >= 2 && /0+$/.test(String(a))) || (digitsB >= 2 && /0+$/.test(String(b))));
      if (bothSingle) return true;
      if (multiSingle) return true;
      if (zeroEndingAllowed) return true;
      return false;
    }

    return generateProblem;})();
window.practiceModel=window.tenAppModel("place","Multiplying Decimals Using Place Value",originalPlace);