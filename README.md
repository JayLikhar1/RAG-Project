# 🔍 RAG Semantic Search Pipeline

A beautiful, **100% FREE** Retrieval-Augmented Generation (RAG) system with Material 3 UI. Upload documents and ask questions using AI - completely free with local models via Ollama!

![Python](https://img.shields.io/badge/Python-3.9+-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.111-teal)
![LangChain](https://img.shields.io/badge/LangChain-0.2-orange)
![Ollama](https://img.shields.io/badge/Ollama-FREE-green)

## ✨ Features

- 🆓 **100% Free** - No API keys, no costs, runs locally
- 🔒 **Private** - All data stays on your machine
- 🤖 **AI-Powered Answers** - Get intelligent responses from your documents
- 🔍 **Semantic Search** - Find relevant information using natural language
- 📄 **Multi-Format Support** - PDF, TXT, Markdown
- 🎨 **Beautiful UI** - Material 3 design inspired by Google Gemini
- 🌓 **Dark Mode** - Automatic theme switching
- ⚡ **Fast** - FAISS vector search for instant results
- 💾 **Persistent** - Index saved automatically

## 🖼️ Screenshots

### Light Mode
Beautiful Material 3 interface with Google Sans typography

### Dark Mode
Easy on the eyes with smooth theme transitions

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- 4GB+ RAM (8GB recommended)

### 1. Install Ollama

**Windows:**
Download from [ollama.com/download/windows](https://ollama.com/download/windows)

**Mac/Linux:**
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

### 2. Download AI Models

```bash
# For systems with 8GB+ RAM
ollama pull llama3.2
ollama pull nomic-embed-text

# For systems with 4GB RAM (smaller, faster)
ollama pull qwen2.5:0.5b
ollama pull nomic-embed-text
```

### 3. Clone & Setup

```bash
# Clone the repository
git clone https://github.com/JayLikhar1/RAG-Project.git
cd RAG-Project

# Install dependencies
pip install -r requirements.txt

# Configuration is already set in .env.example
# Copy it if needed: cp .env.example .env
```

### 4. Run the Application

**Windows:**
```bash
run.bat
```

**Mac/Linux:**
```bash
chmod +x run.sh
./run.sh
```

**Or manually:**
```bash
cd backend
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 5. Open in Browser

```
http://localhost:8000/app
```

## 📖 Usage

### Upload Documents
1. Click the **Upload** tab
2. Drag & drop PDF, TXT, or MD files
3. Wait for indexing to complete

### Ask Questions
1. Go to the **Search** tab
2. Choose your mode:
   - **AI Answer** - Get generated answers with source citations
   - **Chunks** - View relevant document sections
3. Type your question and press Enter

### Manage Documents
- View all indexed documents in the **Documents** tab
- Click **Refresh** to update the list
- Click **Clear Index** to remove all documents

## 🏗️ Architecture

```
Frontend (Material 3 UI)
         ↓
    FastAPI Server
         ↓
   LangChain RAG Pipeline
         ↓
    ┌────┴────┐
    ↓         ↓
  FAISS    Ollama
 (Vector)  (LLM)
```

### Tech Stack

**Backend:**
- FastAPI - Modern Python web framework
- LangChain - RAG orchestration
- FAISS - Vector similarity search
- Ollama - Local LLM inference

**Frontend:**
- Material 3 Design System
- Google Sans Typography
- Vanilla JavaScript

## ⚙️ Configuration

Edit `.env` to customize:

```env
# Ollama Configuration
OLLAMA_BASE_URL=http://localhost:11434
LLM_MODEL=qwen2.5:0.5b          # or llama3.2, phi3, mistral
EMBEDDING_MODEL=nomic-embed-text

# RAG Parameters
CHUNK_SIZE=1000                  # Characters per chunk
CHUNK_OVERLAP=200                # Overlap between chunks
TOP_K_RESULTS=5                  # Number of results to retrieve
```

### Model Recommendations

| System RAM | Recommended Model | Size | Quality |
|------------|------------------|------|---------|
| 4GB | qwen2.5:0.5b | 397 MB | ⭐⭐ |
| 8GB | llama3.2:1b | 1.3 GB | ⭐⭐⭐ |
| 16GB+ | llama3.2 | 2.0 GB | ⭐⭐⭐⭐ |

## 📁 Project Structure

```
RAG-Project/
├── backend/
│   ├── main.py              # FastAPI application
│   └── rag_pipeline.py      # RAG logic (LangChain + FAISS)
├── frontend/
│   ├── index.html           # UI structure
│   ├── style.css            # Material 3 styling
│   └── app.js               # Frontend logic
├── .env.example             # Configuration template
├── .gitignore              # Git ignore rules
├── requirements.txt         # Python dependencies
├── run.bat                 # Windows quick start
├── run.sh                  # Unix/Mac quick start
├── README.md               # This file
└── OLLAMA_SETUP.md         # Detailed Ollama setup guide
```

## 🔧 Troubleshooting

### "Model not found" error
```bash
ollama pull llama3.2
ollama pull nomic-embed-text
```

### "Out of memory" error
Use a smaller model:
```bash
ollama pull qwen2.5:0.5b
```
Then update `.env`:
```env
LLM_MODEL=qwen2.5:0.5b
```

### Ollama not running
```bash
# Check if Ollama is running
ollama list

# If not, start it (Mac/Linux)
ollama serve
```

### Slow performance
- Close other applications to free RAM
- Use a smaller model
- Reduce `CHUNK_SIZE` in `.env`
- Reduce `TOP_K_RESULTS` in `.env`

## 🎯 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | API status |
| `GET` | `/health` | Health check |
| `POST` | `/upload` | Upload and index document |
| `POST` | `/ask` | RAG query (retrieval + generation) |
| `POST` | `/search` | Semantic search only |
| `GET` | `/documents` | List indexed documents |
| `DELETE` | `/index` | Clear entire index |
| `GET` | `/docs` | Interactive API documentation |

## 🌟 Why This Project?

### vs OpenAI/Paid APIs
- ✅ **$0 cost** vs $0.15-0.60 per 1M tokens
- ✅ **100% private** vs data sent to cloud
- ✅ **Unlimited usage** vs rate limits
- ✅ **Works offline** vs requires internet

### vs Other RAG Systems
- ✅ **Beautiful UI** - Material 3 design
- ✅ **Easy setup** - 5 minutes to running
- ✅ **Well documented** - Clear guides
- ✅ **Production ready** - Error handling, validation

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests
- Improve documentation

## � License

MIT License - feel free to use this project however you like!

## 🙏 Acknowledgments

- [Ollama](https://ollama.com/) - Free local LLM inference
- [LangChain](https://python.langchain.com/) - RAG framework
- [FAISS](https://github.com/facebookresearch/faiss) - Vector search
- [FastAPI](https://fastapi.tiangolo.com/) - Web framework
- [Material Design 3](https://m3.material.io/) - Design system

## � Additional Resources

- **Detailed Setup Guide**: See [OLLAMA_SETUP.md](OLLAMA_SETUP.md)
- **API Documentation**: http://localhost:8000/docs (when running)
- **Ollama Models**: https://ollama.com/library
- **LangChain Docs**: https://python.langchain.com/docs

## 💡 Future Enhancements

Potential features to add:
- [ ] Chat interface with conversation history
- [ ] More document formats (DOCX, PPTX, XLSX)
- [ ] User authentication and multi-user support
- [ ] Document collections and organization
- [ ] Query suggestions and auto-complete
- [ ] Export answers to PDF/DOCX
- [ ] Mobile app version
- [ ] Cloud deployment guides

## � Contact

Created by [Jay Likhar](https://github.com/JayLikhar1)

---

**⭐ If you find this project useful, please give it a star!**

**Built with ❤️ using Ollama, LangChain, FAISS, and Material 3**
