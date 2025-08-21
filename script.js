(() => {
  const boardEl = document.getElementById("board");
  const cells = [...document.querySelectorAll(".cell")];
  const msg = document.getElementById("message");
  const scoreX = document.getElementById("scoreX");
  const scoreO = document.getElementById("scoreO");
  const scoreD = document.getElementById("scoreD");
  const modeSel = document.getElementById("mode");
  const youPlaySel = document.getElementById("youPlay");
  const newGameBtn = document.getElementById("newGame");
  const resetScoreBtn = document.getElementById("resetScore");
  const themeToggle = document.getElementById("themeToggle");

  const WIN_LINES = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6],
  ];

  let board = Array(9).fill("");
  let current = "X";
  let lock = false;
  let scores = { X:0, O:0, D:0 };

  function render(){
    board.forEach((v,i)=>{
      const c = cells[i];
      c.textContent = v;
      c.classList.toggle("x", v==="X");
      c.classList.toggle("o", v==="O");
      c.disabled = v !== "" || lock;
    });
    scoreX.textContent = scores.X;
    scoreO.textContent = scores.O;
    scoreD.textContent = scores.D;
    msg.innerHTML = lock ? msg.innerHTML : `Your turn: <b>${current}</b>`;
  }

  function winner(b=board){
    for (const line of WIN_LINES){
      const [a,bb,cc] = line;
      if (b[a] && b[a]===b[bb] && b[a]===b[cc]) return {player:b[a], line};
    }
    if (b.every(v=>v)) return {player:"D", line:null};
    return null;
  }

  function setMessage(text, colorVar=null){
    msg.textContent = text;
    msg.style.color = colorVar ? `var(${colorVar})` : "var(--muted)";
  }

  function play(i){
    if (lock || board[i]) return;
    board[i] = current;
    render();
    const w = winner();
    if (w){
      lock = true;
      if (w.player === "D"){
        scores.D++;
        setMessage("It's a draw.", "--accent");
      }else{
        scores[w.player]++;
        setMessage(`${w.player} wins!`, w.player==="X"?"--x":"--o");
      }
      render();
      return;
    }
    current = current === "X" ? "O" : "X";
    render();
    maybeBot();
  }

  function emptyIndices(b){ return b.map((v,i)=>v?null:i).filter(v=>v!==null); }

  function bestMoveSmart(me, opp){
    let best = {score:-Infinity, index:null};
    for (const i of emptyIndices(board)){
      board[i] = me;
      const score = minimax(board, false, me, opp, 0);
      board[i] = "";
      if (score > best.score){ best = {score, index:i}; }
    }
    return best.index;
  }

  function minimax(b, isMax, me, opp, depth){
    const w = winner(b);
    if (w){
      if (w.player === me) return 10 - depth;
      if (w.player === opp) return depth - 10;
      return 0;
    }
    const moves = emptyIndices(b);
    if (isMax){
      let best = -Infinity;
      for (const i of moves){
        b[i] = me;
        best = Math.max(best, minimax(b, false, me, opp, depth+1));
        b[i] = "";
      }
      return best;
    } else {
      let best = Infinity;
      for (const i of moves){
        b[i] = opp;
        best = Math.min(best, minimax(b, true, me, opp, depth+1));
        b[i] = "";
      }
      return best;
    }
  }

  function botTurn(){
    const mode = modeSel.value;
    const youPlay = youPlaySel.value;
    const bot = youPlay === "X" ? "O" : "X";
    if (mode === "pvp" || current !== bot) return;

    lock = true;
    setTimeout(()=>{
      const index = (mode === "bot-easy")
        ? randomMove()
        : bestMoveSmart(bot, youPlay);
      lock = false;
      play(index);
    }, 300);
  }

  function randomMove(){ return emptyIndices(board)[Math.floor(Math.random()*emptyIndices(board).length)]; }
  function maybeBot(){ botTurn(); }

  function newGame(){
    board = Array(9).fill("");
    lock = false;
    current = "X";
    render();
    const you = youPlaySel.value;
    if (modeSel.value !== "pvp" && you === "O"){
      setMessage("Bot starts as X", "--accent");
      botTurn();
    } else {
      setMessage(`Your turn: ${current}`);
    }
  }

  // EVENTS
  cells.forEach(c => c.addEventListener("click", () => play(+c.dataset.i)));
  newGameBtn.addEventListener("click", newGame);
  resetScoreBtn.addEventListener("click", () => { scores = {X:0,O:0,D:0}; render(); });
  modeSel.addEventListener("change", newGame);
  youPlaySel.addEventListener("change", newGame);

  themeToggle.addEventListener("click", () => {
    const isLight = document.documentElement.classList.toggle("light");
    themeToggle.textContent = isLight ? "🌙" : "🌓";
  });

  window.addEventListener("keydown", (e)=>{
    const k = e.key.toLowerCase();
    if (k >= '1' && k <= '9') play(parseInt(k,10)-1);
    else if (k==='n') newGame();
    else if (k==='t') themeToggle.click();
  });

  newGame();
})();
