import {fetchInputData} from "./libraries.js";

const year = 2026
const day = 5;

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
// //
// file = `
// [9] [*9] [/2] [1->9] [oct] [bksp]
// `

export function isNumber(value) {
    return typeof value === 'number' ||
        (value !== null &&
            typeof value === 'object' &&
            Object.prototype.toString.call(value) === '[object Number]');
}

function result(op, start) {
    if (!isNumber(start)) {
        return 0
    }

    let stringValue = "" + start;
    if (op === "[bksp]") {
        if (start == 0) {
            return 0
        }
        if (stringValue.length == 0 || stringValue.length == 1) {
            return 0
        }
        let a = stringValue.substring(0, stringValue.length - 1)
        let number = Number(a);
        return number
    }
    if (op === "[oct]") {
        return Number(start.toString(8))
    }
    if (op[2] == "-" && op[3] == ">") {
        let ret = 0;
        let value = stringValue.replaceAll(op[1], op[4]);
        ret = Number(value)
        return ret
    }
    if (op[1] == "*") {
        if (start == 0) {
            return 0
        }
        return start * op[2];
    }
    if (op[1] == "/") {
        if (start == 0) {
            return 0
        }
        return Math.floor(start / op[2]);
    }
    return start * 10 + Number(op[1])
}

let input = file.trim().split(" ")
console.log(input)

function getMoreScores(scores, buttons, presses) {
    if (presses == 0) {
        return
    }
    let added = false
    let scoresSoFar = scores.length
    for (let i = 0; i < scoresSoFar; i++) {
        let lastResult = scores[i]
        for (let i = 0; i < buttons.length; i++) {
            let button = buttons[i]
            let newScore = result(button, lastResult)
            if (isNaN(newScore)) {
                continue
            }
            if (newScore.toString().length > 4) {
                continue
            }
            if (scores.includes(newScore)) {
                continue
            }
            added = true
            // console.log("Got " + newScore + " by doing " + button + " to " + lastResult)
            scores.push(newScore)
        }
    }

    if (added) {
        getMoreScores(scores, buttons, presses - 1)
    }
}

let scores = [0];
getMoreScores(scores, input, 3)
let total = 0
for (const score of scores) {
    total += score
}
console.log("Part 1 ", total)

getMoreScores(scores, input, 99999)
total = 0
for (const score of scores) {
    total += score
}
console.log("Part 2 ", total)