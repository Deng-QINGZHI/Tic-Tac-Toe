const WIN_LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

let board = Array(9).fill(" ");
let current = "X";
let gameOver = false;

/* DOM */
const statusEl = document.getElementById("status");
const boardEl = document.getElementById("board");
const resetBtn = document.getElementById("reset");

/* 音乐 */
const bgm = document.getElementById("bgm");
const musicBtn = document.getElementById("musicBtn");
let musicEnabled = true;
let musicStarted = false;

/* 对话框 */
const overlay = document.getElementById("overlay");
const dialogText = document.getElementById("dialogText");
const dialogBtn = document.getElementById("dialogBtn");

/* ===== 音乐 ===== */
function tryStartMusic(){
  if(!musicEnabled || musicStarted) return;
  bgm.volume = 0.35;
  bgm.play().then(() => musicStarted = true).catch(()=>{});
}

function toggleMusic(){
  musicEnabled = !musicEnabled;
  if(musicEnabled){
    musicBtn.textContent = "🔊 音乐：开";
    musicStarted = false;
    tryStartMusic();
  }else{
    musicBtn.textContent = "🔇 音乐：关";
    bgm.pause();
  }
}
musicBtn.addEventListener("click", toggleMusic);

/* ===== 游戏 ===== */
function renderBoard(){
  boardEl.innerHTML = "";
  for(let i=0;i<9;i++){
    const btn = document.createElement("button");
    btn.className = "cell";

    const v = board[i];
    btn.textContent = v === " " ? "" : v;
    if(v === "X") btn.classList.add("x");
    if(v === "O") btn.classList.add("o");

    btn.disabled = gameOver || v !== " ";
    btn.addEventListener("click", () => handleClick(i));
    boardEl.appendChild(btn);
  }
}

function checkWinner(b){
  for(const line of WIN_LINES){
    const [a,c,d] = line;
    if(b[a] !== " " && b[a] === b[c] && b[a] === b[d]){
      return { winner:b[a], line };
    }
  }
  return { winner:null, line:null };
}

function isDraw(b){
  return !b.includes(" ") && !checkWinner(b).winner;
}

function highlightWin(line){
  const cells = boardEl.querySelectorAll(".cell");
  line.forEach(i => cells[i].classList.add("win"));
}

/* ===== 自定义居中对话框（带颜色） ===== */
function showDialog(text, winner){
  // 清理旧颜色
  dialogText.classList.remove("win-x", "win-o");

  // 设置文案
  dialogText.textContent = text;

  // 根据赢家给对话框文字上色：X红 / O蓝 / 其它不加类（平局默认）
  if(winner === "X") dialogText.classList.add("win-x");
  if(winner === "O") dialogText.classList.add("win-o");

  overlay.classList.remove("hidden");
}

function hideDialog(){
  overlay.classList.add("hidden");
}

/* ===== 游戏结束 ===== */
function endGame(msg, winner, winLine){
  gameOver = true;
  renderBoard();
  if(winLine) highlightWin(winLine);
  showDialog(msg, winner);
}

dialogBtn.addEventListener("click", hideDialog);

/* ===== 点击处理 ===== */
function handleClick(i){
  tryStartMusic();
  if(gameOver || board[i] !== " ") return;

  board[i] = current;

  const { winner, line } = checkWinner(board);
  if(winner){
    endGame(`${winner} 获胜！`, winner, line);
    return;
  }
  if(isDraw(board)){
    endGame("平局！", null, null);
    return;
  }

  current = current === "X" ? "O" : "X";
  statusEl.textContent = `轮到：${current}`;
  renderBoard();
}

function reset(){
  board = Array(9).fill(" ");
  current = "X";
  gameOver = false;
  statusEl.textContent = "轮到：X";
  hideDialog();
  renderBoard();
}

resetBtn.addEventListener("click", reset);

/* 初始化 */
reset();
