
import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProcessSteps } from './components/ProcessSteps';
import { ResultCard } from './components/ResultCard';
import { HistoryRow } from './components/HistoryRow';
import { Toast } from './components/Toast';
import { Paper, ProcessState } from './types';
import { smartClusterPapers } from './utils/aiClustering';

const N8N_WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL || 'http://localhost:5678/webhook-test/buscar-papers';

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [processState, setProcessState] = useState<ProcessState>(ProcessState.IDLE);
  const [results, setResults] = useState<Paper[]>([]);
  const [history, setHistory] = useState<Paper[]>([]);
  const [favorites, setFavorites] = useState<Paper[]>([]);
  const [activeTab, setActiveTab] = useState<'search' | 'history' | 'favorites' | 'folders'>('search');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Cargar datos persistentes
  useEffect(() => {
    const savedHistory = localStorage.getItem('ai_hub_history');
    const savedFavorites = localStorage.getItem('ai_hub_favorites');
    if (savedHistory) setHistory(JSON.parse(savedHistory));
    if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
  }, []);

  // Guardar datos persistentes
  useEffect(() => {
    localStorage.setItem('ai_hub_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('ai_hub_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const toggleFavorite = (paper: Paper) => {
    const isFav = favorites.some(f => f.id === paper.id);
    if (isFav) {
      setFavorites(favorites.filter(f => f.id !== paper.id));
      showToast("Eliminado de favoritos");
    } else {
      setFavorites([...favorites, paper]);
      showToast("Añadido a favoritos ❤️");
    }
  };

  const parseStudySheet = (text: string): Paper => {
    // Limpieza básica de markdown artifacts inicial
    const cleanText = text.replace(/\*\*/g, '');

    const titleMatch = text.match(/### Ficha (?:de Estudio|Técnica)(?: del Paper)?: (.*)/i) || text.match(/^###\s+(.*)$/m);

    // Regex ultra-flexibles para todos los formatos vistos
    // Dificultad: Soporta 🧠, **, Nivel de, o solo Dificultad
    const difficultyMatch = text.match(/(?:🧠|1\.|Nivel de)?\s*(?:\*\*)?Dificultad(?:\*\*)?:[\*]*\s*([^\n\*]+)/i);

    // Score: Soporta 🎯, Score de Relevancia, o solo Score
    const scoreMatch = text.match(/(?:🎯|2\.|Score de Relevancia)?\s*(?:\*\*)?Score(?:\*\*)?:[\*]*\s*(\d+)/i);

    // Link: Soporta Acceso, Acceso al Paper, o URL directa
    const linkMatch = text.match(/(?:🔗|5\.|Acceso(?: al Paper)?)(?:\*\*)?:[\*]*\s*(https?:\/\/[^\s\)]+)/i) || text.match(/(https?:\/\/[^\s\)]+)/);

    // Requisitos: Captura desde "Requisitos" hasta el siguiente emoji o sección numérica
    // Se asegura de no comerse el siguiente header
    const prerequisitesSection = text.match(/(?:📚|3\.)\s*(?:\*\*)?Requisitos Previos(?:\*\*)?:([\s\S]*?)(?:💡|4\.|¿?Por qué)/i);
    const prerequisites = prerequisitesSection
      ? prerequisitesSection[1]
        .split('\n')
        .map(s => s.replace(/^[\s\*\-\d\.]+/, '').trim())
        .filter(s => s.length > 5 && !s.match(/^(?:💡|4\.|¿?Por qué)/)) // Filtro extra de seguridad
      : [];

    // Por qué leerlo
    const whyReadSection = text.match(/(?:💡|4\.)\s*(?:\*\*)?¿?Por qué leerlo\??(?:\*\*)?:([\s\S]*?)(?:🔗|5\.|Acceso)/i);
    const whyRead = whyReadSection ? whyReadSection[1].trim().replace(/^\s*[\*\-]\s*/, '') : "";

    return {
      id: linkMatch ? linkMatch[1] : Math.random().toString(36).substr(2, 9),
      title: titleMatch ? titleMatch[1].trim() : "Análisis Detallado",
      difficulty: difficultyMatch ? difficultyMatch[1].trim() : "Desconocido",
      score: scoreMatch ? parseInt(scoreMatch[1]) : 0,
      pdfUrl: linkMatch ? linkMatch[1] : "#",
      summary: whyRead,
      prerequisites,
      whyRead,
      isDetailed: true
    };
  };

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;

    setActiveTab('search');
    setResults([]);
    setProcessState(ProcessState.SCANNING);

    try {
      // Paso 1 -> Paso 2 (Scanning -> Filtering): 6 segundos
      await new Promise(r => setTimeout(r, 6000));
      setProcessState(ProcessState.FILTERING);

      // Paso 2 -> Paso 3 (Filtering -> Saving): 3 segundos
      await new Promise(r => setTimeout(r, 3000));
      setProcessState(ProcessState.SAVING);

      const response = await fetch(N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pregunta: query })
      });

      let newResults: Paper[] = [];

      if (!response.ok) {
        showToast("Modo Simulación (Webhook no respondió)");
        const demoData = [
          {
            "titulo": "Simulación: La Economía del Sabor",
            "link": "https://arxiv.org/pdf/1706.03762",
            "nivel": "Básico",
            "score": 90,
            "ficha_tecnica": "### Ficha Técnica del Paper\n\n1. 🧠 **Dificultad**: Bajo\n2. 🎯 **Score**: 90\n3. 📚 **Requisitos Previos**: Interés general.\n4. 💡 **¿Por qué leerlo?**: Visión fundamental.\n5. 🔗 **Acceso**: https://arxiv.org/pdf/1706.03762"
          }
        ];

        newResults = demoData.map(item => ({
          ...parseStudySheet(item.ficha_tecnica),
          id: item.link || Math.random().toString(36).substr(2, 9),
          title: item.titulo,
          pdfUrl: item.link,
          score: item.score,
          difficulty: item.nivel
        }));

      } else {
        const rawJson = await response.json();
        let dataArray: any[] = [];

        if (Array.isArray(rawJson)) {
          dataArray = rawJson;
        }
        else if (rawJson.output && typeof rawJson.output === 'string') {
          const text = rawJson.output;
          const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/);

          if (jsonMatch) {
            try {
              dataArray = JSON.parse(jsonMatch[1]);
            } catch (e) {
              console.error("Fallo al parsear JSON embebido:", e);
              dataArray = [text];
            }
          } else {
            try {
              const possibleJson = JSON.parse(text);
              dataArray = Array.isArray(possibleJson) ? possibleJson : [text];
            } catch {
              dataArray = [text];
            }
          }
        }
        else {
          dataArray = [rawJson];
        }

        newResults = dataArray.map((item: any) => {
          if (typeof item === 'string') return parseStudySheet(item);

          if (item.titulo && item.ficha_tecnica) {
            const parsedDetails = parseStudySheet(item.ficha_tecnica);
            return {
              ...parsedDetails,
              id: item.link || Math.random().toString(36).substr(2, 9),
              title: item.titulo,
              pdfUrl: item.link,
              score: item.score || parsedDetails.score,
              difficulty: item.nivel || parsedDetails.difficulty
            };
          }

          return parseStudySheet(JSON.stringify(item));
        });
      }

      setResults(newResults);
      setHistory(prev => {
        const filtered = prev.filter(p => !newResults.some(nr => nr.id === p.id));
        return [...newResults, ...filtered].slice(0, 20);
      });
      setProcessState(ProcessState.COMPLETED);
    } catch (error) {
      console.error('Error:', error);
      setProcessState(ProcessState.IDLE);
      showToast("Error en la conexión");
    }
  }, [query]);

  const renderContent = () => {
    if (activeTab === 'folders') {
      const allPapers = [...history, ...favorites].filter((v, i, a) => a.findIndex(t => (t.id === v.id)) === i);
      const clusters = smartClusterPapers(allPapers);

      if (clusters.length === 0) {
        return (
          <div className="text-center py-20 glass rounded-[2.5rem] border-white/5 opacity-60">
            <p className="text-slate-400">Interactúa con más papers para que la IA pueda detectar patrones y crear carpetas.</p>
          </div>
        )
      }

      return (
        <div className="grid grid-cols-1 gap-8 animate-[fadeIn_0.5s_ease-out_forwards]">
          {clusters.map((cluster) => (
            <div key={cluster.id} className="glass p-8 rounded-[2rem] border-white/5">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-2xl text-indigo-400">
                  📂
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{cluster.name}</h3>
                  <span className="text-xs text-slate-500 font-mono uppercase tracking-widest">{cluster.papers.length} Documentos Relacionados</span>
                </div>
              </div>

              <div className="space-y-4">
                {cluster.papers.map((p, idx) => (
                  <div key={idx} onClick={() => { setResults([p]); setActiveTab('search'); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="cursor-pointer p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 flex items-center justify-between group transition-all">
                    <span className="text-sm text-slate-300 font-medium group-hover:text-white truncate">{p.title}</span>
                    <span className="text-xs text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity">Ver &rarr;</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    }

    const list = activeTab === 'search' ? results : activeTab === 'history' ? history : favorites;

    if (list.length === 0) {
      return (
        <div className="text-center py-20 glass rounded-[2.5rem] border-white/5 opacity-60">
          <p className="text-slate-400">
            {activeTab === 'search' ? "Inicia una búsqueda para ver resultados." :
              activeTab === 'history' ? "Tu historial de investigación aparecerá aquí." :
                "Aún no tienes papers guardados como favoritos."}
          </p>
        </div>
      );
    }

    if (activeTab === 'history') {
      return (
        <div className="flex flex-col gap-3 animate-[fadeIn_0.5s_ease-out_forwards]">
          <div className="flex justify-between items-center px-4 pb-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
            <span>Documento</span>
            <span>Acciones</span>
          </div>
          {history.map((paper, idx) => (
            <HistoryRow
              key={`hist-${paper.id}-${idx}`}
              paper={paper}
              onSelect={() => {
                setResults([paper]);
                setActiveTab('search');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              isFavorite={favorites.some(f => f.id === paper.id)}
              onToggleFavorite={() => toggleFavorite(paper)}
            />
          ))}
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-8">
        {list.map((paper, idx) => (
          <ResultCard
            key={`${activeTab}-${paper.id}-${idx}`}
            paper={paper}
            index={idx}
            isFavorite={favorites.some(f => f.id === paper.id)}
            onToggleFavorite={() => toggleFavorite(paper)}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      <div className="absolute top-0 left-0 w-full h-full -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 blur-[120px] rounded-full"></div>
      </div>

      <Header />

      <main className="flex-grow container mx-auto px-4 pt-12 pb-24 max-w-5xl">
        <Hero
          query={query}
          setQuery={setQuery}
          onSearch={handleSearch}
          isLoading={processState !== ProcessState.IDLE && processState !== ProcessState.COMPLETED}
        />

        {/* Tab Navigation */}
        <div className="flex justify-center mt-12">
          <div className="glass p-1.5 rounded-2xl flex gap-1 border-white/10">
            {[
              { id: 'search', label: 'Resultados', icon: '🔍' },
              { id: 'history', label: 'Historial', icon: '🕒' },
              { id: 'favorites', label: 'Favoritos', icon: '❤️' },
              { id: 'folders', label: 'Carpetas IA', icon: '📂' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${activeTab === tab.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 space-y-12">
          {processState !== ProcessState.IDLE && activeTab === 'search' && (
            <ProcessSteps currentState={processState} />
          )}

          {renderContent()}
        </div>
      </main>

      <footer className="py-8 border-t border-white/5 text-center text-slate-500 text-sm">
        <p>&copy; {new Date().getFullYear()} AI Research Hub • Tu Biblioteca Inteligente</p>
      </footer>

      {toastMessage && <Toast message={toastMessage} />}
    </div>
  );
};

export default App;
