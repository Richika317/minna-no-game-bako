// ゲーム一覧。新しいゲームは games/<id>/index.js を作って、ここに1行足す。
import ikinokori from './ikinokori/index.js';
export const GAMES = [ikinokori];
export const gameOf = id => GAMES.find(g => g.id === id);
