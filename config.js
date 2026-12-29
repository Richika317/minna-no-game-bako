// Firebaseのウェブアプリ設定。公開しても問題ない識別情報で、データは database.rules.json のルールで守る。
// null にすると「ひとりで遊ぶ」だけになる。
export const firebaseConfig = {
  apiKey: 'AIzaSyDumhOCU0KR0GbZjiZoxO4VOH_C2HUwSUs',
  authDomain: 'minna-no-game-bako.firebaseapp.com',
  databaseURL: 'https://minna-no-game-bako-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'minna-no-game-bako',
  storageBucket: 'minna-no-game-bako.firebasestorage.app',
  messagingSenderId: '393778192385',
  appId: '1:393778192385:web:d4a3078b03234ba9e02000',
};
