@echo off
echo 🚀 Setting up Local VoIP Server...
echo.

REM Create server directory
if not exist "local-server" mkdir local-server

REM Copy files to server directory
copy local-server.js local-server\
copy server-package.json local-server\package.json

REM Navigate to server directory
cd local-server

echo 📦 Installing server dependencies...
call npm install

echo.
echo ✅ Setup complete!
echo.
echo 🎯 To start the local server:
echo    cd local-server
echo    npm start
echo.
echo 🌐 Server will run on: http://localhost:3001
echo 📱 Make sure your React app connects to: http://localhost:3001
echo.
pause
