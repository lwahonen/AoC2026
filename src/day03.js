import {fetchInputData, toRadians} from "./libraries.js";

const year = 2026
const day = 3;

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
let part2 = {}

let input = file.trim().split("\n").map(b => b.trim().split(""))

function get(row, col) {
    if (row < 0 || col < 0) {
        return "."
    }
    if (row >= input.length || col >= input[row].length) {
        return "."
    }
    return input[row][col]
}

for (let row = 0; row < input.length; row++) {
    for (let col = 0; col < input[row].length; col++) {
        if (get(row, col) == "#") {
            for (let i = 1; i < input.length; i++) {
                if (get(row, col + i) != "#") {
                    continue
                }
                if (get(row + i, col) != "#") {
                    continue
                }
                if (get(row + i, col + i) != "#") {
                    continue
                }
                part1++
            }
        }
    }
}

console.log("Part 1: " + part1)


for (let row = 0; row < input.length; row++) {
    for (let col = 0; col < input[row].length; col++) {
        if (get(row, col) == "#") {
            for (let width = 1; width < input.length; width++) {
                for (let twist = 0; twist < width; twist++) {
                    let corners = ["" + row + "," + col]

                    let targetRow = row + twist
                    let targetCol = col + width - twist
                    if (get(targetRow, targetCol) != "#") {
                        continue
                    }
                    corners.push("" + targetRow + "," + targetCol)


                    targetRow += width - twist
                    targetCol -= twist
                    if (get(targetRow, targetCol) != "#") {
                        continue
                    }
                    corners.push("" + targetRow + "," + targetCol)

                    targetRow = row + width - twist
                    targetCol = col - twist
                    if (get(targetRow, targetCol) != "#") {
                        continue
                    }
                    corners.push("" + targetRow + "," + targetCol)

                    corners.sort()
                    part2[corners.join("|")] = true
                }
            }
        }
    }
}
console.log("Part 2: " + Object.keys(part2).length)
