import {fetchInputData, keyCount, solveManyMapping} from "./libraries.js";

const year = 2026
const day = 8;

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

// file=`Seed: abcde
// Password start: 60
// Password length: 8`
let input=file.trim().split("\n").map(b=>b.split(": ")[1])

let seed=input[0].split("")
let start=parseInt(input[1])
let target=parseInt(input[2])

function getCharIterate(gen, pos) {
    while (true) {
        if (gen == 0) {
            return seed[pos]
        }
        let previousLen = lenAtGen(gen - 1);
        if (pos < previousLen) {
            gen = gen - 1
            continue
        }
        let lastGenIndex = pos - previousLen;
        let sliceStart = gen - 1
        let sliceLen = gen
        let index = sliceStart + sliceLen - lastGenIndex - 1
        gen = gen - 1
        pos = index
    }
}

function sumAll(n) {
    return n * (n + 1) / 2;
}

function lenAtGen(gen) {
    return seed.length + sumAll(gen)
}

let round=0
while (seed.length + lenAtGen(round) < start + target) {
    round++
}
console.log("Need at least "+round+" rounds, taking one more because why not")

round++

let ar = []
for (let i = start - 1; i < start + target-1; i++) {
    ar.push(getCharIterate(round, i))
}

console.log("Part 1: "+ar.join(""))

start+=100000000000000

while (seed.length + lenAtGen(round) < start + target) {
    round++
}
console.log("Need at least "+round+" rounds, taking one more because why not")

round++

ar = []
for (let i = start - 1; i < start + target-1; i++) {
    let charNoRec = getCharIterate(round, i);
    console.log("Found char " + i + " " + charNoRec)
    ar.push(charNoRec)
}

console.log("Part 2: "+ar.join(""))
