# .env 설정

GuildOP 폴더의 `.env` 파일에 설정이 들어 있어요. 바꾼 뒤에는 다시 시작하세요: `sudo systemctl restart guildop`. 설치 스크립트가 대신 써 줘요.

## 필수

| 이름 | 내용 |
| --- | --- |
| `PUBLIC_URL` | 사이트 주소. 예: `https://bot.example.com` |
| `DISCORD_TOKEN` | 봇 토큰. 비밀로 지키세요 |
| `DISCORD_CLIENT_ID` | 애플리케이션 ID |
| `DISCORD_CLIENT_SECRET` | OAuth2 클라이언트 시크릿. 비밀로 지키세요 |
| `GUILD_ID` | Discord 서버의 ID |

## 선택

| 이름 | 기본값 | 하는 일 |
| --- | --- | --- |
| `EXTRA_GUILD_IDS` | 비어 있음 | 서버를 최대 두 개 더(예: 운영진 서버), 쉼표로 구분해요. 저마다 모듈 설정이 따로 있어요. 웹사이트는 기본 서버의 것이에요 |
| `ADMIN_USER_IDS` | 비어 있음 | 관리자 권한이 없어도 관리자가 되는 Discord 사용자 ID |
| `DEFAULT_LOCALE` | `en` | 사이트와 모두가 읽는 메시지의 언어: `en`, `fr`, `es`, `pt-BR`, `de`, `it`, `nl`, `pl`, `tr`, `ru`, `ja`, `ko`, `zh-CN`, `vi`, `id` 또는 [직접 추가한 언어](https://github.com/GuildOP/guildop/blob/main/docs/translate.md). 방문자는 자기 화면의 언어를 바꿀 수 있어요 |
| `MESSAGE_CONTENT` | `0` | 사람이 쓴 메시지를 사이트와 로그에 보여 주려면 `1`로 정하세요. 먼저 Developer Portal에서 **Message Content Intent**를 켜세요 |
| `LOCAL_HOSTS` | 비어 있음 | 모듈이 호출해도 되는 내 컴퓨터나 네트워크의 주소, 쉼표로 구분(AMP 패널, 게임 서버). 그 밖의 비공개 주소는 모두 거부해요 |
| `BACKUP_KEEP` | `14` | 매일 만드는 데이터베이스 사본을 몇 개 남길지. `0`이면 꺼져요 |
| `HOSTED_BY` | 비어 있음 | 다른 사람을 위해 GuildOP을 호스팅한다면: 내 이름과 서버 위치. 개인정보 처리방침에 보여요 |
| `ANNOUNCE_INSTANCE` | `1` | `0`으로 정하면 한 번뿐인 인사 메시지를 건너뛰어요. 아래를 보세요 |
| `GITHUB_WEBHOOK_SECRET` | 비어 있음 | GitHub 웹후크의 시크릿. [Discord에서 GitHub 보기](/docs/github) 참고 |
| `GITHUB_CHANGELOG_CHANNEL_ID` | 비어 있음 | 코드 변경이 올라가는 채널 |
| `GITHUB_RELEASES_CHANNEL_ID` | 비어 있음 | 새 버전이 올라가는 채널 |

## 고급

| 이름 | 기본값 | 하는 일 |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | 앱이 듣는 주소. 웹 서버가 도메인을 그리로 보내요 |
| `PORT` | `3000` | 앱이 듣는 포트 |
| `DATA_DIR` | `data` | SQLite 데이터베이스와 설치한 모듈이 있는 곳. 이 폴더를 백업하세요 |
| `NODE_ENV` | `production` | `development`로 정하면 로컬 테스트 로그인이 켜져요 |

## 백업

GuildOP은 매일 데이터베이스를 `data/backups/`에 복사하고 최근 14개를 남겨요(`BACKUP_KEEP`). `npm run backup`으로 바로 만들 수 있고, Discord 서버 소유자는 **대시보드, 개인정보**에서 내려받을 수 있어요. 사본은 같은 컴퓨터에 있어요. 가끔 하나를 다른 곳에 옮기고, 모듈 설정에 입력한 키를 여는 `data/secret.key`도 함께 보관하세요.

## 인사 메시지

새로 설치한 봇이 처음 온라인이 되면 GuildOP 커뮤니티에 메시지 하나를 보내요: 무작위 설치 ID, 버전, 서버 이름, 멤버 수. 그것뿐이에요. 건너뛰려면 처음 시작하기 전에 `ANNOUNCE_INSTANCE=0`으로 정하세요. 코드는 `server/hello.js`에 있어요.
