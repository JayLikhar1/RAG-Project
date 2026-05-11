"""
RAG Pipeline using LangChain + FAISS
Handles document ingestion, embedding, indexing, and retrieval-augmented generation.
Now supports FREE local models via Ollama!
"""

import os
import pickle
from pathlib import Path
from typing import List, Optional

from dotenv import load_dotenv
from langchain.chains import RetrievalQA
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_community.vectorstores import FAISS
from langchain_core.documents import Document
from langchain_community.llms import Ollama
from langchain_community.embeddings import OllamaEmbeddings

load_dotenv()

FAISS_INDEX_PATH = Path("data/faiss_index")
DOCS_METADATA_PATH = Path("data/docs_metadata.pkl")
UPLOAD_DIR = Path("data/uploads")

# Ensure directories exist
FAISS_INDEX_PATH.parent.mkdir(parents=True, exist_ok=True)
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


class RAGPipeline:
    def __init__(self):
        # Use Ollama for FREE local embeddings and LLM
        ollama_base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
        embedding_model = os.getenv("EMBEDDING_MODEL", "nomic-embed-text")
        llm_model = os.getenv("LLM_MODEL", "llama3.2")
        
        print(f"🤖 Initializing RAG with Ollama...")
        print(f"   Embedding model: {embedding_model}")
        print(f"   LLM model: {llm_model}")
        print(f"   Ollama URL: {ollama_base_url}")
        
        self.embeddings = OllamaEmbeddings(
            model=embedding_model,
            base_url=ollama_base_url,
        )
        
        self.llm = Ollama(
            model=llm_model,
            base_url=ollama_base_url,
            temperature=0.2,
        )
        
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=int(os.getenv("CHUNK_SIZE", 1000)),
            chunk_overlap=int(os.getenv("CHUNK_OVERLAP", 200)),
            separators=["\n\n", "\n", ". ", " ", ""],
        )
        self.vectorstore: Optional[FAISS] = None
        self.indexed_docs: List[dict] = []
        self._load_existing_index()

    # ------------------------------------------------------------------
    # Index persistence
    # ------------------------------------------------------------------

    def _load_existing_index(self):
        """Load a previously saved FAISS index from disk if it exists."""
        if FAISS_INDEX_PATH.exists():
            try:
                self.vectorstore = FAISS.load_local(
                    str(FAISS_INDEX_PATH),
                    self.embeddings,
                    allow_dangerous_deserialization=True,
                )
                print("✅ Loaded existing FAISS index.")
            except Exception as e:
                print(f"⚠️  Could not load FAISS index: {e}")

        if DOCS_METADATA_PATH.exists():
            with open(DOCS_METADATA_PATH, "rb") as f:
                self.indexed_docs = pickle.load(f)

    def _save_index(self):
        """Persist the FAISS index and document metadata to disk."""
        if self.vectorstore:
            self.vectorstore.save_local(str(FAISS_INDEX_PATH))
        with open(DOCS_METADATA_PATH, "wb") as f:
            pickle.dump(self.indexed_docs, f)

    # ------------------------------------------------------------------
    # Document ingestion
    # ------------------------------------------------------------------

    def load_document(self, file_path: str) -> List[Document]:
        """Load a document from disk. Supports PDF and plain text."""
        path = Path(file_path)
        suffix = path.suffix.lower()

        if suffix == ".pdf":
            loader = PyPDFLoader(str(path))
        elif suffix in (".txt", ".md"):
            loader = TextLoader(str(path), encoding="utf-8")
        else:
            raise ValueError(f"Unsupported file type: {suffix}")

        return loader.load()

    def ingest_document(self, file_path: str, filename: str) -> dict:
        """
        Full ingestion pipeline:
        1. Load → 2. Split → 3. Embed → 4. Add to FAISS index
        Returns metadata about the ingested document.
        """
        docs = self.load_document(file_path)
        chunks = self.text_splitter.split_documents(docs)

        # Tag each chunk with source metadata
        for chunk in chunks:
            chunk.metadata["source_file"] = filename

        if self.vectorstore is None:
            self.vectorstore = FAISS.from_documents(chunks, self.embeddings)
        else:
            self.vectorstore.add_documents(chunks)

        doc_info = {
            "filename": filename,
            "chunks": len(chunks),
            "pages": len(docs),
            "file_path": file_path,
        }
        self.indexed_docs.append(doc_info)
        self._save_index()

        return doc_info

    # ------------------------------------------------------------------
    # Retrieval & Generation
    # ------------------------------------------------------------------

    def search(self, query: str, top_k: int = None) -> List[dict]:
        """
        Pure semantic search — returns the most relevant chunks
        without generating an answer.
        """
        if self.vectorstore is None:
            return []

        k = top_k or int(os.getenv("TOP_K_RESULTS", 5))
        results = self.vectorstore.similarity_search_with_score(query, k=k)

        return [
            {
                "content": doc.page_content,
                "source": doc.metadata.get("source_file", "unknown"),
                "page": doc.metadata.get("page", None),
                "score": float(score),
            }
            for doc, score in results
        ]

    def ask(self, query: str, top_k: int = None) -> dict:
        """
        RAG query — retrieves relevant chunks and generates a grounded answer.
        Returns the answer plus the source chunks used.
        """
        if self.vectorstore is None:
            return {
                "answer": "No documents have been indexed yet. Please upload some documents first.",
                "sources": [],
            }

        k = top_k or int(os.getenv("TOP_K_RESULTS", 5))
        retriever = self.vectorstore.as_retriever(
            search_type="similarity",
            search_kwargs={"k": k},
        )

        qa_chain = RetrievalQA.from_chain_type(
            llm=self.llm,
            chain_type="stuff",
            retriever=retriever,
            return_source_documents=True,
            chain_type_kwargs={
                "prompt": _build_rag_prompt(),
            },
        )

        result = qa_chain.invoke({"query": query})

        sources = [
            {
                "content": doc.page_content,
                "source": doc.metadata.get("source_file", "unknown"),
                "page": doc.metadata.get("page", None),
            }
            for doc in result.get("source_documents", [])
        ]

        return {
            "answer": result["result"],
            "sources": sources,
        }

    def get_indexed_documents(self) -> List[dict]:
        """Return metadata for all indexed documents."""
        return self.indexed_docs

    def clear_index(self):
        """Delete the FAISS index and all document metadata."""
        self.vectorstore = None
        self.indexed_docs = []

        if FAISS_INDEX_PATH.exists():
            import shutil
            shutil.rmtree(str(FAISS_INDEX_PATH))
        if DOCS_METADATA_PATH.exists():
            DOCS_METADATA_PATH.unlink()


# ------------------------------------------------------------------
# Prompt template
# ------------------------------------------------------------------

def _build_rag_prompt():
    from langchain_core.prompts import PromptTemplate

    template = """You are a helpful AI assistant. Use the following retrieved context to answer the question accurately and concisely.
If the answer is not contained in the context, say "I don't have enough information in the provided documents to answer this question."
Always cite which document(s) your answer is based on.

Context:
{context}

Question: {question}

Answer:"""

    return PromptTemplate(template=template, input_variables=["context", "question"])
