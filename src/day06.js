import {columns, fetchInputData, permutations} from "./libraries.js";

const year = 2026
const day = 6;

let file = "";

const isBrowser = () => typeof window !== `undefined`
const isNode = !isBrowser()

if (isNode) {
    file = fetchInputData(year, day);
} else {
    const sync_fetch = require('sync-fetch')
    file = sync_fetch(`data/day_${day}.txt`).text();
}

///////////////////////////////////////////////////
// START HERE
///////////////////////////////////////////////////
//

let connected = {}

let input = file.trim().split("\n").map(b => {
    let s = b.trim().split("-")
    // console.log("Parsing "+b)
    let ss = s[1].split(",")

    let from = s[0];
    if (!connected.hasOwnProperty(from)) {
        connected[from] = {}
    }

    for (let i = 0; i < ss.length; i++) {
        let to = ss[i];
        if (!connected.hasOwnProperty(to)) {
            connected[to] = {}
        }
        connected[from][to] = true
        connected[to][from] = true
        // console.log("Connected "+from+" to "+to)
    }
})

// Part 1
let dropped = {}
let peelList = []
for (const node of Object.keys(connected)) {
    let list = Object.keys(connected[node]);
    if (list.length < 4) {
        peelList.push(node)
    }
}
let edgeLen = peelList.length;
console.log("There are " + edgeLen + " outer edge nodes")

while (true) {
    let nextPeel = []
    while (peelList.length > 0) {
        let drop = peelList.pop()
        dropped[drop] = true
        for (const node of Object.keys(connected[drop])) {
            let list = Object.keys(connected[node]);
            if (!dropped.hasOwnProperty(node) && !nextPeel.includes(node)) {
                nextPeel.push(node)
            }
        }
    }
    if (nextPeel.length > 1) {
        peelList = nextPeel
    } else {
        console.log("Last peel " + JSON.stringify(nextPeel))
        break
    }
}

let filled = []
filled[0]= Array(edgeLen/4).fill(-1);

let used = []

for (const node of Object.keys(connected)) {
    let list = Object.keys(connected[node]);
    if (list.length == 2) {
        // Found corner. start working
        console.log("Found first corner " + node + " pals " + JSON.stringify(list))
        filled[0][0] = node
        used.push(node)
        break
    }
}

for (let col = 0; col < (edgeLen / 4); col++) {
    let here = filled[0][col]
    // Can't use a node twice
    let pals = Object.keys(connected[here]).filter(n => !used.includes(n))
    for (let pal of pals) {
        let hisUnused = Object.keys(connected[pal]).filter(n => !used.includes(n))
        // Top edge is connected to left, right and bottom, but left is already used up
        if (hisUnused.length == 2) {
            // Ugly hack: You have to pick one of the two potential directions at the very start
            if (filled[0][col+1] != -1) {
                continue
            }
            filled[0][col+1] = pal
            used.push(pal)
            continue
        }
        // The other corner will also only be connected to left and bottom
        if (hisUnused.length == 1 && col == (edgeLen / 4) - 1) {
            filled[0][col+1] = pal
            used.push(pal)
            continue
        }
    }
}

console.log("First row completed " + JSON.stringify(filled))

// Deal with the rest of the grid
for (let row = 1; row <= (edgeLen / 4); row++) {
    filled[row] = Array(edgeLen / 4).fill(-1);
    for (let col = 0; col < (edgeLen / 4); col++) {
        let above = filled[row - 1][col];
        let potentials = Object.keys(connected[above]).filter(n => !used.includes(n))
        for (let pot of potentials) {
            let all = connected[pot];
            let tracked = Object.keys(all).filter(n => used.includes(n))
            // We know it's the right one when it's connected to the left side and to the above
            // which are already known
            if (col == 0 && tracked.length == 1 || col != 0 && tracked.length == 2) {
                filled[row][col] = pot
                used.push(pot)
                break
            }
        }
    }
}

let potentials = permutations(filled)
for (const universe of potentials) {
    let picks = {}
    for (let row = 0; row < edgeLen / 4; row++) {
        for (let col = 0; col < edgeLen / 4; col++) {
            let filledElement = universe[row][col];
            if (filledElement == 1 || filledElement == 2 || filledElement == 3) {
                picks[filledElement] = [row, col]
            }
        }
    }
    let rowDiff = 47 - picks[1][0]
    let colDiff = 30 - picks[1][1]
    console.log("Potential transform " + rowDiff + "," + colDiff)
    if (rowDiff + picks[2][0] != 29) {
        continue
    }
    if (colDiff + picks[2][1] != 59) {
        continue
    }
    if (rowDiff + picks[3][0] != 56) {
        continue
    }
    if (colDiff + picks[3][1] != 35) {
        continue
    }
    console.log("Found correct rotation, finding node")
    for (let row = 0; row <= edgeLen / 4; row++) {
        for (let col = 0; col <= edgeLen / 4; col++) {
            let filledElement = universe[row][col];
            if (filledElement == 2026) {
                console.log("Found solution at " + (rowDiff + row) + "," + (colDiff + col))
                process.exit(0)
            }
        }
    }
}
