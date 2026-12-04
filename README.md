# 엄마에게로 가는 길

기저귀 찬 아기가 빌런에게 끌려간 엄마를 찾아가는 3D 블록 플랫폼 게임입니다.

- 배포 주소: https://eomma-road-game.vercel.app
- `source/game.html`: 읽고 고칠 수 있는 게임 원본 파일
- 나머지 파일: 실제로 배포되는 파일. 게임 원본을 gzip으로 압축한 뒤 `p0.bin`~`p7.bin`으로 나눠 두었고, `index.html`이 이를 합쳐서 실행합니다.

원본을 고친 뒤에는 `source/game.html`을 다시 압축하고 나눠서 `p*.bin` 파일을 새로 만들어야 합니다.
