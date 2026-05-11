#!/bin/bash

echo "========================================"
echo "  RAG Semantic Search Pipeline"
echo "========================================"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "[ERROR] .env file not found!"
    echo "Please copy .env.example to .env and add your OpenAI API key."
    echo ""
    exit 1
fi

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
    echo ""
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Install dependencies
echo "Installing dependencies..."
pip install -q -r requirements.txt

echo ""
echo "========================================"
echo "  Starting server..."
echo "========================================"
echo ""
echo "Open your browser to: http://localhost:8000/app"
echo "Press Ctrl+C to stop the server"
echo ""

# Start the server
cd backend
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
