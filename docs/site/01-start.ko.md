# 시작하기

GuildOP은 **서버 하나**를 위해 만든, 웹사이트가 딸린 Discord 봇이에요. 무료이고 오픈 소스(MIT)예요. 이 페이지는 아무것도 없는 상태에서 봇이 작동할 때까지 안내해요.

## 필요한 것

- 내가 소유자이거나 관리자인 Discord 서버.
- 작은 Linux 서버(Ubuntu)와 도메인 이름. 직접 운영하기 싫다면 [호스팅 버전](https://guildop.xyz/host).
- 10분 정도의 시간.

## 1. Discord 앱 만들기

1. [Discord Developer Portal](https://discord.com/developers/applications)을 열고 앱을 만드세요.
2. **Bot**에서 **Server Members Intent**를 켜세요. 봇 토큰을 복사하세요.
3. **OAuth2**에서 클라이언트 ID와 클라이언트 시크릿을 복사하세요. 이 리디렉션 URL을 추가하세요: `https://YOUR-DOMAIN/api/auth/callback`.
4. 스코프 `bot`과 `applications.commands`, 그리고 **관리자** 권한(또는 모듈에 적힌 권한)으로 봇을 서버에 초대하세요.

## 2. 설치하기

서버에서, sudo를 쓸 수 있는 일반 사용자로:

```bash
git clone https://github.com/GuildOP/guildop.git ~/guildop
cd ~/guildop
sudo bash scripts/install.sh
bash scripts/setup.sh
```

설치 프로그램이 도메인과 Discord 정보를 묻고, `.env`를 쓰고, 사이트를 빌드하고 서비스를 시작해요. HTTPS도 알아서 설정돼요.

## 3. 첫 설정

1. 사이트를 열고 Discord로 로그인하세요. 서버의 멤버여야 해요.
2. **대시보드**를 여세요. 관리자는 Discord 서버에서 관리자 또는 서버 관리하기 권한이 있는 사람과 `ADMIN_USER_IDS`에 있는 ID예요.
3. **모듈**에서 원하는 것을 켜세요: 환영 메시지, 자동 역할, 레벨, 관리.
4. **사이트**에서 이름, 한 줄 소개, 언어를, **디자인**에서 색과 레이아웃을 정하세요.
5. **사이트**에서 홈페이지 글을 쓰고, 페이지와 소식을 추가하세요.

## 최신 상태로 유지하기

```bash
cd ~/guildop && bash scripts/update.sh
```

데이터베이스를 백업하고, 최신 버전을 받아 빌드한 뒤 다시 시작해요. 무엇이 바뀌는지 알고 싶다면 먼저 [변경 기록](https://github.com/GuildOP/guildop/blob/main/CHANGELOG.md)을 읽어 보세요.

## 다음으로 읽을 것

- [대시보드](/docs/admin)
- [명령어](/docs/commands)
- [모듈](/docs/modules)
- [.env 설정](/docs/config)
