/**
 * Rubik's Cube Core Engine
 * 
 * State: 54-element array, 6 faces × 9 stickers each.
 * Face order: U(0-8), R(9-17), F(18-26), D(27-35), L(36-44), B(45-53)
 * 
 * Sticker layout per face:
 *   0 1 2
 *   3 4 5
 *   6 7 8
 */

const COLORS = ['W', 'R', 'G', 'Y', 'O', 'B'];
const COLOR_NAMES = { W: 'white', R: 'red', G: 'green', Y: 'yellow', O: 'orange', B: 'blue' };
const COLOR_HEX = { W: '#FFFFFF', R: '#C41E3A', G: '#009E60', Y: '#FFD500', O: '#FF5800', B: '#0051BA' };

const MOVE_NAMES = [
    'U', "U'", 'U2', 'D', "D'", 'D2',
    'L', "L'", 'L2', 'R', "R'", 'R2',
    'F', "F'", 'F2', 'B', "B'", 'B2'
];

// Which face axis each move belongs to (for pruning same-axis consecutive moves)
const MOVE_AXIS = [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2];

// Inverse move mapping
const INVERSE_MOVE = [1, 0, 2, 4, 3, 5, 7, 6, 8, 10, 9, 11, 13, 12, 14, 16, 15, 17];

/**
 * Each base CW move is defined as a list of 4-cycles of indices.
 * A 4-cycle [a,b,c,d] means: a←d, d←c, c←b, b←a  (CW rotation)
 */
const BASE_MOVE_CYCLES = [
    // U CW
    [
        [0, 2, 8, 6], [1, 5, 7, 3],            // face rotation
        [18, 9, 47, 38], [19, 10, 46, 37], [20, 11, 45, 36]  // edge ring: F→R→B(rev)→L(rev)→F
    ],
    // D CW
    [
        [27, 29, 35, 33], [28, 32, 34, 30],    // face rotation
        [26, 44, 51, 17], [25, 43, 52, 16], [24, 42, 53, 15]  // edge ring
    ],
    // L CW
    [
        [36, 38, 44, 42], [37, 41, 43, 39],    // face rotation
        [0, 18, 27, 53], [3, 21, 30, 50], [6, 24, 33, 47]     // edge ring
    ],
    // R CW
    [
        [9, 11, 17, 15], [10, 14, 16, 12],     // face rotation
        [2, 51, 29, 20], [5, 48, 32, 23], [8, 45, 35, 26]     // edge ring
    ],
    // F CW
    [
        [18, 20, 26, 24], [19, 23, 25, 21],    // face rotation
        [6, 9, 29, 44], [7, 12, 28, 41], [8, 15, 27, 38]      // edge ring — U-bot→R-left→D-top(rev)→L-right(rev)
    ],
    // B CW
    [
        [45, 47, 53, 51], [46, 50, 52, 48],    // face rotation
        [2, 36, 33, 17], [1, 39, 34, 14], [0, 42, 35, 11]     // edge ring
    ]
];

/**
 * Pre-compute all 18 moves as full index permutations for speed.
 * perms[i] = array of 54 indices such that newState[j] = oldState[perms[i][j]]
 */
const MOVE_PERMS = [];

(function buildPerms() {
    for (let base = 0; base < 6; base++) {
        const cycles = BASE_MOVE_CYCLES[base];

        // CW permutation (1x)
        const cw = [];
        for (let i = 0; i < 54; i++) cw[i] = i; // identity
        for (const cycle of cycles) {
            const [a, b, c, d] = cycle;
            // CW: a←d, b←a, c←b, d←c
            cw[a] = d; cw[b] = a; cw[c] = b; cw[d] = c;
        }
        MOVE_PERMS.push(cw);

        // CCW permutation (3x CW = inverse)
        const ccw = [];
        for (let i = 0; i < 54; i++) ccw[i] = i;
        for (const cycle of cycles) {
            const [a, b, c, d] = cycle;
            // CCW: a←b, b←c, c←d, d←a
            ccw[a] = b; ccw[b] = c; ccw[c] = d; ccw[d] = a;
        }
        MOVE_PERMS.push(ccw);

        // 180° permutation (2x CW)
        const half = [];
        for (let i = 0; i < 54; i++) half[i] = i;
        for (const cycle of cycles) {
            const [a, b, c, d] = cycle;
            // 180: a←c, c←a, b←d, d←b
            half[a] = c; half[c] = a; half[b] = d; half[d] = b;
        }
        MOVE_PERMS.push(half);
    }
})();

/**
 * Create a solved cube state
 */
function createSolvedCube() {
    const state = new Array(54);
    for (let f = 0; f < 6; f++) {
        for (let i = 0; i < 9; i++) {
            state[f * 9 + i] = COLORS[f];
        }
    }
    return state;
}

/**
 * Apply a move (by index 0-17) to a state, returning a NEW state
 */
function applyMove(state, moveIdx) {
    const perm = MOVE_PERMS[moveIdx];
    const newState = new Array(54);
    for (let i = 0; i < 54; i++) {
        newState[i] = state[perm[i]];
    }
    return newState;
}

/**
 * Apply a move in-place (mutates state)
 */
function applyMoveInPlace(state, moveIdx) {
    const perm = MOVE_PERMS[moveIdx];
    const old = state.slice();
    for (let i = 0; i < 54; i++) {
        state[i] = old[perm[i]];
    }
}

/**
 * Check if a state is solved (each face uniform)
 */
function isSolved(state) {
    for (let f = 0; f < 6; f++) {
        const base = f * 9;
        const c = state[base];
        for (let i = 1; i < 9; i++) {
            if (state[base + i] !== c) return false;
        }
    }
    return true;
}

/**
 * Parse a move string like "R U' F2" into array of move indices
 */
function parseMoves(str) {
    const tokens = str.trim().split(/\s+/);
    return tokens.map(t => {
        const idx = MOVE_NAMES.indexOf(t);
        if (idx === -1) throw new Error(`Unknown move: ${t}`);
        return idx;
    });
}

/**
 * Convert array of move indices to string
 */
function movesToString(moveIndices) {
    return moveIndices.map(i => MOVE_NAMES[i]).join(' ');
}

/**
 * Apply a sequence of moves to a state, returning new state
 */
function applyMoves(state, moveIndices) {
    let s = state.slice();
    for (const m of moveIndices) {
        s = applyMove(s, m);
    }
    return s;
}

/**
 * Generate a scramble of N random moves (avoiding immediate inverses)
 */
function generateScramble(numMoves) {
    const moves = [];
    let lastAxis = -1;
    for (let i = 0; i < numMoves; i++) {
        let m;
        do {
            m = Math.floor(Math.random() * 18);
        } while (MOVE_AXIS[m] === lastAxis);
        moves.push(m);
        lastAxis = MOVE_AXIS[m];
    }
    return moves;
}

// Export for use in Web Worker and browser
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        COLORS, COLOR_NAMES, COLOR_HEX, MOVE_NAMES, MOVE_AXIS, INVERSE_MOVE, MOVE_PERMS,
        createSolvedCube, applyMove, applyMoveInPlace, isSolved,
        parseMoves, movesToString, applyMoves, generateScramble
    };
}
