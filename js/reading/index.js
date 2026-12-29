// 글 묶음. 새 묶음은 파일을 만들어 여기에 더함
import { parse } from '../core/reading.js'; import m1 from './month-1.js';
export const TEXTS = [m1].flatMap(parse);
export const text = id => TEXTS.find(r => r.id === id);
