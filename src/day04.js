import {countChars, fetchInputData} from "./libraries.js";

const year = 2026
const day = 4;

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

let part1 = 0
let part2 = 0

let input = file.trim().split("\n")

function test(line, program) {
    for (let i = 0; i < line.length; i++) {
        let c = program[i % program.length]
        let target = line[i];
        if (target == "?") {
            continue
        }
        // Stamp the letter that has to be at this position
        if (c == "?") {
            let index = i % program.length;
            let newProgram = program.slice(0, index) + target + program.slice(index + 1);
            return test(line, newProgram)
        }

        if (c != target) {
            return false
        }
    }
    return true
}

function countScore(line) {
    let reg = line[0]
    while (true) {
        if (test(line, reg)) {
            console.log("Found! " + reg)
            return reg.length
        } else {
            reg += line[reg.length]
        }
    }
}

for (const line of input) {
    part1 += countScore(line);
}

console.log(part1)
let combinedInput = file.trim().replaceAll(/\n/g, "")

console.log(countScore(combinedInput))

