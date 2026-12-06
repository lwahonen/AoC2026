import {fetchInputData} from "./libraries.js";

import sync_fetch from "sync-fetch";

const year = 2026
const day = 1;

let file = "";

const isBrowser = () => typeof window !== `undefined`
const isNode = !isBrowser()

if (isNode) {
    file = fetchInputData(year, day);
} else {
    file = sync_fetch(`data/day_${day}.txt`).text();
}

///////////////////////////////////////////////////
// START HERE
///////////////////////////////////////////////////

let f = file.trim().split("\n")


let dicts={}

for(let key of f) {
    if (dicts[key] == undefined) {
        dicts[key] = 0
    }
    dicts[key]++
}

let pairs=[]

for(let key in dicts)
{
    pairs.push([key, dicts[key]])
}

pairs=pairs.sort((a,b) => b[1] - a[1])

console.log(pairs[0][0] * pairs[1][0] * pairs[2][0])

pairs=pairs.reverse()

console.log(pairs[0][0] * pairs[1][0] * pairs[2][0])
