/* Shared parts of the picture explanations. */
import {t} from './i18n.js';
/** Part of a picture that appears in step s, cur is the current step. */
export const g=(s,cur,h)=>s>cur?'':`<g${s===cur&&s?' class="new"':''}>${h}</g>`;
export const pic=(h,body)=>`<svg id="pic" viewBox="0 0 360 ${h}" role="img" aria-label="${t('w.pic')}">${body}</svg>`;
