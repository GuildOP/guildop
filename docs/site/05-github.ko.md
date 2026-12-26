# Discord에서 GitHub 보기

GuildOP은 저장소의 활동을 Discord에 올릴 수 있어요: 브랜치에 푸시된 커밋, 병합된 풀 리퀘스트, 게시된 릴리스. 선택 기능이고, 시크릿을 정하기 전에는 꺼져 있어요.

## 설정하기

1. 텍스트 채널 두 개를 만드세요. 예: `#changelog`와 `#patch-notes`. 봇이 그 채널을 보고 메시지를 보낼 수 있게 하세요.
2. 채널 ID를 복사하세요(Discord 개발자 모드, 채널 우클릭, 채널 ID 복사하기).
3. 이 줄들을 `.env`에 추가하고 GuildOP을 다시 시작하세요:

   ```
   GITHUB_WEBHOOK_SECRET=a-long-random-string
   GITHUB_CHANGELOG_CHANNEL_ID=123456789012345678
   GITHUB_RELEASES_CHANNEL_ID=123456789012345679
   ```

   `GITHUB_RELEASES_CHANNEL_ID`는 선택이에요. 없으면 릴리스는 변경 기록 채널로 가요.
4. GitHub 저장소나 조직에서 Settings, Webhooks, Add webhook을 여세요:
   - Payload URL: `https://your-site.example/api/github/webhook`
   - Content type: `application/json`
   - Secret: `GITHUB_WEBHOOK_SECRET`과 같은 글자
   - Events: Pushes, Pull requests, Releases

저장하면 GitHub이 ping을 보내요. 초록색 체크가 보이면 시크릿이 맞는 거예요.

## 올라가는 내용

| GitHub 이벤트 | 채널 | 메시지 |
| --- | --- | --- |
| 브랜치에 푸시 | 변경 기록 | 커밋마다 한 부분: 짧은 해시, 제목, 본문, 작성자, 파일 수 |
| 풀 리퀘스트 병합 | 변경 기록 | 제목, 설명, 바뀐 줄 수 |
| 릴리스 게시 | 릴리스 | 릴리스 이름과 설명 |

초안, 삭제된 브랜치, 병합하지 않고 닫은 풀 리퀘스트는 무시해요. 메시지는 절대 누구도 멘션하지 않아요.

## 문제 해결

- **GitHub에 빨간 X, 401.** 시크릿이 달라요. 공백과 `GITHUB_WEBHOOK_SECRET=` 부분 없이 다시 복사하세요.
- **빨간 X, 404.** `.env`의 `GITHUB_WEBHOOK_SECRET`이 비어 있거나 서비스를 다시 시작하지 않았어요.
- **초록색인데 Discord에 아무것도 없어요.** 채널 ID와, 봇이 그 채널에 메시지를 보낼 수 있는지 확인하세요.
