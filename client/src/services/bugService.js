import { mockBugs } from '../data/mockBugs.js';

export function fetchBugs() {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            resolve([...mockBugs]);
        }, 800);
    });
}