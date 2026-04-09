import re
import time
import logging
from typing import Dict, Any, List
import spacy
import benepar
import nltk
from nltk.corpus import wordnet as wn
from nltk import Tree
from datetime import datetime

nltk.download('wordnet', quiet=True)
nltk.download('omw-1.4', quiet=True)

logger = logging.getLogger(__name__)

def clean_text_for_nlp(text: str) -> str:
    if not text: return ""
    text = text.replace('\ufffd', ' ').replace('\x92', "'").replace('\x93', '"').replace('\x94', '"')
    text = re.sub(r'[^\w\s.,!?;:\'\-\(\)\[\]\"\/]', ' ', text)
    text = " ".join(text.split())
    return text.strip()

def split_text_into_chunks(text: str, max_chars: int = 40000) -> List[str]:
    if len(text) <= max_chars: return [text]
    chunks, start = [], 0
    while start < len(text):
        end = min(start + max_chars, len(text))
        if end < len(text):
            search_start = max(start, end - 1000)
            best_end = end
            for p in ['. ', '! ', '? ', '.\n', '\n\n']:
                pos = text.find(p, search_start, end + 500)
                if pos != -1:
                    best_end = pos + len(p)
                    break
            end = best_end
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        start = end
    return chunks

class SyntaxAnalyzerLib:
    def __init__(self):
        self.nlp = None
        self.models_loaded = False

    def load_models(self):
        if self.models_loaded:
            return
        logger.info("📥 Загрузка моделей spaCy и Benepar...")
        self.nlp = spacy.load("en_core_web_sm")
        self.nlp.max_length = 2_000_000
        try:
            benepar.download("benepar_en3", quiet=True)
            self.nlp.add_pipe("benepar", config={"model": "benepar_en3"})
        except Exception as e:
            logger.error(f"Ошибка benepar: {e}")
        self.models_loaded = True
        logger.info("✅ Модели готовы.")

    @staticmethod
    def tree_to_json(tree: Tree) -> Dict[str, Any]:
        if isinstance(tree, str):
            return {"name": tree, "children": []}
        return {"name": tree.label(), "children": [SyntaxAnalyzerLib.tree_to_json(c) for c in tree]}

    @staticmethod
    def extract_dependency_graph(sent) -> tuple:
        nodes = []
        links = []
        valid_ids = set()
        for token in sent:
            if token.pos_ == 'PUNCT' or not token.text.strip():
                continue
            valid_ids.add(token.i)
            nodes.append({
                "id": token.i,
                "name": token.text,
                "pos": token.pos_,
                "dep": token.dep_
            })
        for token in sent:
            if token.pos_ == 'PUNCT' or not token.text.strip():
                continue
            head_id = token.head.i
            if head_id != token.i and head_id in valid_ids:
                links.append({
                    "source": head_id,
                    "target": token.i,
                    "relation": token.dep_
                })
        return nodes, links

    # ---------- СЕМАНТИЧЕСКИЕ МЕТОДЫ (WordNet) ----------
    @staticmethod
    def get_wordnet_info(word: str, pos_tag: str) -> Dict[str, Any]:
        pos_map = {
            'NOUN': wn.NOUN,
            'VERB': wn.VERB,
            'ADJ': wn.ADJ,
            'ADV': wn.ADV
        }
        wn_pos = pos_map.get(pos_tag)
        if not wn_pos:
            return {}
        synsets = wn.synsets(word, pos=wn_pos)
        if not synsets:
            return {}
        best = synsets[0]
        synonyms = list(set(lemma.name() for lemma in best.lemmas()))
        hypernyms = [hyp.name().split('.')[0] for hyp in best.hypernyms()]
        hyponyms = [hyp.name().split('.')[0] for hyp in best.hyponyms()]
        return {
            "word": word,
            "pos": pos_tag,
            "synonyms": synonyms[:10],
            "hypernyms": hypernyms[:10],
            "hyponyms": hyponyms[:10],
            "definition": best.definition(),
            "examples": best.examples()[:2]
        }

    def enrich_with_semantics(self, sent_doc) -> List[Dict[str, Any]]:
        semantic_data = []
        for token in sent_doc:
            # Пропускаем знаки препинания
            if token.pos_ == 'PUNCT' or not token.text.strip():
                continue
            
            # Для всех токенов (включая NUM, AUX, ADP, PRON, DET, CONJ, PART) пробуем получить семантику
            # Но WordNet поддерживает только NOUN, VERB, ADJ, ADV
            info = self.get_wordnet_info(token.lemma_, token.pos_)
            if info:
                semantic_data.append(info)
            else:
                # Добавляем запись-заглушку, чтобы слово было видно в таблице
                semantic_data.append({
                    "word": token.text,
                    "pos": token.pos_,
                    "synonyms": [],
                    "hypernyms": [],
                    "hyponyms": [],
                    "definition": "Нет семантических данных в WordNet (служебное слово или числительное)",
                    "examples": []
                })
        return semantic_data

    # ---------- ОСНОВНОЙ МЕТОД АНАЛИЗА ----------
    def analyze_text(self, raw_text: str) -> Dict[str, Any]:
        if not self.models_loaded:
            self.load_models()

        cleaned_text = clean_text_for_nlp(raw_text)
        if not cleaned_text:
            raise ValueError("Текст пуст после очистки")

        chunks = split_text_into_chunks(cleaned_text, 40000)
        all_sentences = []
        total_words = 0
        total_failed = 0
        start_time = time.perf_counter()

        for chunk in chunks:
            try:
                doc = self.nlp(chunk)
                for sent in doc.sents:
                    if not any(token.is_alpha for token in sent):
                        continue
                    try:
                        sent_text = sent.text.strip()
                        const_tree = Tree.fromstring(sent._.parse_string)
                        nodes, links = self.extract_dependency_graph(sent)
                        semantics = self.enrich_with_semantics(sent)   # <-- новое
                        if nodes:
                            all_sentences.append({
                                "text": sent_text,
                                "constituency": self.tree_to_json(const_tree),
                                "dependencies": {"nodes": nodes, "links": links},
                                "semantics": semantics                     # <-- новое
                            })
                            total_words += len([t for t in sent if t.is_alpha])
                    except Exception as e:
                        total_failed += 1
                        logger.debug(f"Ошибка в предложении: {e}")
            except Exception as e:
                logger.error(f"Ошибка чанка: {e}")

        parse_time = time.perf_counter() - start_time
        if not all_sentences:
            raise RuntimeError("Не удалось проанализировать текст")

        return {
            "metadata": {"timestamp": datetime.now().isoformat(), "language": "English"},
            "performance": {
                "analysis_time_sec": round(parse_time, 4),
                "words_processed": total_words,
                "sentences_processed": len(all_sentences),
                "chunks_used": len(chunks)
            },
            "sentences": all_sentences
        }