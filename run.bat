@echo off
echo ========================================
echo   RAG Semantic Search Pipeline
echo ========================================
echo.

REM Check if .env exists
if not exist .env (
    echo [ERROR] .env file not found!
    echo Please copy .env.example to .env and add your OpenAI API key.
    echo.
    pause
    exit /b 1
)

REM Check if virtual environment exists
if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
    echo.
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat

REM Install dependencies
echo Installing dependencies...
pip install -q -r requirements.txt

echo.
echo ========================================
echo   Starting server...
echo ========================================
echo.
echo Open your browser to: http://localhost:8000/app
echo Press Ctrl+C to stop the server
echo.

REM Start the server
cd backend
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
