import {fetchInputData} from "./libraries.js";

const year = 2026
const day = 2;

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

let input = file.trim().split("")

let repeating = "roygbv"
let index = 0

function distanceBetween(colorHere, current) {
    let dist = 0
    let from = repeating.indexOf(colorHere)
    let target = repeating.indexOf(current)
    if (target <= from) {
        dist += repeating.length - from
        dist += target
    } else {
        dist += target - from
    }
    return dist
}

while (index < input.length) {
    let next = input[index]
    let colorHere = repeating[part1 % repeating.length]
    part1 += distanceBetween(colorHere, next);
    index++
}

console.log("Part 1: " + part1)

let moves = {}
for (const x of input) {
    if (moves[x] === undefined) {
        moves[x] = 0
    }
    moves[x]++
}
index = 0
while (index < input.length) {
    let colorHere = repeating[part2 % repeating.length]

    let max = 0
    let candidate;
    for (let c of repeating) {
        if (moves[c] > 0) {
            let maybe = distanceBetween(colorHere, c)
            if (maybe > max) {
                candidate = c
                max = maybe
            }
        }
    }

    part2 += distanceBetween(colorHere, candidate);
    moves[candidate]--
    index++
}
console.log(part2)