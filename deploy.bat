@echo off
chcp 65001 > nul
echo ========================================================
echo 사용자님의 GitHub 저장소로 간트차트 앱을 업로드합니다.
echo ========================================================

git init
git add .
git commit -m "Deploy Standalone Gantt Chart App"
git branch -M main
git remote add origin https://github.com/89hoya81328-lang/jaeho-deploy.git
git push -u origin main

echo ========================================================
echo 작업이 완료되었습니다.
echo (만약 위에서 'git' 오류가 났다면 Git이 설치되지 않은 것입니다.)
echo 창을 닫으려면 아무 키나 누르세요...
pause > nul
