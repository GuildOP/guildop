# 문제 해결과 FAQ

## 봇이 오프라인이고 로그에 "disallowed intents"라고 나와요

Developer Portal, 내 앱, Bot에서 **Server Members Intent**를 켜고 저장한 뒤 다시 시작하세요.

## 로그인할 때 "Invalid redirect_uri"가 나와요

Developer Portal의 리디렉션 URL은 정확히 `https://YOUR-DOMAIN/api/auth/callback`이어야 해요. 끝에 슬래시가 없어야 해요.

## "저희 Discord 서버의 멤버여야 해요"

ID가 `GUILD_ID`인 서버에 들어가 있어야 해요.

## 사이트가 HTTPS로 열리지 않아요

설치한 뒤 1분쯤 기다리세요. Cloudflare를 쓴다면 레코드가 서버 IP를 가리키는지 확인하세요. 그다음 프록시 로그를 보세요.

## 대시보드에서 역할에 자물쇠가 보여요

그 역할이 봇의 역할보다 위에 있어요. Discord의 서버 설정, 역할에서 **GuildOP** 역할을 그 위로 끌어 올리세요.

## 사이트의 채널이 비어 있거나 글이 안 보여요

모두가 읽을 수 있는 채널만 보여요. 사람의 메시지를 보여 주려면 `MESSAGE_CONTENT=1`로 정하고 Developer Portal에서 **Message Content Intent**를 켜세요.

## 슬래시 명령어가 없어요

**대시보드, 모듈**에서 그 모듈을 켜고, 1분 기다린 뒤 Discord를 새로 고치세요. [명령어](/docs/commands)를 참고하세요.

## 서버 여러 개에서 쓸 수 있나요?

설치 하나는 일부러 기본 서버 하나를 위해 만들었고, 모듈용으로 서버를 두 개까지 더할 수 있어요. 웹사이트는 기본 서버의 것이에요.

## 멤버에 대해 무엇을 저장하나요?

사이트의 개인정보 페이지가 켜진 모듈에 맞춰 정확히 알려 줘요. 멤버는 `/privacy`나 프로필에서 자기 데이터를 내려받거나 지울 수 있어요. 추적기는 없고, 쿠키는 로그인용뿐이에요. [개인정보와 25호 법](/docs/privacy)을 참고하세요.

## 버그 신고나 도움 요청은 어디에 하나요?

[GitHub에 이슈](https://github.com/GuildOP/guildop/issues)를 열거나 홈페이지에서 Discord에 들어오세요. 개발을 돕고 싶나요? [CONTRIBUTING](https://github.com/GuildOP/guildop/blob/main/CONTRIBUTING.md)을 보세요.
