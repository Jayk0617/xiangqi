// 棋子类型常量
const EMPTY = 0;
const R_GENERAL = 1;  // 红帅
const R_ADVISOR = 2;  // 红士
const R_ELEPHANT = 3; // 红相
const R_HORSE = 4;    // 红马
const R_CHARIOT = 5;  // 红车
const R_CANNON = 6;   // 红炮
const R_SOLDIER = 7;  // 红兵

const B_GENERAL = 8;  // 黑将
const B_ADVISOR = 9;  // 黑士
const B_ELEPHANT = 10; // 黑象
const B_HORSE = 11;   // 黑马
const B_CHARIOT = 12; // 黑车
const B_CANNON = 13;  // 黑炮
const B_SOLDIER = 14; // 黑卒

// 玩家常量
const RED = 1;
const BLACK = 2;

// 游戏状态
let gameState = {
    board: Array(10).fill().map(() => Array(9).fill(EMPTY)),
    currentPlayer: RED,
    selectedPiece: null,
    gameOver: false
};

// 棋子名称映射
const pieceNames = {
    [R_GENERAL]: '帅',
    [R_ADVISOR]: '仕',
    [R_ELEPHANT]: '相',
    [R_HORSE]: '马',
    [R_CHARIOT]: '车',
    [R_CANNON]: '炮',
    [R_SOLDIER]: '兵',
    [B_GENERAL]: '将',
    [B_ADVISOR]: '士',
    [B_ELEPHANT]: '象',
    [B_HORSE]: '马',
    [B_CHARIOT]: '车',
    [B_CANNON]: '炮',
    [B_SOLDIER]: '卒'
};

// 初始化棋盘
function initializeBoard() {
    // 清空棋盘
    gameState.board = Array(10).fill().map(() => Array(9).fill(EMPTY));
    
    // 放置红方棋子
    gameState.board[9][4] = R_GENERAL;
    gameState.board[9][3] = R_ADVISOR;
    gameState.board[9][5] = R_ADVISOR;
    gameState.board[9][2] = R_ELEPHANT;
    gameState.board[9][6] = R_ELEPHANT;
    gameState.board[9][1] = R_HORSE;
    gameState.board[9][7] = R_HORSE;
    gameState.board[9][0] = R_CHARIOT;
    gameState.board[9][8] = R_CHARIOT;
    gameState.board[7][1] = R_CANNON;
    gameState.board[7][7] = R_CANNON;
    gameState.board[6][0] = R_SOLDIER;
    gameState.board[6][2] = R_SOLDIER;
    gameState.board[6][4] = R_SOLDIER;
    gameState.board[6][6] = R_SOLDIER;
    gameState.board[6][8] = R_SOLDIER;
    
    // 放置黑方棋子
    gameState.board[0][4] = B_GENERAL;
    gameState.board[0][3] = B_ADVISOR;
    gameState.board[0][5] = B_ADVISOR;
    gameState.board[0][2] = B_ELEPHANT;
    gameState.board[0][6] = B_ELEPHANT;
    gameState.board[0][1] = B_HORSE;
    gameState.board[0][7] = B_HORSE;
    gameState.board[0][0] = B_CHARIOT;
    gameState.board[0][8] = B_CHARIOT;
    gameState.board[2][1] = B_CANNON;
    gameState.board[2][7] = B_CANNON;
    gameState.board[3][0] = B_SOLDIER;
    gameState.board[3][2] = B_SOLDIER;
    gameState.board[3][4] = B_SOLDIER;
    gameState.board[3][6] = B_SOLDIER;
    gameState.board[3][8] = B_SOLDIER;
    
    gameState.currentPlayer = RED;
    gameState.selectedPiece = null;
    gameState.gameOver = false;
    
    renderBoard();
    updatePlayerTurn();
    document.getElementById('game-over').style.display = 'none';
}

// 渲染棋盘
function renderBoard() {
    const chessboard = document.getElementById('chessboard');
    chessboard.innerHTML = '';
    
    for (let row = 0; row < 10; row++) {
        for (let col = 0; col < 9; col++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            
            // 添加楚河汉界
            if (row === 4 || row === 5) {
                const river = document.createElement('div');
                river.classList.add('river');
                const riverText = document.createElement('div');
                riverText.classList.add('river-text');
                if (col >= 3 && col <= 5) {
                    riverText.textContent = row === 4 ? '楚 河' : '汉 界';
                    river.appendChild(riverText);
                    cell.appendChild(river);
                }
            }
            
            cell.dataset.row = row;
            cell.dataset.col = col;
            
            // 添加点击事件
            cell.addEventListener('click', () => handleCellClick(row, col));
            
            // 放置棋子
            const pieceType = gameState.board[row][col];
            if (pieceType !== EMPTY) {
                const piece = document.createElement('div');
                piece.classList.add('piece');
                piece.classList.add(pieceType <= 7 ? 'red' : 'black');
                piece.textContent = pieceNames[pieceType];
                piece.dataset.type = pieceType;
                
                cell.appendChild(piece);
            }
            
            chessboard.appendChild(cell);
        }
    }
}

// 处理单元格点击
function handleCellClick(row, col) {
    if (gameState.gameOver) return;
    
    const clickedPiece = gameState.board[row][col];
    const isCurrentPlayerPiece = clickedPiece !== EMPTY && 
                               ((gameState.currentPlayer === RED && clickedPiece <= 7) || 
                                (gameState.currentPlayer === BLACK && clickedPiece >= 8));
    
    // 如果点击的是当前玩家的棋子，则选择它
    if (isCurrentPlayerPiece) {
        selectPiece(row, col);
        return;
    }
    
    // 如果已经选择了棋子，尝试移动
    if (gameState.selectedPiece) {
        const [fromRow, fromCol] = gameState.selectedPiece;
        if (isValidMove(fromRow, fromCol, row, col)) {
            movePiece(fromRow, fromCol, row, col);
            checkGameOver();
            if (!gameState.gameOver) {
                switchPlayer();
            }
        }
        deselectPiece();
    }
}

// 选择棋子
function selectPiece(row, col) {
    deselectPiece();
    gameState.selectedPiece = [row, col];
    
    // 高亮选中的格子
    const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
    cell.classList.add('selected');
    
    // 显示有效移动位置
    showValidMoves(row, col);
}

// 取消选择
function deselectPiece() {
    gameState.selectedPiece = null;
    
    // 移除所有高亮
    document.querySelectorAll('.cell.selected').forEach(cell => {
        cell.classList.remove('selected');
    });
    
    // 移除所有有效移动标记
    document.querySelectorAll('.cell.valid-move').forEach(cell => {
        cell.classList.remove('valid-move');
    });
}

// 显示有效移动位置
function showValidMoves(fromRow, fromCol) {
    for (let toRow = 0; toRow < 10; toRow++) {
        for (let toCol = 0; toCol < 9; toCol++) {
            if (isValidMove(fromRow, fromCol, toRow, toCol)) {
                const cell = document.querySelector(`.cell[data-row="${toRow}"][data-col="${toCol}"]`);
                cell.classList.add('valid-move');
            }
        }
    }
}

// 检查移动是否有效
function isValidMove(fromRow, fromCol, toRow, toCol) {
    // 不能移动到相同位置
    if (fromRow === toRow && fromCol === toCol) return false;
    
    const pieceType = gameState.board[fromRow][fromCol];
    const targetPiece = gameState.board[toRow][toCol];
    
    // 不能吃自己的棋子
    if (targetPiece !== EMPTY) {
        if ((gameState.currentPlayer === RED && targetPiece <= 7) || 
            (gameState.currentPlayer === BLACK && targetPiece >= 8)) {
            return false;
        }
    }
    
    // 根据棋子类型检查移动规则
    switch (pieceType) {
        case R_GENERAL:
        case B_GENERAL:
            return isValidGeneralMove(fromRow, fromCol, toRow, toCol, pieceType === R_GENERAL);
        case R_ADVISOR:
        case B_ADVISOR:
            return isValidAdvisorMove(fromRow, fromCol, toRow, toCol, pieceType === R_ADVISOR);
        case R_ELEPHANT:
        case B_ELEPHANT:
            return isValidElephantMove(fromRow, fromCol, toRow, toCol, pieceType === R_ELEPHANT);
        case R_HORSE:
        case B_HORSE:
            return isValidHorseMove(fromRow, fromCol, toRow, toCol);
        case R_CHARIOT:
        case B_CHARIOT:
            return isValidChariotMove(fromRow, fromCol, toRow, toCol);
        case R_CANNON:
        case B_CANNON:
            return isValidCannonMove(fromRow, fromCol, toRow, toCol);
        case R_SOLDIER:
        case B_SOLDIER:
            return isValidSoldierMove(fromRow, fromCol, toRow, toCol, pieceType === R_SOLDIER);
        default:
            return false;
    }
}

// 将/帅移动规则
function isValidGeneralMove(fromRow, fromCol, toRow, toCol, isRed) {
    const minRow = isRed ? 7 : 0;
    const maxRow = isRed ? 9 : 2;
    
    // 检查九宫格范围
    if (toCol < 3 || toCol > 5 || toRow < minRow || toRow > maxRow) {
        return false;
    }
    
    // 检查移动距离
    const rowDiff = Math.abs(toRow - fromRow);
    const colDiff = Math.abs(toCol - fromCol);
    
    // 只能走一步，横竖
    if ((rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1)) {
        return true;
    }
    
    // 检查将帅对面
    if (colDiff === 0 && rowDiff > 1) {
        const minR = Math.min(fromRow, toRow) + 1;
        const maxR = Math.max(fromRow, toRow);
        let hasObstacle = false;
        
        for (let r = minR; r < maxR; r++) {
            if (gameState.board[r][fromCol] !== EMPTY) {
                hasObstacle = true;
                break;
            }
        }
        
        const targetType = gameState.board[toRow][toCol];
        if (!hasObstacle && ((isRed && targetType === B_GENERAL) || (!isRed && targetType === R_GENERAL))) {
            return true;
        }
    }
    
    return false;
}

// 士/仕移动规则
function isValidAdvisorMove(fromRow, fromCol, toRow, toCol, isRed) {
    const minRow = isRed ? 7 : 0;
    const maxRow = isRed ? 9 : 2;
    
    // 检查九宫格范围
    if (toCol < 3 || toCol > 5 || toRow < minRow || toRow > maxRow) {
        return false;
    }
    
    // 检查斜走一格
    const rowDiff = Math.abs(toRow - fromRow);
    const colDiff = Math.abs(toCol - fromCol);
    
    return rowDiff === 1 && colDiff === 1;
}

// 象/相移动规则
function isValidElephantMove(fromRow, fromCol, toRow, toCol, isRed) {
    const riverRow = isRed ? 5 : 4;
    
    // 不能过河
    if ((isRed && toRow <= riverRow) || (!isRed && toRow >= riverRow)) {
        return false;
    }
    
    // 检查象眼是否被塞
    const eyeRow = (fromRow + toRow) / 2;
    const eyeCol = (fromCol + toCol) / 2;
    
    if (gameState.board[eyeRow][eyeCol] !== EMPTY) {
        return false;
    }
    
    // 检查走田字
    const rowDiff = Math.abs(toRow - fromRow);
    const colDiff = Math.abs(toCol - fromCol);
    
    return rowDiff === 2 && colDiff === 2;
}

// 马移动规则
function isValidHorseMove(fromRow, fromCol, toRow, toCol) {
    const rowDiff = Math.abs(toRow - fromRow);
    const colDiff = Math.abs(toCol - fromCol);
    
    // 检查马走日字
    if (!((rowDiff === 1 && colDiff === 2) || (rowDiff === 2 && colDiff === 1))) {
        return false;
    }
    
    // 检查马腿是否被绊
    let legRow, legCol;
    if (rowDiff === 2) {
        legRow = fromRow + (toRow > fromRow ? 1 : -1);
        legCol = fromCol;
    } else {
        legRow = fromRow;
        legCol = fromCol + (toCol > fromCol ? 1 : -1);
    }
    
    return gameState.board[legRow][legCol] === EMPTY;
}

// 车移动规则
function isValidChariotMove(fromRow, fromCol, toRow, toCol) {
    // 只能横竖移动
    if (fromRow !== toRow && fromCol !== toCol) {
        return false;
    }
    
    // 检查路径上是否有障碍物
    if (fromRow === toRow) {
        const minCol = Math.min(fromCol, toCol) + 1;
        const maxCol = Math.max(fromCol, toCol);
        
        for (let c = minCol; c < maxCol; c++) {
            if (gameState.board[fromRow][c] !== EMPTY) {
                return false;
            }
        }
    } else {
        const minRow = Math.min(fromRow, toRow) + 1;
        const maxRow = Math.max(fromRow, toRow);
        
        for (let r = minRow; r < maxRow; r++) {
            if (gameState.board[r][fromCol] !== EMPTY) {
                return false;
            }
        }
    }
    
    return true;
}

// 炮移动规则
function isValidCannonMove(fromRow, fromCol, toRow, toCol) {
    // 只能横竖移动
    if (fromRow !== toRow && fromCol !== toCol) {
        return false;
    }
    
    const targetPiece = gameState.board[toRow][toCol];
    let obstacleCount = 0;
    
    // 计算路径上的障碍物数量
    if (fromRow === toRow) {
        const minCol = Math.min(fromCol, toCol) + 1;
        const maxCol = Math.max(fromCol, toCol);
        
        for (let c = minCol; c < maxCol; c++) {
            if (gameState.board[fromRow][c] !== EMPTY) {
                obstacleCount++;
            }
        }
    } else {
        const minRow = Math.min(fromRow, toRow) + 1;
        const maxRow = Math.max(fromRow, toRow);
        
        for (let r = minRow; r < maxRow; r++) {
            if (gameState.board[r][fromCol] !== EMPTY) {
                obstacleCount++;
            }
        }
    }
    
    // 炮翻山吃子需要一个障碍物，正常移动不能有障碍物
    return (targetPiece === EMPTY && obstacleCount === 0) || 
           (targetPiece !== EMPTY && obstacleCount === 1);
}

// 兵/卒移动规则
function isValidSoldierMove(fromRow, fromCol, toRow, toCol, isRed) {
    const rowDiff = toRow - fromRow;
    const colDiff = Math.abs(toCol - fromCol);
    
    // 只能前进一步或横向一步（过河后）
    if (colDiff > 1) return false;
    
    if (isRed) {
        // 红方只能向上或过河后横向移动
        if (rowDiff >= 0) return false; // 不能后退
        if (colDiff === 1 && fromRow > 4) return true; // 过河后可以横向移动
        return rowDiff === -1 && colDiff === 0; // 前进一格
    } else {
        // 黑方只能向下或过河后横向移动
        if (rowDiff <= 0) return false; // 不能后退
        if (colDiff === 1 && fromRow < 5) return true; // 过河后可以横向移动
        return rowDiff === 1 && colDiff === 0; // 前进一格
    }
}

// 移动棋子
function movePiece(fromRow, fromCol, toRow, toCol) {
    gameState.board[toRow][toCol] = gameState.board[fromRow][fromCol];
    gameState.board[fromRow][fromCol] = EMPTY;
    renderBoard();
}

// 切换玩家
function switchPlayer() {
    gameState.currentPlayer = gameState.currentPlayer === RED ? BLACK : RED;
    updatePlayerTurn();
}

// 更新当前玩家显示
function updatePlayerTurn() {
    const currentPlayerElement = document.getElementById('current-player');
    currentPlayerElement.textContent = gameState.currentPlayer === RED ? '红方' : '黑方';
    currentPlayerElement.style.color = gameState.currentPlayer === RED ? '#e74c3c' : '#4ecdc4';
}

// 检查游戏是否结束
function checkGameOver() {
    let redGeneralExists = false;
    let blackGeneralExists = false;
    
    for (let row = 0; row < 10; row++) {
        for (let col = 0; col < 9; col++) {
            if (gameState.board[row][col] === R_GENERAL) {
                redGeneralExists = true;
            } else if (gameState.board[row][col] === B_GENERAL) {
                blackGeneralExists = true;
            }
        }
    }
    
    if (!blackGeneralExists) {
        gameOver(RED);
    } else if (!redGeneralExists) {
        gameOver(BLACK);
    }
}

// 游戏结束
function gameOver(winner) {
    gameState.gameOver = true;
    const gameOverModal = document.getElementById('game-over');
    const winnerText = document.getElementById('winner-text');
    winnerText.textContent = winner === RED ? '红方获胜！' : '黑方获胜！';
    gameOverModal.style.display = 'flex';
}

// 初始化游戏
function initGame() {
    initializeBoard();
    
    // 重新开始按钮
    document.getElementById('restart-btn').addEventListener('click', initializeBoard);
    
    // 再玩一次按钮
    document.getElementById('play-again-btn').addEventListener('click', initializeBoard);
}

// 当页面加载完成后初始化游戏
window.addEventListener('DOMContentLoaded', initGame);