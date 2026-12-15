import {inferredFlagGroupOffset} from './flag-group-layout.js';
import {readQuestFlag,writeQuestFlag} from './quest-flags.js';

export const LEAGUE_FLAGS=[
  {id:6810,label:'At least one crushed Vermin',group:'Milestones'},
  {id:6811,label:'At least two crushed Vermin',group:'Milestones'},
  {id:6812,label:'At least five crushed Vermin',group:'Milestones'},
  {id:6813,label:'Joined the League',group:'Membership and Valtr'},
  {id:6814,label:'Valtr dialogue flag',group:'Membership and Valtr'},
  {id:1790,label:'Valtr death-related flag',group:'Membership and Valtr'},
  {id:1800,label:'Valtr dialogue condition',group:'Membership and Valtr'},
  {id:72700321,label:'Impurity rune request',group:'Reward requests'},
  {id:72700322,label:'League Staff request',group:'Reward requests'},
  {id:72700330,label:'Helm death / gift request',group:'Reward requests'},
];
export function leagueFlag(editor,id) {const base=inferredFlagGroupOffset(Math.floor(id/1000));if(base===null)throw Error(`Flag ${id} has no inferred save location.`);return readQuestFlag(editor,id,base);}
export function setLeagueFlag(editor,id,enabled) {const base=inferredFlagGroupOffset(Math.floor(id/1000));if(base===null)throw Error(`Flag ${id} has no inferred save location.`);writeQuestFlag(editor,id,base,enabled);}
export function leagueCountCandidates(editor) {
 const bits=Array.from({length:9},(_,i)=>Number(leagueFlag(editor,6800+i)));
 return {bits:bits.join(''),lowFirst:bits.reduce((n,b,i)=>n+b*2**i,0),highFirst:bits.reduce((n,b,i)=>n+b*2**(8-i),0)};
}
// GetEventFlagValue treats the last flag as bit zero. This range stays within one block.
export function setLeagueCount(editor,value) {
 const n=Number(value);if(String(value).trim()==='' || !Number.isInteger(n) || n<0 || n>255)throw Error('Enter a whole number from 0 to 255.');
 for(let i=0;i<9;i++)setLeagueFlag(editor,6800+i,!!(n & (1 << (8-i))));
}
export function setHeldItem(editor,id,location,value) {
 const n=Number(value);if(String(value).trim()==='' || !Number.isInteger(n) || n<0 || n>0xffffffff)throw Error('Enter a nonnegative whole number.');
 const matches=editor.articles.filter(x=>x.family==='item' && x.id===id && x.location===location);
 if(matches.length>1)throw Error('Multiple stacks found; edit these from the inventory page.');
 if(matches.length){if(n===0)editor.removeArticle(matches[0]);else editor.quantity(matches[0],n);}
 else if(n>0)editor.addItem(id,n,location);
}
export function leagueHeld(editor,id) {return editor.articles.filter(x=>x.id===id && ['inventory','storage'].includes(x.location)).reduce((sum,x)=>sum+x.amount,0);}
