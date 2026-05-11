# 🆓 FREE Setup with Ollama (No API Keys Required!)

This guide will help you set up the RAG system using **Ollama** - completely free, runs locally on your machine, no API keys needed!

## Why Ollama?

✅ **100% Free** - No API costs  
✅ **Private** - All data stays on your machine  
✅ **No Internet Required** - Works offline  
✅ **Fast** - Local inference  
✅ **No Quotas** - Unlimited usage  

## Step 1: Install Ollama

### Windows

1. Download Ollama from: https://ollama.com/download/windows
2. Run the installer (`OllamaSetup.exe`)
3. Follow the installation wizard
4. Ollama will start automatically

### macOS

```bash
curl -fsSL https://ollama.com/install.sh | sh
```

Or download from: https://ollama.com/download/mac

### Linux

```bash
curl -fsSL https://ollama.com/install.sh | sh
```

## Step 2: Download Required Models

Open a terminal/command prompt and run:

### Download the LLM (for generating answers)

```bash
ollama pull llama3.2
```

**Alternative models** (if llama3.2 is too large):
```bash
ollama pull llama3.2:1b    # Smaller, faster (1.3 GB)
ollama pull phi3           # Microsoft's model (2.3 GB)
ollama pull mistral        # Good quality (4.1 GB)
```

### Download the Embedding Model (for semantic search)

```bash
ollama pull nomic-embed-text
```

This will download the models (may take a few minutes depending on your internet speed).

## Step 3: Verify Ollama is Running

Check if Ollama is running:

```bash
ollama list
```

You should see:
```
NAME                    ID              SIZE
llama3.2:latest         ...             2.0 GB
nomic-embed-text:latest ...             274 MB
```

Test the LLM:
```bash
ollama run llama3.2 "Hello, how are you?"
```

## Step 4: Install Python Dependencies

```bash
pip install -r requirements.txt
```

This will install the updated dependencies including `ollama` package.

## Step 5: Configuration is Already Done!

The `.env` file is already configured for Ollama:

```env
OLLAMA_BASE_URL=http://localhost:11434
LLM_MODEL=llama3.2
EMBEDDING_MODEL=nomic-embed-text
CHUNK_SIZE=1000
CHUNK_OVERLAP=200
TOP_K_RESULTS=5
```

## Step 6: Start the Server

```bash
cd backend
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

You should see:
```
🤖 Initializing RAG with Ollama...
   Embedding model: nomic-embed-text
   LLM model: llama3.2
   Ollama URL: http://localhost:11434
```

## Step 7: Open the Application

```
http://localhost:8000/app
```

Upload a document and start asking questions - completely free! 🎉

---

## 🎯 Model Recommendations

### For Best Quality
```env
LLM_MODEL=llama3.2        # 2 GB - Good balance
EMBEDDING_MODEL=nomic-embed-text
```

### For Speed (Lower RAM)
```env
LLM_MODEL=llama3.2:1b     # 1.3 GB - Faster, less RAM
EMBEDDING_MODEL=nomic-embed-text
```

### For Maximum Quality
```env
LLM_MODEL=llama3.1:8b     # 4.7 GB - Best quality
EMBEDDING_MODEL=nomic-embed-text
```

---

## 🔧 Troubleshooting

### "Connection refused" error

**Problem**: Ollama is not running

**Solution**:
```bash
# Windows: Ollama should start automatically, or run from Start Menu
# Mac/Linux: Start Ollama service
ollama serve
```

### "Model not found" error

**Problem**: Model not downloaded

**Solution**:
```bash
ollama pull llama3.2
ollama pull nomic-embed-text
```

### Slow performance

**Solutions**:
1. Use a smaller model: `llama3.2:1b`
2. Reduce chunk size in `.env`: `CHUNK_SIZE=500`
3. Reduce top-K: `TOP_K_RESULTS=3`

### Out of memory

**Solutions**:
1. Use smaller model: `ollama pull llama3.2:1b`
2. Close other applications
3. Reduce chunk size

---

## 📊 Model Sizes & Requirements

| Model | Size | RAM Required | Speed | Quality |
|-------|------|--------------|-------|---------|
| llama3.2:1b | 1.3 GB | 4 GB | ⚡⚡⚡ | ⭐⭐ |
| llama3.2 | 2.0 GB | 8 GB | ⚡⚡ | ⭐⭐⭐ |
| phi3 | 2.3 GB | 8 GB | ⚡⚡ | ⭐⭐⭐ |
| mistral | 4.1 GB | 8 GB | ⚡ | ⭐⭐⭐⭐ |
| llama3.1:8b | 4.7 GB | 16 GB | ⚡ | ⭐⭐⭐⭐⭐ |

**Embedding Model**:
- `nomic-embed-text`: 274 MB, 2 GB RAM, excellent quality

---

## 🎨 Switching Models

To try different models, edit `.env`:

```env
LLM_MODEL=mistral              # Change this
EMBEDDING_MODEL=nomic-embed-text
```

Then restart the server.

---

## 🌐 Using Ollama on Another Machine

If you want to run Ollama on a different machine:

1. On the Ollama machine, start with:
   ```bash
   OLLAMA_HOST=0.0.0.0:11434 ollama serve
   ```

2. Update `.env` on your app machine:
   ```env
   OLLAMA_BASE_URL=http://192.168.1.100:11434
   ```

---

## 🆚 Ollama vs OpenAI

| Feature | Ollama | OpenAI |
|---------|--------|--------|
| **Cost** | FREE | $0.15-0.60 per 1M tokens |
| **Privacy** | 100% local | Data sent to OpenAI |
| **Internet** | Not required | Required |
| **Speed** | Depends on hardware | Fast (cloud) |
| **Quality** | Good | Excellent |
| **Setup** | Install + download | API key only |

---

## ✅ You're All Set!

You now have a completely **FREE** RAG system with:
- ✅ No API keys required
- ✅ No usage limits
- ✅ Complete privacy
- ✅ Works offline
- ✅ Unlimited queries

**Enjoy your free RAG system!** 🚀🎉

---

## 📚 Additional Resources

- Ollama Documentation: https://ollama.com/docs
- Available Models: https://ollama.com/library
- LangChain + Ollama: https://python.langchain.com/docs/integrations/llms/ollama
